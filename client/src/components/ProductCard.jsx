import { formatPrice } from '../format';
import { Icon } from './Icon';
import { ProductImage } from './ProductImage';

export function ProductCard({ product, index, onAdd }) {
  return (
    <article
      className="product-card"
      style={{ '--reveal-delay': `${Math.min(index, 8) * 55}ms` }}
    >
      <div className="product-card__media">
        <span className="product-card__category">{product.category}</span>
        {product.badge && <span className="product-card__badge">{product.badge}</span>}
        <ProductImage
          className="product-card__image"
          src={product.imageUrl}
          alt={product.name}
        />
        <button
          type="button"
          className="product-card__quick"
          onClick={() => onAdd(product)}
          aria-label={`Добавить «${product.name}» в корзину`}
        >
          <Icon name="plus" size={19} />
        </button>
      </div>

      <div className="product-card__body">
        <div className="product-card__title-row">
          <h3>{product.name}</h3>
          <span className="product-card__price">{formatPrice(product.price)}</span>
        </div>
        <p>{product.description}</p>
        <button type="button" className="product-card__add" onClick={() => onAdd(product)}>
          <span>В корзину</span>
          <Icon name="cart" size={17} />
        </button>
      </div>
    </article>
  );
}
