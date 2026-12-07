import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AuthLayout } from '../components/auth/AuthLayout';
import { AuthField } from '../components/auth/AuthField';

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const destination =
    typeof state?.from === 'string' && /^\/editor(?:\?|$)/.test(state.from)
      ? state.from
      : '/editor';

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (pending) return;
    setError('');
    setPending(true);
    try {
      await login(email.trim(), password);
      navigate(destination);
    } catch (err) {
      setError(
        err.name === 'TypeError'
          ? 'Не вдалося з’єднатися із сервером. Спробуйте ще раз.'
          : err.message || 'Не вдалося увійти. Спробуйте ще раз.',
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <AuthLayout
      mode="login"
      destination={destination}
    >
      <div className="auth-form-heading">
        <span className="auth-eyebrow">ПОВЕРНІМОСЯ ДО ВАШИХ ІДЕЙ</span>
        <h2>З поверненням.</h2>
        <p>
          Увійдіть, щоб продовжити роботу
          <br />
          над вашими діаграмами.
        </p>
      </div>
      {state?.registered && (
        <div
          className="auth-feedback auth-feedback--success"
          role="status"
        >
          Акаунт створено. Тепер можна увійти.
        </div>
      )}
      {error && (
        <div
          className="auth-feedback auth-feedback--error"
          role="alert"
        >
          {error}
        </div>
      )}
      <form
        onSubmit={handleSubmit}
        aria-label="Форма входу"
        aria-busy={pending}
      >
        <fieldset disabled={pending}>
          <AuthField
            label="Електронна пошта"
            type="email"
            name="email"
            autoComplete="username"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setError('');
            }}
            required
          />
          <AuthField
            label="Пароль"
            password
            name="password"
            autoComplete="current-password"
            placeholder="Введіть ваш пароль"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setError('');
            }}
            required
          />
          <button
            type="submit"
            className="auth-submit"
          >
            {pending ? (
              <>
                <span
                  className="auth-spinner"
                  aria-hidden="true"
                />{' '}
                Входимо…
              </>
            ) : (
              <>
                Увійти <span aria-hidden="true">↗</span>
              </>
            )}
          </button>
        </fieldset>
        <p className="auth-form-switch">
          Ще немає акаунту?{' '}
          <Link
            to="/register"
            state={{ from: destination }}
          >
            Зареєструватися
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};
