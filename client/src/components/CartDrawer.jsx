import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useCart } from '../context/CartContext';
import { formatPrice, quantityLabel } from '../format';
import { Icon } from './Icon';
import { ProductImage } from './ProductImage';
import { QuantityControl } from './QuantityControl';

export function CartDrawer({ open, onClose, onCheckout }) {
  const { items, count, subtotal, updateQuantity, removeItem, closeCart } = useCart();

  useEffect(() => {
    if (!open) return undefined;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  function handleCheckout() {
    closeCart();
    onCheckout();
  }

  return createPortal(
    <div
      className="drawer-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Корзина">
        <div className="cart-drawer__head">
          <div>
            <span className="eyebrow eyebrow--small">Ваш выбор</span>
            <h2>
              Корзина <span>{count ? `· ${quantityLabel(count)}` : ''}</span>
            </h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Закрыть корзину">
            <Icon name="close" size={21} />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="cart-empty">
            <span className="cart-empty__icon">
              <Icon name="cart" size={33} />
            </span>
            <h3>Пока здесь пусто</h3>
            <p>Добавьте кофе или аксессуар — и он появится в корзине.</p>
            <button type="button" className="button button--primary" onClick={onClose}>
              Перейти в каталог
            </button>
          </div>
        ) : (
          <>
            <div className="cart-drawer__items">
              {items.map((item) => (
                <article className="cart-item" key={item.id}>
                  <div className="cart-item__image">
                    <ProductImage src={item.imageUrl} alt={item.name} />
                  </div>
                  <div className="cart-item__content">
                    <span className="cart-item__category">{item.category}</span>
                    <h3>{item.name}</h3>
                    <div className="cart-item__row">
                      <QuantityControl
                        quantity={item.quantity}
                        onChange={(quantity) => updateQuantity(item.id, quantity)}
                      />
                      <strong>{formatPrice(item.price * item.quantity)}</strong>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="cart-item__remove"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Удалить ${item.name} из корзины`}
                  >
                    <Icon name="trash" size={17} />
                  </button>
                </article>
              ))}
            </div>

            <div className="cart-drawer__footer">
              <div className="cart-summary-row">
                <span>Итого</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>
              <p className="cart-drawer__hint">
                Способ получения и оплаты выберете при оформлении.
              </p>
              <button type="button" className="button button--primary button--full" onClick={handleCheckout}>
                Оформить заказ
                <Icon name="arrow" size={18} />
              </button>
            </div>
          </>
        )}
      </aside>
    </div>,
    document.body,
  );
}
