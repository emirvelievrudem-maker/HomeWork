import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { ConfirmDialog } from '../components/Modal';
import { Icon } from '../components/Icon';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  ORDER_STATUSES,
  STATUS_LABELS,
  formatPrice,
  formatShortDate,
} from '../format';

const filters = [
  { key: 'all', label: 'Все' },
  ...ORDER_STATUSES.map((status) => ({ key: status, label: STATUS_LABELS[status] })),
];

export function AdminOrdersPage() {
  const { token, logout } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [statusSavingId, setStatusSavingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.getOrders(token);
      setOrders(response.orders);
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
    loadOrders();
  }, [loadOrders]);

  const counts = useMemo(() => {
    const result = { all: orders.length };
    for (const status of ORDER_STATUSES) result[status] = 0;
    for (const order of orders) result[order.status] += 1;
    return result;
  }, [orders]);

  const revenue = useMemo(
    () =>
      orders
        .filter((order) => order.status !== 'cancelled')
        .reduce((sum, order) => sum + order.total, 0),
    [orders],
  );

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
      if (!matchesStatus) return false;
      if (!query) return true;
      return [
        order.orderNumber,
        order.customer.name,
        order.customer.phone,
        order.customer.email,
      ]
        .join(' ')
        .toLowerCase()
        .includes(query);
    });
  }, [orders, statusFilter, search]);

  async function handleStatusChange(order, status) {
    if (status === order.status) return;
    setStatusSavingId(order.id);
    try {
      const response = await api.updateOrderStatus(token, order.id, status);
      setOrders((current) =>
        current.map((item) =>
          item.id === order.id
            ? {
                ...item,
                status: response.order.status,
                updatedAt: response.order.updatedAt,
              }
            : item,
        ),
      );
      notify(`Статус ${order.orderNumber} обновлён`);
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        return;
      }
      notify(requestError.message, 'error');
    } finally {
      setStatusSavingId(null);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteOrder(token, deleteTarget.id);
      setOrders((current) => current.filter((order) => order.id !== deleteTarget.id));
      notify(`Заказ ${deleteTarget.orderNumber} удалён`);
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
          <h1>Заказы</h1>
          <p>Все заказы магазина, их статусы и состав.</p>
        </div>
        <div className="admin-page__actions">
          <button
            type="button"
            className="button button--ghost"
            onClick={loadOrders}
            disabled={loading}
          >
            <Icon name="refresh" size={17} />
            Обновить
          </button>
          <Link to="/" className="button button--primary" target="_blank" rel="noreferrer">
            На витрину
            <Icon name="arrow" size={17} />
          </Link>
        </div>
      </header>

      <div className="admin-stats">
        <article className="admin-stat">
          <span className="admin-stat__label">Всего заказов</span>
          <strong>{loading ? '—' : orders.length}</strong>
          <span className="admin-stat__hint">за всё время</span>
        </article>
        <article className="admin-stat">
          <span className="admin-stat__label">Новые</span>
          <strong>{loading ? '—' : counts.new}</strong>
          <span className="admin-stat__hint">ожидают подтверждения</span>
        </article>
        <article className="admin-stat admin-stat--wide">
          <span className="admin-stat__label">Сумма заказов</span>
          <strong>{loading ? '—' : formatPrice(revenue)}</strong>
          <span className="admin-stat__hint">без отменённых</span>
        </article>
      </div>

      <section className="admin-card orders-panel">
        <div className="orders-toolbar">
          <div className="filter-tabs" role="group" aria-label="Фильтр по статусу">
            {filters.map((filter) => (
              <button
                type="button"
                key={filter.key}
                className={`filter-tab ${statusFilter === filter.key ? 'is-active' : ''}`}
                onClick={() => setStatusFilter(filter.key)}
              >
                {filter.label}
                <span>{counts[filter.key] ?? 0}</span>
              </button>
            ))}
          </div>
          <label className="search-field">
            <Icon name="search" size={18} />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Номер, имя или телефон"
              aria-label="Поиск заказов"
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
            Загружаем заказы...
          </div>
        ) : error ? (
          <div className="state-panel state-panel--compact">
            <span className="state-panel__icon">
              <Icon name="orders" size={28} />
            </span>
            <h3>Не удалось загрузить заказы</h3>
            <p>{error}</p>
            <button type="button" className="button button--primary" onClick={loadOrders}>
              <Icon name="refresh" size={17} />
              Повторить
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="state-panel state-panel--compact">
            <span className="state-panel__icon">
              <Icon name="orders" size={28} />
            </span>
            <h3>Заказов пока нет</h3>
            <p>Оформите первый заказ на витрине — он сразу появится здесь.</p>
            <Link to="/" className="button button--primary" target="_blank" rel="noreferrer">
              Открыть витрину
              <Icon name="arrow" size={17} />
            </Link>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="state-panel state-panel--compact">
            <span className="state-panel__icon">
              <Icon name="search" size={28} />
            </span>
            <h3>Ничего не найдено</h3>
            <p>Попробуйте изменить фильтр или поисковый запрос.</p>
            <button
              type="button"
              className="button button--ghost"
              onClick={() => {
                setSearch('');
                setStatusFilter('all');
              }}
            >
              Сбросить фильтры
            </button>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="admin-table orders-table">
              <thead>
                <tr>
                  <th>Заказ</th>
                  <th>Клиент</th>
                  <th>Состав</th>
                  <th>Сумма</th>
                  <th>Статус</th>
                  <th aria-label="Действия" />
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <Link
                        to={`/admin/orders/${order.id}`}
                        className="order-number-link"
                      >
                        {order.orderNumber}
                      </Link>
                      <span className="table-muted">{formatShortDate(order.createdAt)}</span>
                    </td>
                    <td>
                      <strong>{order.customer.name}</strong>
                      <span className="table-muted">{order.customer.phone}</span>
                    </td>
                    <td>
                      <span>{order.itemsCount} поз. · {order.unitsCount} шт.</span>
                      <span className="table-muted">
                        {order.deliveryMethod === 'courier' ? 'Доставка' : 'Самовывоз'}
                      </span>
                    </td>
                    <td className="table-price">{formatPrice(order.total)}</td>
                    <td>
                      <select
                        className={`status-select status-select--${order.status}`}
                        value={order.status}
                        onChange={(event) => handleStatusChange(order, event.target.value)}
                        disabled={statusSavingId === order.id}
                        aria-label={`Статус заказа ${order.orderNumber}`}
                      >
                        {ORDER_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {STATUS_LABELS[status]}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="icon-button"
                          onClick={() => navigate(`/admin/orders/${order.id}`)}
                          aria-label={`Открыть заказ ${order.orderNumber}`}
                          title="Открыть заказ"
                        >
                          <Icon name="eye" size={18} />
                        </button>
                        <button
                          type="button"
                          className="icon-button icon-button--danger"
                          onClick={() => setDeleteTarget(order)}
                          aria-label={`Удалить заказ ${order.orderNumber}`}
                          title="Удалить заказ"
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

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Удалить заказ?"
        description={
          deleteTarget
            ? `Заказ ${deleteTarget.orderNumber} и все его позиции будут удалены без возможности восстановления.`
            : ''
        }
        confirmLabel="Удалить заказ"
      />
    </div>
  );
}
