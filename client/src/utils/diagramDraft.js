import { validateDiagramDocument } from './diagramFile.js';

export const AUTOSAVE_INTERVAL_MS = 30_000;

export function draftStorageKey(userId, documentKey) {
  return `modelynx:draft:v1:${encodeURIComponent(userId)}:${encodeURIComponent(documentKey)}`;
}

function validateDraftDocument(document) {
  if (!document || typeof document.title !== 'string' || document.title.length > 200) {
    throw new Error('Некоректна назва чернетки.');
  }
  return {
    ...validateDiagramDocument({ ...document, title: document.title.trim() || 'Нова діаграма' }),
    title: document.title,
  };
}

export function readDraft(storage, userId, documentKey) {
  const raw = storage.getItem(draftStorageKey(userId, documentKey));
  if (raw === null) return null;
  try {
    const record = JSON.parse(raw);
    if (
      !record ||
      record.version !== 1 ||
      record.userId !== userId ||
      record.documentKey !== documentKey ||
      !Number.isFinite(record.updatedAt) ||
      record.updatedAt <= 0
    ) {
      throw new Error('Некоректний запис чернетки.');
    }
    if (
      record.baseUpdatedAt !== undefined &&
      record.baseUpdatedAt !== null &&
      (typeof record.baseUpdatedAt !== 'string' ||
        !Number.isFinite(Date.parse(record.baseUpdatedAt)) ||
        new Date(record.baseUpdatedAt).toISOString() !== record.baseUpdatedAt)
    )
      throw new Error('Некоректна версія чернетки.');
    return { ...record, document: validateDraftDocument(record.document), raw };
  } catch {
    const error = new Error('Локальна чернетка пошкоджена. Можна продовжити без неї.');
    error.raw = raw;
    throw error;
  }
}

function checkUnchanged(storage, key, expectedRaw) {
  if (storage.getItem(key) !== expectedRaw) {
    throw new Error(
      'Чернетку змінила інша вкладка. Збережіть поточну роботу на сервер або у JSON перед повторним відкриттям редактора.',
    );
  }
}

export function writeDraft(
  storage,
  userId,
  documentKey,
  document,
  expectedRaw = null,
  now = Date.now(),
  baseUpdatedAt = null,
) {
  const key = draftStorageKey(userId, documentKey);
  checkUnchanged(storage, key, expectedRaw);
  const record = {
    version: 1,
    userId,
    documentKey,
    updatedAt: now,
    baseUpdatedAt,
    document: validateDraftDocument(document),
  };
  const raw = JSON.stringify(record);
  storage.setItem(key, raw);
  return { ...record, raw };
}

export function removeDraft(storage, userId, documentKey, expectedRaw) {
  const key = draftStorageKey(userId, documentKey);
  checkUnchanged(storage, key, expectedRaw);
  storage.removeItem(key);
}

export function draftErrorMessage(error) {
  if (error.name === 'QuotaExceededError')
    return 'У локальному сховищі немає місця для чернетки. Збережіть діаграму на сервер або у JSON.';
  if (error.name === 'SecurityError')
    return 'Браузер заборонив локальне автозбереження. Збережіть діаграму на сервер або у JSON.';
  return (
    error.message ||
    'Не вдалося зберегти локальну чернетку. Скористайтеся серверним збереженням або JSON.'
  );
}
