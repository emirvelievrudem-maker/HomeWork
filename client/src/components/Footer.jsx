import { Link } from 'react-router-dom';
import { Logo } from './Logo';
import { Icon } from './Icon';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__top">
        <div className="footer__brand">
          <Logo light />
          <p>
            Небольшая обжарочная и кофейный магазин. Ищем интересные лоты,
            обжариваем небольшими партиями и отправляем по всей России.
          </p>
        </div>

        <div className="footer__column">
          <span className="footer__heading">Навигация</span>
          <a href="#catalog">Каталог</a>
          <a href="#about">О нас</a>
          <a href="#delivery">Доставка и оплата</a>
          <Link to="/admin">Админ-панель</Link>
        </div>

        <div className="footer__column">
          <span className="footer__heading">Связаться</span>
          <a href="tel:+74951234567">+7 (495) 123-45-67</a>
          <a href="mailto:hello@zerno.coffee">hello@zerno.coffee</a>
          <span>Москва, Большая Никитская, 12</span>
          <span>Ежедневно, 09:00–21:00</span>
        </div>
      </div>

      <div className="container footer__bottom">
        <span>© {new Date().getFullYear()} ЗЁРНО. Кофе с человеческим лицом.</span>
        <span className="footer__made">
          <Icon name="bean" size={15} />
          Сделано с любовью к кофе
        </span>
      </div>
    </footer>
  );
}
