import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Icon } from './Icon';
import { Logo } from './Logo';

export function AdminLayout() {
  const { logout } = useAuth();

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar__brand">
          <Logo light />
          <span className="admin-sidebar__tag">admin</span>
        </div>

        <nav className="admin-nav" aria-label="Разделы админ-панели">
          <span className="admin-nav__label">Управление</span>
          <NavLink
            to="/admin/orders"
            className={({ isActive }) => `admin-nav__link ${isActive ? 'is-active' : ''}`}
          >
            <Icon name="orders" size={20} />
            <span>Заказы</span>
          </NavLink>
          <NavLink
            to="/admin/products"
            className={({ isActive }) => `admin-nav__link ${isActive ? 'is-active' : ''}`}
          >
            <Icon name="box" size={20} />
            <span>Товары</span>
          </NavLink>
        </nav>

        <div className="admin-sidebar__bottom">
          <a className="admin-sidebar__store-link" href="/" target="_blank" rel="noreferrer">
            <Icon name="arrowLeft" size={17} />
            Открыть витрину
          </a>
          <div className="admin-user">
            <span className="admin-user__avatar">А</span>
            <span>
              <strong>Администратор</strong>
              <small>Полный доступ</small>
            </span>
            <button type="button" onClick={logout} aria-label="Выйти" title="Выйти">
              <Icon name="logout" size={18} />
            </button>
          </div>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-mobile-header">
          <Logo compact />
          <nav className="admin-mobile-header__nav">
            <NavLink to="/admin/orders">Заказы</NavLink>
            <NavLink to="/admin/products">Товары</NavLink>
          </nav>
          <button type="button" className="icon-button" onClick={logout} aria-label="Выйти">
            <Icon name="logout" size={20} />
          </button>
        </header>
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
