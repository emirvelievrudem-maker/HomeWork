import { Icon } from './Icon';

export function QuantityControl({ quantity, onChange, min = 1, max = 99, label = 'Количество' }) {
  return (
    <div className="quantity" aria-label={label}>
      <button
        type="button"
        onClick={() => onChange(quantity - 1)}
        disabled={quantity <= min}
        aria-label="Уменьшить количество"
      >
        <Icon name="minus" size={14} />
      </button>
      <span aria-live="polite">{quantity}</span>
      <button
        type="button"
        onClick={() => onChange(quantity + 1)}
        disabled={quantity >= max}
        aria-label="Увеличить количество"
      >
        <Icon name="plus" size={14} />
      </button>
    </div>
  );
}
