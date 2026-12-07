import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AuthLayout } from '../components/auth/AuthLayout';
import { AuthField } from '../components/auth/AuthField';

export const RegisterPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [confirmationError, setConfirmationError] = useState('');
  const [pending, setPending] = useState(false);
  const { register } = useAuth();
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
    if (password !== confirmPassword) {
      setConfirmationError('Паролі не збігаються. Перевірте підтвердження.');
      return;
    }
    setConfirmationError('');
    setPending(true);
    try {
      await register(email.trim(), password, confirmPassword);
      navigate('/login', { state: { from: destination, registered: true } });
    } catch (err) {
      setError(
        err.name === 'TypeError'
          ? 'Не вдалося з’єднатися із сервером. Спробуйте ще раз.'
          : err.message === 'Такий email вже зареєстровано.'
            ? 'Цю адресу електронної пошти вже зареєстровано.'
            : err.message || 'Не вдалося створити акаунт. Спробуйте ще раз.',
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <AuthLayout
      mode="register"
      destination={destination}
    >
      <div className="auth-form-heading">
        <span className="auth-eyebrow">НОВИЙ ПОЧАТОК. ВАШ ПРОСТІР.</span>
        <h2>Почнімо з ідеї.</h2>
        <p>
          Створіть акаунт – і дайте вашим
          <br />
          ідеям власну структуру.
        </p>
      </div>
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
        aria-label="Форма реєстрації"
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
            autoComplete="new-password"
            placeholder="Придумайте пароль"
            hint="Щонайменше 8 символів; до 72 байтів UTF-8."
            minLength={8}
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setConfirmationError('');
              setError('');
            }}
            required
          />
          <AuthField
            label="Підтвердження паролю"
            password
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Повторіть ваш пароль"
            value={confirmPassword}
            error={confirmationError}
            onChange={(event) => {
              setConfirmPassword(event.target.value);
              setConfirmationError('');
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
                Створюємо акаунт…
              </>
            ) : (
              <>
                Зареєструватися <span aria-hidden="true">↗</span>
              </>
            )}
          </button>
        </fieldset>
        <p className="auth-form-switch">
          Вже маєте акаунт?{' '}
          <Link
            to="/login"
            state={{ from: destination }}
          >
            Увійти
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};
