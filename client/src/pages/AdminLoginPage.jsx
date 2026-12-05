import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Icon } from '../components/Icon';
import { Logo } from '../components/Logo';

export function AdminLoginPage() {
  const { isAuthenticated, login } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/admin/orders" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!password) {
      setError('Введите пароль');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await login(password);
      notify('Добро пожаловать в админ-панель');
      const destination = location.state?.from?.pathname || '/admin/orders';
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-page">
      <section className="login-visual">
        <div className="login-visual__top">
          <Logo light />
          <Link to="/" className="login-visual__back">
            <Icon name="arrowLeft" size={16} />
            На витрину
          </Link>
        </div>

        <div className="login-visual__copy">
          <span className="eyebrow eyebrow--light">
            <span className="eyebrow__line" />
            внутренняя панель
          </span>
          <h1>
            Всё под
            <br />
            <em>контролем.</em>
          </h1>
          <p>
            Заказы, статусы и витрина — в одном спокойном месте. Без лишних
            кликов и таблиц из прошлого века.
          </p>
        </div>

        <div className="login-visual__footer">
          <div className="login-visual__stat">
            <strong>REST API</strong>
            <span>единая точка правды</span>
          </div>
          <div className="login-visual__stat">
            <strong>SQLite</strong>
            <span>данные магазина</span>
          </div>
        </div>
        <div className="login-visual__orb" aria-hidden="true">
          <Icon name="bean" size={320} strokeWidth={0.4} />
        </div>
      </section>

      <section className="login-form-side">
        <div className="login-form">
          <div className="login-form__mobile-logo">
            <Logo />
          </div>
          <span className="eyebrow eyebrow--small">Авторизация</span>
          <h2>Вход в панель</h2>
          <p className="login-form__lead">
            Введите административный пароль, чтобы продолжить.
          </p>

          <form onSubmit={handleSubmit}>
            <label className="field">
              <span>Пароль</span>
              <div className="password-input">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    if (error) setError('');
                  }}
                  placeholder="••••••••••"
                  autoComplete="current-password"
                  data-autofocus
                />
                <button
                  type="button"
                  className="password-input__toggle"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                >
                  <Icon name="eye" size={19} />
                </button>
              </div>
            </label>

            {error && (
              <div className="form-error" role="alert">
                <Icon name="close" size={16} />
                {error}
              </div>
            )}

            <button
              type="submit"
              className="button button--primary button--full"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span className="spinner spinner--small" />
                  Проверяем...
                </>
              ) : (
                <>
                  Войти
                  <Icon name="arrow" size={18} />
                </>
              )}
            </button>
          </form>

          <p className="login-form__hint">
            <Icon name="user" size={15} />
            Пароль задаётся в <code>server/.env</code> — переменная{' '}
            <code>ADMIN_PASSWORD</code>.
          </p>
          <Link to="/" className="login-form__back">
            <Icon name="arrowLeft" size={15} />
            Вернуться в магазин
          </Link>
        </div>
      </section>
    </div>
  );
}
