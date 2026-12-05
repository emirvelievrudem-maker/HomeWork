import { Link } from 'react-router-dom';

export function Logo({ compact = false, light = false }) {
  return (
    <Link
      className={`logo ${compact ? 'logo--compact' : ''} ${light ? 'logo--light' : ''}`}
      to="/"
      aria-label="ЗЁРНО — на главную"
    >
      <span className="logo__mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none">
          <circle cx="16" cy="16" r="15" stroke="currentColor" strokeWidth="1.2" />
          <path
            d="M16 6.5c4.7 0 8.5 4.2 8.5 9.5s-3.8 9.5-8.5 9.5S7.5 21.3 7.5 16 11.3 6.5 16 6.5Z"
            fill="currentColor"
            opacity=".16"
          />
          <path
            d="M16 7.5c-3 4.6-3 12.4 0 17"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="logo__text">
        <span className="logo__word">ЗЁРНО</span>
        {!compact && <span className="logo__sub">coffee atelier</span>}
      </span>
    </Link>
  );
}
