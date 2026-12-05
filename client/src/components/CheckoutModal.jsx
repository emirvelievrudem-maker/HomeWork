import { useState } from 'react';
import { api } from '../api';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import {
  DELIVERY_LABELS,
  PAYMENT_LABELS,
  formatPrice,
  quantityLabel,
} from '../format';
import { Icon } from './Icon';
import { Modal } from './Modal';
import { ProductImage } from './ProductImage';

const initialForm = {
  customerName: '',
  customerPhone: '',
  customerEmail: '',
  deliveryMethod: 'courier',
  address: '',
  paymentMethod: 'cash',
  comment: '',
};

export function CheckoutModal({ onClose }) {
  const { items, subtotal, clear } = useCart();
  const { notify } = useToast();
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdOrder, setCreatedOrder] = useState(null);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    if (error) setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!items.length) {
      setError('Корзина пуста. Добавьте товар перед оформлением.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const response = await api.createOrder({
        ...form,
        address: form.deliveryMethod === 'courier' ? form.address : '',
        comment: form.comment.trim(),
        items: items.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
        })),
      });
      clear();
      setCreatedOrder(response.order);
      notify(`Заказ ${response.order.orderNumber} принят`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (createdOrder) {
    return (
      <Modal open onClose={onClose} size="medium" className="checkout-modal">
        <div className="order-success">
          <span className="order-success__icon">
            <Icon name="check" size={30} strokeWidth={2} />
          </span>
          <span className="eyebrow eyebrow--small">Заказ оформлен</span>
          <h2>Спасибо, {createdOrder.customer.name.split(' ')[0]}!</h2>
          <p>
            Заказ <strong>{createdOrder.orderNumber}</strong> принят. Мы свяжемся
            с вами по телефону {createdOrder.customer.phone}, чтобы подтвердить
            детали.
          </p>
          <div className="order-success__summary">
            <div>
              <span>Сумма заказа</span>
              <strong>{formatPrice(createdOrder.total)}</strong>
            </div>
            <div>
              <span>Получение</span>
              <strong>{DELIVERY_LABELS[createdOrder.deliveryMethod]}</strong>
            </div>
            <div>
              <span>Оплата</span>
              <strong>{PAYMENT_LABELS[createdOrder.paymentMethod]}</strong>
            </div>
          </div>
          <button type="button" className="button button--primary button--full" onClick={onClose}>
            Вернуться в магазин
          </button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Оформление заказа"
      eyebrow="Последний шаг"
      size="large"
      className="checkout-modal"
    >
      <div className="checkout">
        <form className="checkout__form" onSubmit={handleSubmit}>
          <section className="form-section">
            <div className="form-section__heading">
              <span>01</span>
              <h3>Контактные данные</h3>
            </div>
            <div className="field-grid">
              <label className="field field--full">
                <span>Как вас зовут</span>
                <input
                  type="text"
                  name="customerName"
                  value={form.customerName}
                  onChange={updateField}
                  placeholder="Анна"
                  autoComplete="name"
                  minLength={2}
                  maxLength={100}
                  required
                  data-autofocus
                />
              </label>
              <label className="field">
                <span>Телефон</span>
                <input
                  type="tel"
                  name="customerPhone"
                  value={form.customerPhone}
                  onChange={updateField}
                  placeholder="+7 (999) 123-45-67"
                  autoComplete="tel"
                  minLength={7}
                  maxLength={30}
                  required
                />
              </label>
              <label className="field">
                <span>Email</span>
                <input
                  type="email"
                  name="customerEmail"
                  value={form.customerEmail}
                  onChange={updateField}
                  placeholder="anna@example.com"
                  autoComplete="email"
                  maxLength={160}
                  required
                />
              </label>
            </div>
          </section>

          <section className="form-section">
            <div className="form-section__heading">
              <span>02</span>
              <h3>Получение</h3>
            </div>
            <div className="choice-grid">
              <label className={`choice-card ${form.deliveryMethod === 'courier' ? 'is-selected' : ''}`}>
                <input
                  type="radio"
                  name="deliveryMethod"
                  value="courier"
                  checked={form.deliveryMethod === 'courier'}
                  onChange={updateField}
                />
                <Icon name="pin" size={22} />
                <span>
                  <strong>Доставка</strong>
                  <small>Курьером по адресу</small>
                </span>
              </label>
              <label className={`choice-card ${form.deliveryMethod === 'pickup' ? 'is-selected' : ''}`}>
                <input
                  type="radio"
                  name="deliveryMethod"
                  value="pickup"
                  checked={form.deliveryMethod === 'pickup'}
                  onChange={updateField}
                />
                <Icon name="bean" size={22} />
                <span>
                  <strong>Самовывоз</strong>
                  <small>Из кофейни на Никитской</small>
                </span>
              </label>
            </div>

            {form.deliveryMethod === 'courier' && (
              <label className="field field--full field--spaced">
                <span>Адрес доставки</span>
                <input
                  type="text"
                  name="address"
                  value={form.address}
                  onChange={updateField}
                  placeholder="Москва, ул. Тверская, 10, кв. 4"
                  autoComplete="street-address"
                  minLength={5}
                  maxLength={250}
                  required
                />
              </label>
            )}
          </section>

          <section className="form-section">
            <div className="form-section__heading">
              <span>03</span>
              <h3>Оплата и пожелания</h3>
            </div>
            <div className="choice-grid">
              <label className={`choice-card ${form.paymentMethod === 'card' ? 'is-selected' : ''}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="card"
                  checked={form.paymentMethod === 'card'}
                  onChange={updateField}
                />
                <Icon name="box" size={22} />
                <span>
                  <strong>Картой</strong>
                  <small>При получении</small>
                </span>
              </label>
              <label className={`choice-card ${form.paymentMethod === 'cash' ? 'is-selected' : ''}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cash"
                  checked={form.paymentMethod === 'cash'}
                  onChange={updateField}
                />
                <span className="choice-card__ruble">₽</span>
                <span>
                  <strong>Наличными</strong>
                  <small>При получении</small>
                </span>
              </label>
            </div>

            <label className="field field--full field--spaced">
              <span>Комментарий <small>необязательно</small></span>
              <textarea
                name="comment"
                value={form.comment}
                onChange={updateField}
                placeholder="Например: помолоть кофе для воронки"
                maxLength={500}
                rows={3}
              />
            </label>
          </section>

          {error && (
            <div className="form-error" role="alert">
              <Icon name="close" size={16} />
              {error}
            </div>
          )}

          <button
            type="submit"
            className="button button--primary button--full checkout__submit"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <span className="spinner spinner--small" />
                Оформляем...
              </>
            ) : (
              <>
                Подтвердить заказ · {formatPrice(subtotal)}
                <Icon name="arrow" size={18} />
              </>
            )}
          </button>
          <p className="checkout__legal">
            Нажимая кнопку, вы соглашаетесь с условиями обработки персональных данных.
          </p>
        </form>

        <aside className="checkout__summary">
          <div className="checkout__summary-head">
            <h3>Ваш заказ</h3>
            <span>{quantityLabel(items.reduce((sum, item) => sum + item.quantity, 0))}</span>
          </div>
          <div className="checkout__summary-items">
            {items.map((item) => (
              <div className="checkout-item" key={item.id}>
                <div className="checkout-item__image">
                  <ProductImage src={item.imageUrl} alt={item.name} />
                  <span>{item.quantity}</span>
                </div>
                <div>
                  <strong>{item.name}</strong>
                  <small>{formatPrice(item.price)}</small>
                </div>
                <span>{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="checkout__totals">
            <div>
              <span>Товары</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div>
              <span>Доставка</span>
              <span>Бесплатно</span>
            </div>
            <div className="checkout__grand-total">
              <span>Итого</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>
          </div>
          <div className="checkout__note">
            <Icon name="clock" size={17} />
            <span>Соберём заказ в течение дня и позвоним для подтверждения.</span>
          </div>
        </aside>
      </div>
    </Modal>
  );
}
