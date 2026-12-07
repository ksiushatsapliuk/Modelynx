import { useId, useState } from 'react';

export const AuthField = ({ label, hint, error, password = false, ...props }) => {
  const id = useId();
  const [visible, setVisible] = useState(false);
  return (
    <div className={`auth-field ${error ? 'auth-field--invalid' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <div className="auth-input-wrap">
        <input
          {...props}
          id={id}
          type={password ? (visible ? 'text' : 'password') : props.type || 'text'}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? `${id}-help` : undefined}
          onInput={(event) => event.currentTarget.setCustomValidity('')}
          onInvalid={(event) => {
            const field = event.currentTarget;
            field.setCustomValidity(
              field.validity.valueMissing
                ? 'Заповніть це поле.'
                : field.validity.typeMismatch
                  ? 'Вкажіть коректну адресу електронної пошти.'
                  : field.validity.tooShort
                    ? `Введіть щонайменше ${props.minLength} символів.`
                    : 'Перевірте значення поля.',
            );
          }}
        />
        {password && (
          <button
            type="button"
            className="auth-visibility"
            aria-label={`${visible ? 'Приховати' : 'Показати'}: ${label.toLowerCase()}`}
            aria-pressed={visible}
            onClick={() => setVisible(!visible)}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
              <circle
                cx="12"
                cy="12"
                r="3"
              />
              {visible && <path d="M3 3l18 18" />}
            </svg>
          </button>
        )}
      </div>
      {(hint || error) && (
        <p
          id={`${id}-help`}
          className={error ? 'auth-field-error' : 'auth-field-hint'}
          role={error ? 'alert' : undefined}
        >
          {error || hint}
        </p>
      )}
    </div>
  );
};
