import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { quantityLabel } from '../format';
import { Icon } from './Icon';
import { Logo } from './Logo';

const links = [
  { href: '#catalog', label: 'Каталог' },
  { href: '#about', label: 'О нас' },
  { href: '#delivery', label: 'Доставка' },
];

export function Header({ onCartOpen }) {
  const { count } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    function onResize() {
      if (window.innerWidth > 860) setMenuOpen(false);
    }
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <>
      <div className="announcement">
        <div className="container announcement__inner">
          <span>Обжариваем по средам</span>
          <span className="announcement__dot" />
          <span>Бесплатная доставка по России</span>
          <Link to="/admin" className="announcement__admin">
            Для сотрудников
          </Link>
        </div>
      </div>

      <header className="site-header">
        <div className="container site-header__inner">
          <Logo />

          <nav className="site-nav" aria-label="Основная навигация">
            {links.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>

          <div className="site-header__actions">
            <button
              type="button"
              className="cart-trigger"
              onClick={onCartOpen}
              aria-label={`Открыть корзину, ${quantityLabel(count)}`}
            >
              <Icon name="cart" size={21} />
              <span className="cart-trigger__label">Корзина</span>
              <span className={`cart-trigger__count ${count ? 'is-filled' : ''}`}>
                {count}
              </span>
            </button>

            <button
              type="button"
              className="icon-button menu-trigger"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
            >
              <Icon name={menuOpen ? 'close' : 'menu'} size={22} />
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="mobile-menu">
            <nav className="container mobile-menu__nav" aria-label="Мобильная навигация">
              {links.map((link) => (
                <a key={link.href} href={link.href} onClick={() => setMenuOpen(false)}>
                  {link.label}
                  <Icon name="arrow" size={18} />
                </a>
              ))}
              <Link to="/admin" onClick={() => setMenuOpen(false)}>
                Админ-панель
                <Icon name="arrow" size={18} />
              </Link>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
