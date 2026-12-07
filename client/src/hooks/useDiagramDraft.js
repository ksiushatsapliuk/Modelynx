import { useEffect, useRef, useState } from 'react';
import {
  AUTOSAVE_INTERVAL_MS,
  readDraft,
  writeDraft,
  removeDraft,
  draftErrorMessage,
  draftStorageKey,
} from '../utils/diagramDraft';

export function useDiagramDraft({
  userId,
  documentKey,
  snapshot,
  dirty,
  enabled,
  onRestore,
  baseUpdatedAt,
}) {
  const [recovery, setRecovery] = useState(() => {
    try {
      return {
        draft: readDraft(window.localStorage, userId, documentKey),
        error: '',
        corrupt: false,
      };
    } catch (error) {
      return {
        draft: null,
        error: draftErrorMessage(error),
        corrupt: Object.hasOwn(error, 'raw'),
        raw: error.raw,
      };
    }
  });
  const pending = Boolean(recovery.draft || recovery.corrupt);
  const [notice, setNotice] = useState(null);
  const message = notice?.snapshot === snapshot ? notice.text : '';
  const [saveError, setSaveError] = useState('');
  const expectedRaw = useRef(recovery.draft?.raw ?? recovery.raw ?? null);
  const lastWrittenSnapshot = useRef(null);
  const flushRef = useRef(() => {});
  const abandoned = useRef(false);
  const latest = useRef({ snapshot, dirty, baseUpdatedAt, enabled: enabled && !pending });

  useEffect(() => {
    latest.current = {
      snapshot,
      dirty,
      baseUpdatedAt,
      enabled: enabled && !pending && !abandoned.current,
    };
  });

  useEffect(() => {
    const flush = () => {
      const current = latest.current;
      if (!current.enabled || abandoned.current) return;
      try {
        if (!current.dirty) {
          if (expectedRaw.current !== null) {
            removeDraft(window.localStorage, userId, documentKey, expectedRaw.current);
            expectedRaw.current = null;
            lastWrittenSnapshot.current = null;
            setNotice(null);
          }
          return;
        }
        let record;
        if (current.snapshot === lastWrittenSnapshot.current) {
          record = readDraft(window.localStorage, userId, documentKey);
          if (!record || record.raw !== expectedRaw.current) {
            throw new Error(
              'Чернетку змінила інша вкладка. Збережіть поточну роботу на сервер або у JSON перед повторним відкриттям редактора.',
            );
          }
        } else {
          record = writeDraft(
            window.localStorage,
            userId,
            documentKey,
            JSON.parse(current.snapshot),
            expectedRaw.current,
            Date.now(),
            current.baseUpdatedAt,
          );
        }
        expectedRaw.current = record.raw;
        lastWrittenSnapshot.current = current.snapshot;
        setSaveError('');
        setNotice({
          snapshot: current.snapshot,
          text: `Чернетку збережено о ${new Date(record.updatedAt).toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}`,
        });
      } catch (error) {
        setSaveError(draftErrorMessage(error));
      }
    };
    flushRef.current = flush;
    const onStorage = (event) => {
      if (
        event.key === draftStorageKey(userId, documentKey) &&
        event.newValue !== expectedRaw.current &&
        latest.current.dirty
      )
        setSaveError(
          'Чернетку змінила інша вкладка. Ваша робота залишається в редакторі; збережіть її у JSON або окремою серверною копією.',
        );
    };
    window.addEventListener('storage', onStorage);
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flush();
    };
    const timer = window.setInterval(flush, AUTOSAVE_INTERVAL_MS);
    flush();
    window.addEventListener('pagehide', flush);
    window.addEventListener('beforeunload', flush);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.clearInterval(timer);
      window.removeEventListener('pagehide', flush);
      window.removeEventListener('beforeunload', flush);
      document.removeEventListener('visibilitychange', onVisibility);
      flush();
    };
  }, [userId, documentKey]);

  const restore = () => {
    if (!recovery.draft) return;
    const document = recovery.draft.document;
    latest.current = { ...latest.current, snapshot: JSON.stringify(document), enabled: false };
    onRestore(document, recovery.draft.baseUpdatedAt ?? null);
    setRecovery({ draft: null, error: '', corrupt: false });
    setNotice({ snapshot: JSON.stringify(document), text: 'Чернетку відновлено' });
  };

  const discard = () => {
    try {
      removeDraft(window.localStorage, userId, documentKey, expectedRaw.current);
      expectedRaw.current = null;
      lastWrittenSnapshot.current = null;
      setRecovery({ draft: null, error: '', corrupt: false });
      setSaveError('');
      setNotice(null);
      return true;
    } catch (error) {
      setSaveError(draftErrorMessage(error));
      return false;
    }
  };

  const discardForReload = () => {
    if (!discard()) return false;
    abandoned.current = true;
    latest.current = { ...latest.current, dirty: false, enabled: false };
    return true;
  };

  const afterServerSave = (nextVersion) => {
    latest.current = { ...latest.current, dirty: false, baseUpdatedAt: nextVersion };
    try {
      removeDraft(window.localStorage, userId, documentKey, expectedRaw.current);
      expectedRaw.current = null;
      lastWrittenSnapshot.current = null;
      setSaveError('');
      setNotice({ snapshot: latest.current.snapshot, text: 'Збережено на сервері' });
    } catch (error) {
      setSaveError(draftErrorMessage(error));
    }
  };

  return {
    saveNow: () => flushRef.current(),
    pending,
    recovery,
    restore,
    discard,
    discardForReload,
    afterServerSave,
    message,
    error: saveError || recovery.error,
  };
}
