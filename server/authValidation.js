export function normalizeEmail(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

export function validEmail(value) {
  if (!value || value.length > 254 || /\s/.test(value)) return false;
  const parts = value.split('@');
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  return (
    local.length > 0 &&
    local.length <= 64 &&
    !local.startsWith('.') &&
    !local.endsWith('.') &&
    !local.includes('..') &&
    /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/i.test(local) &&
    domain.includes('.') &&
    domain.split('.').every((label) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))
  );
}

export function registrationError(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return 'Перевірте дані реєстрації.';
  if (!validEmail(normalizeEmail(body.email))) return 'Вкажіть коректну адресу електронної пошти.';
  if (typeof body.password !== 'string' || body.password.length < 8)
    return 'Пароль повинен містити мінімум 8 символів.';

  if (Buffer.byteLength(body.password, 'utf8') > 72)
    return 'Пароль завеликий: дозволено до 72 байтів UTF-8 (українські літери займають більше одного байта).';
  if (body.password !== body.confirmPassword) return 'Паролі не збігаються.';
  return '';
}
