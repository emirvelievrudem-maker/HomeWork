import { Link } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { Icon } from '../components/Icon';

export function NotFoundPage() {
  return (
    <div className="not-found">
      <Logo />
      <div className="not-found__content">
        <span className="not-found__code">404</span>
        <h1>Эта страница остыла</h1>
        <p>Похоже, такой страницы нет. Зато у нас есть свежий кофе.</p>
        <Link to="/" className="button button--primary">
          На главную
          <Icon name="arrow" size={18} />
        </Link>
      </div>
    </div>
  );
}
