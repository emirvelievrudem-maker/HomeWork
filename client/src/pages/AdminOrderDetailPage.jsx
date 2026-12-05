import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { ConfirmDialog } from '../components/Modal';
import { Icon } from '../components/Icon';
import { ProductImage } from '../components/ProductImage';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  DELIVERY_LABELS,
  ORDER_STATUSES,
  PAYMENT_LABELS,
  STATUS_LABELS,
  formatDate,
  formatPrice,
  pluralize,
} from '../format';

export function AdminOrderDetailPage() {
  const { orderId } = useParams();
  const { token, logout } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusDraft, setStatusDraft] = useState('');
  const [savingStatus, setSavingStatus] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadOrder = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.getOrder(token, orderId);
      setOrder(response.order);
      setStatusDraft(response.order.status);
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        return;
      }
      setError(
        requestError.status === 404
          ? 'Заказ не найден или был удалён'
          : requestError.message,
      );
    } finally {
      setLoading(false);
    }
  }, [token, orderId, logout]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  async function handleSaveStatus() {
    if (!order || statusDraft === order.status) return;
    setSavingStatus(true);
    try {
      const response = await api.updateOrderStatus(token, order.id, statusDraft);
      setOrder(response.order);
      setStatusDraft(response.order.status);
      notify('Статус заказа обновлён');
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        return;
      }
      notify(requestError.message, 'error');
    } finally {
      setSavingStatus(false);
    }
  }

  async function handleDelete() {
    if (!order) return;
    setDeleting(true);
    try {
      await api.deleteOrder(token, order.id);
      notify(`Заказ ${order.orderNumber} удалён`);
      navigate('/admin/orders', { replace: true });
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

  if (loading) {
    return (
      <div className="admin-page">
        <div className="admin-loading admin-loading--page">
          <span className="spinner" />
          Загружаем заказ...
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="admin-page">
        <Link to="/admin/orders" className="back-link">
          <Icon name="arrowLeft" size={17} />
          Все заказы
        </Link>
        <div className="state-panel">
          <span className="state-panel__icon">
            <Icon name="orders" size={30} />
          </span>
          <h3>{error || 'Заказ не найден'}</h3>
          <p>Вернитесь к списку, чтобы выбрать другой заказ.</p>
          <Link to="/admin/orders" className="button button--primary">
            К списку заказов
          </Link>
        </div>
      </div>
    );
  }

  const totalUnits = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="admin-page">
      <Link to="/admin/orders" className="back-link">
        <Icon name="arrowLeft" size={17} />
        Все заказы
      </Link>

      <header className="admin-page__header order-detail-header">
        <div>
          <span className="eyebrow eyebrow--small">Заказ</span>
          <div className="order-detail-header__title">
            <h1>{order.orderNumber}</h1>
            <StatusBadge status={order.status} />
          </div>
          <p>Оформлен {formatDate(order.createdAt)}</p>
        </div>
        <div className="admin-page__actions">
          <button
            type="button"
            className="button button--danger-ghost"
            onClick={() => setDeleteOpen(true)}
          >
            <Icon name="trash" size={17} />
            Удалить заказ
          </button>
        </div>
      </header>

      <div className="order-detail-grid">
        <div className="order-detail-main">
          <section className="admin-card">
            <div className="admin-card__head">
              <div>
                <h2>Состав заказа</h2>
                <p>
                  {totalUnits} шт. · {order.items.length}{' '}
                  {pluralize(order.items.length, 'позиция', 'позиции', 'позиций')}
                </p>
              </div>
            </div>
            <div className="order-items">
              {order.items.map((item) => (
                <article className="order-item" key={item.id}>
                  <div className="order-item__image">
                    <ProductImage src={item.imageUrl} alt={item.name} />
                  </div>
                  <div className="order-item__info">
                    <strong>{item.name}</strong>
                    <span>
                      {formatPrice(item.price)} × {item.quantity}
                      {!item.productId && ' · товар удалён из каталога'}
                    </span>
                  </div>
                  <strong className="order-item__total">
                    {formatPrice(item.price * item.quantity)}
                  </strong>
                </article>
              ))}
            </div>
            <div className="order-totals">
              <div>
                <span>Товары</span>
                <span>{formatPrice(order.total)}</span>
              </div>
              <div>
                <span>Доставка</span>
                <span>Бесплатно</span>
              </div>
              <div className="order-totals__grand">
                <span>Итого</span>
                <strong>{formatPrice(order.total)}</strong>
              </div>
            </div>
          </section>

          {order.comment && (
            <section className="admin-card">
              <div className="admin-card__head">
                <h2>Комментарий клиента</h2>
              </div>
              <p className="order-comment">{order.comment}</p>
            </section>
          )}
        </div>

        <aside className="order-detail-aside">
          <section className="admin-card status-editor">
            <div className="admin-card__head">
              <h2>Статус заказа</h2>
              <small>Последнее изменение: {formatDate(order.updatedAt)}</small>
            </div>
            <select
              className={`status-select status-select--${statusDraft}`}
              value={statusDraft}
              onChange={(event) => setStatusDraft(event.target.value)}
              aria-label="Статус заказа"
            >
              {ORDER_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="button button--primary button--full"
              onClick={handleSaveStatus}
              disabled={savingStatus || statusDraft === order.status}
            >
              {savingStatus ? <span className="spinner spinner--small" /> : <Icon name="check" size={17} />}
              Сохранить статус
            </button>
          </section>

          <section className="admin-card">
            <div className="admin-card__head">
              <h2>Клиент</h2>
            </div>
            <div className="info-list">
              <div>
                <Icon name="user" size={17} />
                <span>
                  <small>Имя</small>
                  <strong>{order.customer.name}</strong>
                </span>
              </div>
              <div>
                <Icon name="phone" size={17} />
                <span>
                  <small>Телефон</small>
                  <a href={`tel:${order.customer.phone}`}>{order.customer.phone}</a>
                </span>
              </div>
              <div>
                <Icon name="mail" size={17} />
                <span>
                  <small>Email</small>
                  <a href={`mailto:${order.customer.email}`}>{order.customer.email}</a>
                </span>
              </div>
            </div>
          </section>

          <section className="admin-card">
            <div className="admin-card__head">
              <h2>Получение</h2>
            </div>
            <div className="info-list">
              <div>
                <Icon name="pin" size={17} />
                <span>
                  <small>Способ</small>
                  <strong>{DELIVERY_LABELS[order.deliveryMethod]}</strong>
                </span>
              </div>
              {order.address && (
                <div>
                  <Icon name="box" size={17} />
                  <span>
                    <small>Адрес</small>
                    <strong>{order.address}</strong>
                  </span>
                </div>
              )}
              <div>
                <Icon name="bean" size={17} />
                <span>
                  <small>Оплата</small>
                  <strong>{PAYMENT_LABELS[order.paymentMethod]}</strong>
                </span>
              </div>
            </div>
          </section>
        </aside>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Удалить заказ?"
        description={`Заказ ${order.orderNumber} и все его позиции будут удалены без возможности восстановления.`}
        confirmLabel="Удалить заказ"
      />
    </div>
  );
}
