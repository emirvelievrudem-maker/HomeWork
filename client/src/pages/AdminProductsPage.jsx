import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { Icon } from '../components/Icon';
import { ConfirmDialog } from '../components/Modal';
import { ProductFormModal } from '../components/ProductFormModal';
import { ProductImage } from '../components/ProductImage';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatPrice, formatShortDate, pluralize } from '../format';

export function AdminProductsPage() {
  const { token, logout } = useAuth();
  const { notify } = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.getAdminProducts(token);
      setProducts(response.products);
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        return;
      }
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [token, logout]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const categories = useMemo(
    () => [...new Set(products.map((product) => product.category))],
    [products],
  );

  const averagePrice = useMemo(() => {
    if (!products.length) return 0;
    return Math.round(
      products.reduce((sum, product) => sum + product.price, 0) / products.length,
    );
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return products;
    return products.filter((product) =>
      [product.name, product.category, product.badge || '']
        .join(' ')
        .toLowerCase()
        .includes(query),
    );
  }, [products, search]);

  function handleCreated(product) {
    setProducts((current) => [product, ...current]);
    setFormOpen(false);
    notify(`Товар «${product.name}» добавлен`);
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteProduct(token, deleteTarget.id);
      setProducts((current) => current.filter((product) => product.id !== deleteTarget.id));
      notify(`Товар «${deleteTarget.name}» удалён`);
      setDeleteTarget(null);
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        return;
      }
      notify(requestError.message, 'error');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="admin-page">
      <header className="admin-page__header">
        <div>
          <span className="eyebrow eyebrow--small">Панель управления</span>
          <h1>Товары</h1>
          <p>Управляйте ассортиментом, который виден на витрине.</p>
        </div>
        <div className="admin-page__actions">
          <button type="button" className="button button--ghost" onClick={loadProducts} disabled={loading}>
            <Icon name="refresh" size={17} />
            Обновить
          </button>
          <button type="button" className="button button--primary" onClick={() => setFormOpen(true)}>
            <Icon name="plus" size={18} />
            Добавить товар
          </button>
        </div>
      </header>

      <div className="admin-stats">
        <article className="admin-stat">
          <span className="admin-stat__label">Всего товаров</span>
          <strong>{loading ? '—' : products.length}</strong>
          <span className="admin-stat__hint">на витрине</span>
        </article>
        <article className="admin-stat">
          <span className="admin-stat__label">Категорий</span>
          <strong>{loading ? '—' : categories.length}</strong>
          <span className="admin-stat__hint">разных разделов</span>
        </article>
        <article className="admin-stat admin-stat--wide">
          <span className="admin-stat__label">Средняя цена</span>
          <strong>{loading ? '—' : formatPrice(averagePrice)}</strong>
          <span className="admin-stat__hint">по текущему каталогу</span>
        </article>
      </div>

      <section className="admin-card products-panel">
        <div className="orders-toolbar orders-toolbar--products">
          <div>
            <h2 className="panel-title">Каталог</h2>
            <span className="panel-subtitle">
              {filteredProducts.length}{' '}
              {pluralize(filteredProducts.length, 'позиция', 'позиции', 'позиций')}
            </span>
          </div>
          <label className="search-field">
            <Icon name="search" size={18} />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Название или категория"
              aria-label="Поиск товаров"
            />
            {search && (
              <button type="button" onClick={() => setSearch('')} aria-label="Очистить поиск">
                <Icon name="close" size={14} />
              </button>
            )}
          </label>
        </div>

        {loading ? (
          <div className="admin-loading">
            <span className="spinner" />
            Загружаем товары...
          </div>
        ) : error ? (
          <div className="state-panel state-panel--compact">
            <span className="state-panel__icon">
              <Icon name="box" size={28} />
            </span>
            <h3>Не удалось загрузить товары</h3>
            <p>{error}</p>
            <button type="button" className="button button--primary" onClick={loadProducts}>
              <Icon name="refresh" size={17} />
              Повторить
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="state-panel state-panel--compact">
            <span className="state-panel__icon">
              <Icon name="box" size={28} />
            </span>
            <h3>Каталог пуст</h3>
            <p>Добавьте первый товар — он сразу появится в магазине.</p>
            <button type="button" className="button button--primary" onClick={() => setFormOpen(true)}>
              <Icon name="plus" size={17} />
              Добавить товар
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="state-panel state-panel--compact">
            <span className="state-panel__icon">
              <Icon name="search" size={28} />
            </span>
            <h3>Ничего не найдено</h3>
            <p>Попробуйте другой запрос.</p>
            <button type="button" className="button button--ghost" onClick={() => setSearch('')}>
              Сбросить поиск
            </button>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="admin-table products-table">
              <thead>
                <tr>
                  <th>Товар</th>
                  <th>Категория</th>
                  <th>Цена</th>
                  <th>Бейдж</th>
                  <th>Добавлен</th>
                  <th aria-label="Действия" />
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="product-cell">
                        <div className="product-cell__image">
                          <ProductImage src={product.imageUrl} alt={product.name} />
                        </div>
                        <div>
                          <strong>{product.name}</strong>
                          <span className="table-muted">#{product.id}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="category-chip">{product.category}</span>
                    </td>
                    <td className="table-price">{formatPrice(product.price)}</td>
                    <td>
                      {product.badge ? (
                        <span className="table-badge">{product.badge}</span>
                      ) : (
                        <span className="table-muted">—</span>
                      )}
                    </td>
                    <td>
                      <span className="table-muted">{formatShortDate(product.createdAt)}</span>
                    </td>
                    <td>
                      <div className="table-actions">
                        <Link
                          to="/"
                          target="_blank"
                          rel="noreferrer"
                          className="icon-button"
                          aria-label={`Открыть витрину с товаром ${product.name}`}
                          title="Посмотреть витрину"
                        >
                          <Icon name="eye" size={18} />
                        </Link>
                        <button
                          type="button"
                          className="icon-button icon-button--danger"
                          onClick={() => setDeleteTarget(product)}
                          aria-label={`Удалить товар ${product.name}`}
                          title="Удалить товар"
                        >
                          <Icon name="trash" size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {formOpen && (
        <ProductFormModal
          onClose={() => setFormOpen(false)}
          onCreated={handleCreated}
          categories={categories}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Удалить товар?"
        description={
          deleteTarget
            ? `«${deleteTarget.name}» исчезнет с витрины. В уже созданных заказах название и цена товара сохранятся.`
            : ''
        }
        confirmLabel="Удалить товар"
      />
    </div>
  );
}
