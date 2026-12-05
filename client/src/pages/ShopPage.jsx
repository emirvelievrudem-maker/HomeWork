import { useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatPrice, pluralize } from '../format';
import { CartDrawer } from '../components/CartDrawer';
import { CheckoutModal } from '../components/CheckoutModal';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { Icon } from '../components/Icon';
import { ProductCard } from '../components/ProductCard';
import { ProductImage } from '../components/ProductImage';

function ProductSkeleton() {
  return (
    <div className="product-card product-card--skeleton">
      <div className="skeleton skeleton--media" />
      <div className="product-card__body">
        <div className="skeleton skeleton--line skeleton--short" />
        <div className="skeleton skeleton--line" />
        <div className="skeleton skeleton--line skeleton--medium" />
      </div>
    </div>
  );
}

export function ShopPage() {
  const { addItem, openCart, isOpen, closeCart } = useCart();
  const { notify } = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [activeCategory, setActiveCategory] = useState('all');
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    setLoading(true);
    setError('');

    api
      .getProducts(controller.signal)
      .then((response) => {
        if (!active) return;
        setProducts(response.products);
      })
      .catch((requestError) => {
        if (!active || requestError.name === 'AbortError') return;
        setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [reloadKey]);

  const categories = useMemo(
    () => [...new Set(products.map((product) => product.category))],
    [products],
  );

  const visibleProducts = useMemo(
    () =>
      activeCategory === 'all'
        ? products
        : products.filter((product) => product.category === activeCategory),
    [products, activeCategory],
  );

  useEffect(() => {
    if (
      activeCategory !== 'all' &&
      products.length > 0 &&
      !categories.includes(activeCategory)
    ) {
      setActiveCategory('all');
    }
  }, [activeCategory, categories, products.length]);

  const featured = products[0];

  function handleAdd(product) {
    addItem(product);
    notify(`«${product.name}» добавлен в корзину`);
  }

  return (
    <div className="shop-page">
      <Header onCartOpen={openCart} />

      <main>
        <section className="hero">
          <div className="container hero__grid">
            <div className="hero__content">
              <span className="eyebrow">
                <span className="eyebrow__line" />
                Specialty coffee · малые партии
              </span>
              <h1>
                Кофе, который
                <br />
                стоит <em>замедлиться.</em>
              </h1>
              <p className="hero__lead">
                Отбираем интересные лоты, обжариваем на этой неделе и привозим
                к вашей двери. Без лишней суеты — только хорошее зерно.
              </p>
              <div className="hero__actions">
                <a href="#catalog" className="button button--primary">
                  Выбрать кофе
                  <Icon name="arrow" size={18} />
                </a>
                <a href="#about" className="text-link">
                  Наша философия
                  <span className="text-link__line" />
                </a>
              </div>

              <div className="hero__proof">
                <div>
                  <strong>Свежая обжарка</strong>
                  <span>каждую среду</span>
                </div>
                <div>
                  <strong>
                    {loading
                      ? '—'
                      : `${products.length} ${pluralize(
                          products.length,
                          'позиция',
                          'позиции',
                          'позиций',
                        )}`}
                  </strong>
                  <span>в текущей коллекции</span>
                </div>
                <div>
                  <strong>По всей России</strong>
                  <span>бережная доставка</span>
                </div>
              </div>
            </div>

            <div className="hero__visual">
              <div className="hero__sun" />
              <div className="hero__stage">
                <span className="hero__stage-label">выбор недели</span>
                {featured ? (
                  <div className="hero__image-wrap">
                    <ProductImage
                      className="hero__image"
                      src={featured.imageUrl}
                      alt={featured.name}
                    />
                  </div>
                ) : (
                  <div className="hero__image-placeholder">
                    <Icon name="bean" size={72} strokeWidth={1.1} />
                  </div>
                )}

                {featured && (
                  <div className="hero__feature">
                    <span>{featured.category}</span>
                    <strong>{featured.name}</strong>
                    <span>{formatPrice(featured.price)}</span>
                  </div>
                )}
              </div>

              <div className="hero__seal" aria-hidden="true">
                <svg className="hero__seal-ring" viewBox="0 0 120 120">
                  <defs>
                    <path
                      id="hero-seal-path"
                      d="M60,60 m-42,0 a42,42 0 1,1 84,0 a42,42 0 1,1 -84,0"
                    />
                  </defs>
                  <text>
                    <textPath href="#hero-seal-path">
                      fresh roast · small batch · fresh roast · small batch ·
                    </textPath>
                  </text>
                </svg>
                <Icon className="hero__seal-icon" name="bean" size={26} strokeWidth={1.3} />
              </div>

              <div className="hero__note">
                <span className="hero__note-icon">
                  <Icon name="spark" size={18} />
                </span>
                <span>
                  <strong>Обжарено вчера</strong>
                  <small>в Москве, на Никитской</small>
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="promise-band" aria-label="Наши принципы">
          <div className="container promise-band__inner">
            <div className="promise">
              <Icon name="bean" size={21} />
              <span>100% арабика</span>
            </div>
            <div className="promise">
              <Icon name="spark" size={21} />
              <span>Обжарка малыми партиями</span>
            </div>
            <div className="promise">
              <Icon name="box" size={21} />
              <span>Упаковка с заботой</span>
            </div>
            <div className="promise">
              <Icon name="pin" size={21} />
              <span>Доставка по всей России</span>
            </div>
          </div>
        </section>

        <section className="section catalog" id="catalog">
          <div className="container">
            <div className="section-heading">
              <div>
                <span className="eyebrow eyebrow--small">Наша коллекция</span>
                <h2>
                  Найдите свой <em>вкус</em>
                </h2>
              </div>
              <p>
                Каждый лот имеет характер. Выберите тот, что ближе вам — или
                доверьтесь нашему выбору недели.
              </p>
            </div>

            {!loading && !error && categories.length > 0 && (
              <div className="filter-row" role="group" aria-label="Категории товаров">
                <button
                  type="button"
                  className={`filter-pill ${activeCategory === 'all' ? 'is-active' : ''}`}
                  onClick={() => setActiveCategory('all')}
                >
                  Все
                  <span>{products.length}</span>
                </button>
                {categories.map((category) => {
                  const count = products.filter((product) => product.category === category).length;
                  return (
                    <button
                      type="button"
                      key={category}
                      className={`filter-pill ${activeCategory === category ? 'is-active' : ''}`}
                      onClick={() => setActiveCategory(category)}
                    >
                      {category}
                      <span>{count}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {loading && (
              <div className="product-grid">
                {[0, 1, 2, 3, 4, 5].map((item) => (
                  <ProductSkeleton key={item} />
                ))}
              </div>
            )}

            {!loading && error && (
              <div className="state-panel">
                <span className="state-panel__icon">
                  <Icon name="bean" size={30} />
                </span>
                <h3>Не удалось загрузить каталог</h3>
                <p>{error}</p>
                <button
                  type="button"
                  className="button button--primary"
                  onClick={() => setReloadKey((key) => key + 1)}
                >
                  <Icon name="refresh" size={17} />
                  Попробовать снова
                </button>
              </div>
            )}

            {!loading && !error && products.length === 0 && (
              <div className="state-panel">
                <span className="state-panel__icon">
                  <Icon name="box" size={30} />
                </span>
                <h3>Коллекция пока пополняется</h3>
                <p>Совсем скоро здесь появятся новые сорта и аксессуары.</p>
              </div>
            )}

            {!loading && !error && visibleProducts.length > 0 && (
              <div className="product-grid">
                {visibleProducts.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={index}
                    onAdd={handleAdd}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="section story" id="about">
          <div className="container story__grid">
            <div className="story__panel">
              <div className="story__panel-top">
                <span className="story__number">01 / 03</span>
                <span className="story__stamp">
                  <Icon name="bean" size={19} />
                  zerno
                </span>
              </div>
              <blockquote>
                Хороший кофе —<br />
                это не про скорость.
                <br />
                Это про <em>внимание.</em>
              </blockquote>
              <div className="story__panel-bottom">
                <div className="story__dots" aria-hidden="true">
                  <span />
                  <span className="is-active" />
                  <span />
                </div>
                <span>обжарочная в Москве</span>
              </div>
              <div className="story__orb" aria-hidden="true">
                <Icon name="bean" size={82} strokeWidth={0.8} />
              </div>
            </div>

            <div className="story__content">
              <span className="eyebrow eyebrow--small">О нас</span>
              <h2>
                Мы не гонимся
                <br />
                за <em>объёмом</em>
              </h2>
              <p>
                ЗЁРНО — небольшая команда, которая любит разбираться во вкусах.
                Мы пробуем десятки лотов, прежде чем выбрать один. Покупаем
                зерно напрямую у фермеров и обжариваем ровно столько, сколько
                можем отправить свежим.
              </p>
              <p>
                Для нас кофе — это ежедневный ритуал. И мы хотим, чтобы он был
                простым, понятным и неизменно вкусным.
              </p>

              <div className="story__values">
                <div>
                  <span>01</span>
                  <strong>Прозрачное происхождение</strong>
                  <p>Знаем ферму, регион и способ обработки каждого лота.</p>
                </div>
                <div>
                  <span>02</span>
                  <strong>Честная обжарка</strong>
                  <p>Не прячем характер зерна за тёмной обжаркой.</p>
                </div>
                <div>
                  <span>03</span>
                  <strong>Забота в деталях</strong>
                  <p>Упаковываем в среду и отправляем в день обжарки.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section delivery" id="delivery">
          <div className="container">
            <div className="delivery__head">
              <div>
                <span className="eyebrow eyebrow--small">Как это работает</span>
                <h2>
                  Доставим <em>бережно</em>
                </h2>
              </div>
              <p>
                Заказы собираем в день обжарки. По Москве привозим на следующий
                день, в другие города — проверенной курьерской службой.
              </p>
            </div>

            <div className="delivery-grid">
              <article className="delivery-card">
                <span className="delivery-card__number">01</span>
                <span className="delivery-card__icon">
                  <Icon name="pin" size={24} />
                </span>
                <h3>По Москве</h3>
                <p>Курьером в течение 1–2 дней. Бережно упакуем и привезём к двери.</p>
                <span className="delivery-card__meta">бесплатно · 1–2 дня</span>
              </article>
              <article className="delivery-card delivery-card--accent">
                <span className="delivery-card__number">02</span>
                <span className="delivery-card__icon">
                  <Icon name="box" size={24} />
                </span>
                <h3>По России</h3>
                <p>СДЭК или Почта России. Отправляем в день обжарки, упаковываем в защитный бокс.</p>
                <span className="delivery-card__meta">бесплатно · 2–7 дней</span>
              </article>
              <article className="delivery-card">
                <span className="delivery-card__number">03</span>
                <span className="delivery-card__icon">
                  <Icon name="bean" size={24} />
                </span>
                <h3>Самовывоз</h3>
                <p>Заберите заказ в кофейне на Никитской. Заварим чашку в подарок.</p>
                <span className="delivery-card__meta">бесплатно · ежедневно</span>
              </article>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      <CartDrawer
        open={isOpen}
        onClose={closeCart}
        onCheckout={() => setCheckoutOpen(true)}
      />
      {checkoutOpen && <CheckoutModal onClose={() => setCheckoutOpen(false)} />}
    </div>
  );
}
