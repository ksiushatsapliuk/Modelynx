import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { DiagramProvider, useDiagram } from '../context/DiagramContext';
import { diagramRequest } from '../api/diagrams';
import { ToolbarPanel } from '../components/ToolbarPanel';
import { DiagramCanvas } from '../components/DiagramCanvas';
import { PropertiesPanel } from '../components/PropertiesPanel';
import { MAX_DIAGRAM_FILE_BYTES, parseDiagramFile, saveDiagramFile } from '../utils/diagramFile';
import { useAuth } from '../context/AuthContext';
import { useDiagramDraft } from '../hooks/useDiagramDraft';
import { NewDiagramDialog } from '../components/NewDiagramDialog';
import './EditorPage.css';

const EditorWorkspace = ({
  diagramId,
  initialDocument,
  onImport,
  documentKey,
  initialUniversal,
}) => {
  const { user } = useAuth();
  const { state, dispatch } = useDiagram();
  const [, setSearchParams] = useSearchParams();
  const [title, setTitle] = useState(initialDocument?.title || 'Нова діаграма');
  const fileInput = useRef(null);
  const discardingForReload = useRef(false);
  const errorDialog = useRef(null);
  const newDialog = useRef(null);
  const [fileError, setFileError] = useState('');
  const [fileBusy, setFileBusy] = useState(false);
  const [fileMessage, setFileMessage] = useState('');
  const [loading, setLoading] = useState(Boolean(diagramId));
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [savedSnapshot, setSavedSnapshot] = useState(null);
  const [serverVersion, setServerVersion] = useState(null);
  const [saveConflict, setSaveConflict] = useState(false);
  const [sidePanel, setSidePanel] = useState(null);
  const canvas = useRef(null);
  const palettePanel = useRef(null);
  const propertiesPanel = useRef(null);
  const panelTrigger = useRef(null);
  const fileMenu = useRef(null);
  const snapshot = JSON.stringify({
    title,
    type: state.diagramType,
    data: { nodes: state.nodes, connections: state.connections },
  });
  const emptySnapshot = JSON.stringify({
    title: 'Нова діаграма',
    type: initialDocument?.type || 'CLASS',
    data: { nodes: [], connections: [] },
  });
  const dirty = (savedSnapshot ?? emptySnapshot) !== snapshot;
  const draft = useDiagramDraft({
    userId: user.id,
    documentKey,
    snapshot,
    dirty,
    enabled: !loading && !loadError && !saving,
    baseUpdatedAt: serverVersion,
    onRestore: (document, version) => {
      setServerVersion(version);
      setTitle(document.title);
      dispatch({ type: 'LOAD_DIAGRAM', payload: document });
    },
  });

  useEffect(() => {
    if (!sidePanel || !window.matchMedia('(max-width: 1000px)').matches) return;
    const panel = sidePanel === 'palette' ? palettePanel : propertiesPanel;
    panel.current?.querySelector('button, input, select, textarea')?.focus({ preventScroll: true });
  }, [sidePanel]);

  useEffect(() => {
    const dismiss = (event) => {
      if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
      fileMenu.current?.removeAttribute('open');
      if (sidePanel && !state.connectionType && window.matchMedia('(max-width: 1000px)').matches) {
        setSidePanel(null);
        panelTrigger.current?.focus({ preventScroll: true });
      }
    };
    const outside = (event) => {
      if (!fileMenu.current?.contains(event.target)) fileMenu.current?.removeAttribute('open');
    };
    document.addEventListener('keydown', dismiss);
    document.addEventListener('pointerdown', outside);
    return () => {
      document.removeEventListener('keydown', dismiss);
      document.removeEventListener('pointerdown', outside);
    };
  }, [sidePanel, state.connectionType]);

  useEffect(() => {
    if (loading || loadError || saving || fileBusy || draft.pending) return;
    const handleKey = (event) => {
      if (event.key === 'Escape' && state.connectionType) {
        dispatch({ type: 'SET_CONNECTION_TYPE', payload: null });
        return;
      }
      if (
        event.isComposing ||
        event.altKey ||
        event.target.closest?.(
          'input, textarea, select, [contenteditable]:not([contenteditable="false"]), dialog[open]',
        )
      )
        return;
      const key = event.key.toLowerCase();
      if (key === 'escape') {
        dispatch({ type: 'SET_CONNECTION_TYPE', payload: null });
        return;
      }
      if ((event.ctrlKey || event.metaKey) && (key === 'z' || key === 'y')) {
        event.preventDefault();
        dispatch({ type: key === 'y' || event.shiftKey ? 'REDO' : 'UNDO' });
      } else if (key === 'delete' && !event.ctrlKey && !event.metaKey && state.selectedElement) {
        event.preventDefault();
        dispatch({ type: 'DELETE_ELEMENT' });
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [
    loading,
    loadError,
    saving,
    fileBusy,
    draft.pending,
    state.selectedElement,
    state.connectionType,
    dispatch,
  ]);

  const importFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setFileBusy(true);
    setFileMessage('');
    try {
      if (!file.name.toLowerCase().endsWith('.json'))
        throw new Error('Оберіть файл діаграми з розширенням .json.');
      if (file.size > MAX_DIAGRAM_FILE_BYTES)
        throw new Error('Файл завеликий. Максимальний розмір – 5 МБ.');
      const diagram = parseDiagramFile(await file.text());
      if (
        dirty &&
        !window.confirm('Відкрити файл замість поточної діаграми? Незбережені зміни буде втрачено.')
      )
        return;
      onImport(diagram);
    } catch (err) {
      setFileError(err.message);
      errorDialog.current.showModal();
    } finally {
      setFileBusy(false);
    }
  };

  const exportFile = async (chooseLocation = false) => {
    setFileBusy(true);
    setFileMessage('');
    setError('');
    try {
      setFileMessage(await saveDiagramFile(JSON.parse(snapshot), { chooseLocation }));
    } catch (err) {
      if (err.name !== 'AbortError') setError(err.message || 'Не вдалося зберегти JSON-файл.');
    } finally {
      setFileBusy(false);
    }
  };

  const exportImage = async (format) => {
    if (fileBusy) return;
    setFileBusy(true);
    setFileMessage('');
    setError('');
    try {
      const { saveDiagramImage } = await import('../utils/exportDiagramImage.jsx');
      setFileMessage(await saveDiagramImage(JSON.parse(snapshot), format));
    } catch (err) {
      console.error('Diagram image export failed:', err);
      setError(
        typeof err.message === 'string' && /^[А-ЯІЇЄҐа-яіїєґ]/u.test(err.message)
          ? err.message
          : 'Не вдалося експортувати зображення. Спробуйте ще раз або оберіть інший формат.',
      );
    } finally {
      setFileBusy(false);
    }
  };

  useEffect(() => {
    if (!diagramId) return;
    const controller = new AbortController();
    diagramRequest(`/${diagramId}`, { signal: controller.signal })
      .then((diagram) => {
        setServerVersion(diagram.updatedAt);
        setTitle(diagram.title);
        dispatch({ type: 'LOAD_DIAGRAM', payload: diagram });
        setSavedSnapshot(
          JSON.stringify({
            title: diagram.title,
            type: diagram.type,
            data: { nodes: diagram.data.nodes, connections: diagram.data.connections },
          }),
        );
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setLoadError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [diagramId, dispatch]);

  useEffect(() => {
    if (!dirty || loading || loadError) return;
    const warn = (event) => {
      if (discardingForReload.current) return;
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty, loading, loadError]);

  const save = async (event, asCopy = false) => {
    event.preventDefault();
    if (saving) return;
    if (!title.trim()) {
      setError('Вкажіть назву діаграми.');
      return;
    }
    draft.saveNow();
    setSaving(true);
    setSaveConflict(false);
    setError('');
    const payload = {
      title: asCopy ? title.trim().slice(0, 190) + ' – копія' : title.trim(),
      type: state.diagramType,
      data: { nodes: state.nodes, connections: state.connections },
    };
    try {
      const updating = Boolean(diagramId && !asCopy);
      const diagram = await diagramRequest(updating ? `/${diagramId}` : '', {
        method: updating ? 'PUT' : 'POST',
        body: JSON.stringify({
          ...payload,
          ...(updating ? { expectedUpdatedAt: serverVersion } : {}),
        }),
      });
      draft.afterServerSave(diagram.updatedAt);
      setServerVersion(diagram.updatedAt);
      setTitle(diagram.title);
      setSavedSnapshot(JSON.stringify(payload));
      if (!diagramId || asCopy) setSearchParams({ id: String(diagram.id) }, { replace: true });
    } catch (err) {
      setError(err.message);
      setSaveConflict([409, 428].includes(err.status));
    } finally {
      setSaving(false);
    }
  };

  const closePanel = () => {
    setSidePanel(null);
    panelTrigger.current?.focus({ preventScroll: true });
  };
  const togglePanel = (name, event) => {
    panelTrigger.current = event.currentTarget;
    setSidePanel((current) => (current === name ? null : name));
  };
  const closeFiles = () => fileMenu.current?.removeAttribute('open');

  if (loading)
    return (
      <div
        className="editor-loading"
        role="status"
      >
        <span /> Завантажуємо ваш робочий простір…
      </div>
    );
  if (loadError)
    return (
      <div className="editor-loading editor-load-error">
        <p role="alert">{loadError}</p>
        <Link to="/diagrams">До моїх діаграм ↗</Link>
      </div>
    );

  return (
    <div
      className="editor-shell"
      style={{ height: 'calc(100svh - var(--work-nav-height, 65px))' }}
    >
      {draft.pending && (
        <section
          aria-label="Відновлення чернетки"
          className="editor-recovery"
        >
          <div>
            <h2>
              {draft.recovery.corrupt
                ? 'Не вдалося прочитати чернетку'
                : 'Знайдено незбережену чернетку'}
            </h2>
            <p>
              {draft.recovery.draft
                ? `«${draft.recovery.draft.document.title || 'Без назви'}» – ${new Date(draft.recovery.draft.updatedAt).toLocaleString('uk-UA')}. Відновлення замінить вміст редактора, але не змінить серверну версію.`
                : draft.recovery.error}
            </p>
          </div>
          <div className="editor-recovery-actions">
            {draft.recovery.draft && (
              <button
                type="button"
                onClick={draft.restore}
              >
                Відновити чернетку
              </button>
            )}
            <button
              type="button"
              onClick={draft.discard}
            >
              Продовжити без чернетки
            </button>
          </div>
        </section>
      )}
      <fieldset
        disabled={saving || fileBusy || draft.pending}
        className="editor-workspace"
      >
        <form
          onSubmit={save}
          className="editor-document-bar"
        >
          <div className="editor-title-field">
            <span
              className="editor-document-icon"
              aria-hidden="true"
            >
              ▤
            </span>
            <div>
              <label htmlFor="diagram-title">Назва діаграми</label>
              <input
                id="diagram-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                required
                maxLength={200}
              />
            </div>
          </div>
          <div className="editor-save-actions">
            {!draft.error && !draft.pending && (
              <span
                role="status"
                aria-label="Стан збереження"
                title="Локальна копія змін зберігається кожні 30 секунд."
                className="editor-save-status"
              >
                <span
                  aria-hidden="true"
                  data-waiting={!draft.message && dirty ? 'true' : 'false'}
                />
                {draft.message ||
                  (!dirty && diagramId ? 'Збережено на сервері' : 'Очікує автозбереження')}
              </span>
            )}
            <button
              type="submit"
              disabled={saving}
              className="editor-save-button"
            >
              {saving ? 'Збереження…' : 'Зберегти'} <span aria-hidden="true">↗</span>
            </button>
            <Link
              to="/diagrams"
              onClick={(event) => {
                if (dirty && !window.confirm('Є незбережені зміни. Вийти без збереження?'))
                  event.preventDefault();
              }}
              className="editor-library-link"
            >
              Мої діаграми
            </Link>
          </div>
          {error && (
            <p
              role="alert"
              className="editor-message editor-message--error"
            >
              {error}
            </p>
          )}
          {draft.error && (
            <p
              role="alert"
              className="editor-message editor-message--warning"
            >
              {draft.error}
            </p>
          )}
        </form>
        {saveConflict && (
          <section
            className="editor-recovery"
            aria-label="Конфлікт серверної версії"
          >
            <div>
              <h2>Збережемо обидві версії</h2>
              <p>
                Ваші зміни залишилися в редакторі. Можна створити окрему копію або відкрити
                актуальну серверну діаграму.
              </p>
            </div>
            <div className="editor-recovery-actions">
              <button
                type="button"
                onClick={(event) => save(event, true)}
              >
                Зберегти як окрему діаграму
              </button>
              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      'Відкрити серверну версію замість поточних змін? Спочатку збережіть свою роботу у JSON або окремою копією.',
                    )
                  ) {
                    if (draft.discardForReload()) {
                      discardingForReload.current = true;
                      window.location.reload();
                    }
                  }
                }}
              >
                Відкрити серверну версію
              </button>
            </div>
          </section>
        )}
        <div className="editor-command-bar">
          <div className="editor-command-group">
            <button
              type="button"
              aria-label="Скасувати"
              onClick={() => dispatch({ type: 'UNDO' })}
              disabled={state.historyIndex === 0}
              title="Скасувати (Ctrl+Z)"
            >
              <span aria-hidden="true">↶</span>
              <span className="editor-button-label">Скасувати</span>
            </button>
            <button
              type="button"
              aria-label="Повторити"
              onClick={() => dispatch({ type: 'REDO' })}
              disabled={state.historyIndex >= state.history.length - 1}
              title="Повторити (Ctrl+Shift+Z або Ctrl+Y)"
            >
              <span aria-hidden="true">↷</span>
              <span className="editor-button-label">Повторити</span>
            </button>
          </div>
          <details
            className="editor-file-menu"
            ref={fileMenu}
          >
            <summary>
              Файл <span aria-hidden="true">⌄</span>
            </summary>
            <div className="editor-file-options">
              <button
                type="button"
                onClick={() => {
                  closeFiles();
                  newDialog.current.showModal();
                }}
              >
                Нова діаграма <span aria-hidden="true">+</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  closeFiles();
                  fileInput.current.click();
                }}
              >
                Відкрити JSON <span aria-hidden="true">↗</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  closeFiles();
                  exportFile();
                }}
              >
                Зберегти JSON
              </button>
              {typeof window.showSaveFilePicker === 'function' && (
                <button
                  type="button"
                  onClick={() => {
                    closeFiles();
                    exportFile(true);
                  }}
                >
                  Зберегти JSON як…
                </button>
              )}
              <button
                type="button"
                disabled={!state.nodes.length}
                onClick={() => {
                  closeFiles();
                  exportImage('svg');
                }}
              >
                Експорт SVG
              </button>
              <button
                type="button"
                disabled={!state.nodes.length}
                onClick={() => {
                  closeFiles();
                  exportImage('png');
                }}
              >
                Експорт PNG
              </button>
              <button
                type="button"
                className="editor-danger"
                onClick={() => {
                  closeFiles();
                  if (
                    window.confirm(
                      'Очистити полотно? Усі елементи та зв’язки буде видалено з редактора.',
                    )
                  ) {
                    dispatch({ type: 'CLEAR_CANVAS' });
                    setFileMessage(
                      'Полотно очищено. Серверний запис зміниться лише після натискання «Зберегти».',
                    );
                  }
                }}
              >
                Очистити полотно
              </button>
            </div>
          </details>
          <input
            ref={fileInput}
            aria-label="Файл діаграми JSON"
            type="file"
            accept=".json,application/json"
            onChange={importFile}
            className="hidden"
          />
          <div className="editor-panel-toggles">
            <button
              type="button"
              aria-expanded={sidePanel === 'palette'}
              aria-controls="editor-palette-drawer"
              onClick={(event) => togglePanel('palette', event)}
            >
              Елементи
            </button>
            <button
              type="button"
              aria-expanded={sidePanel === 'properties'}
              aria-controls="editor-properties-drawer"
              onClick={(event) => togglePanel('properties', event)}
            >
              Властивості{state.selectedElement && <span aria-hidden="true">•</span>}
            </button>
          </div>
          <span className="editor-command-caption">РОБОЧИЙ ПРОСТІР / UML</span>
          <Link
            to="/instruction"
            target="_blank"
            rel="noopener noreferrer"
            className="editor-guide-link"
            aria-label="Відкрити інструкцію в новій вкладці"
            title="Інструкція"
          >
            ?
          </Link>
        </div>
        {(fileBusy || fileMessage) && (
          <p
            role="status"
            className="editor-file-message"
          >
            {fileBusy ? 'Обробка файлу…' : fileMessage}
          </p>
        )}
        <NewDiagramDialog
          ref={newDialog}
          dirty={dirty}
          onCreate={(document, universal) => {
            newDialog.current.close();
            onImport(document, universal);
          }}
        />
        <dialog
          ref={errorDialog}
          aria-labelledby="file-error-title"
          className="editor-error-dialog"
        >
          <h2 id="file-error-title">Не вдалося відкрити діаграму</h2>
          <p>{fileError}</p>
          <div>
            <button
              type="button"
              onClick={() => {
                errorDialog.current.close();
                fileInput.current.click();
              }}
            >
              Спробувати інший файл
            </button>
            <button
              type="button"
              onClick={() => {
                if (
                  !dirty ||
                  window.confirm('Створити нову діаграму? Незбережені зміни буде втрачено.')
                ) {
                  errorDialog.current.close();
                  onImport({
                    title: 'Нова діаграма',
                    type: 'CLASS',
                    data: { nodes: [], connections: [] },
                  });
                }
              }}
            >
              Створити нову діаграму
            </button>
            <button
              type="button"
              onClick={() => errorDialog.current.close()}
            >
              Повернутися до редактора
            </button>
          </div>
        </dialog>
        <div
          className={`editor-body ${saving || fileBusy || draft.pending ? 'editor-body--busy' : ''}`}
        >
          {sidePanel && (
            <button
              type="button"
              className="editor-panel-backdrop"
              aria-label="Закрити бічну панель"
              onClick={closePanel}
            />
          )}
          <div
            id="editor-palette-drawer"
            ref={palettePanel}
            className="editor-drawer editor-drawer--palette"
            data-open={sidePanel === 'palette'}
          >
            <div className="editor-drawer-bar">
              <span>Елементи та зв’язки</span>
              <button
                type="button"
                onClick={closePanel}
                aria-label="Закрити панель елементів"
              >
                ×
              </button>
            </div>
            <ToolbarPanel
              initialUniversal={initialUniversal}
              onAdd={(type) => {
                canvas.current?.addNode(type);
                setSidePanel(null);
              }}
              onConnect={() => setSidePanel(null)}
            />
          </div>
          <DiagramCanvas ref={canvas} />
          <div
            id="editor-properties-drawer"
            ref={propertiesPanel}
            className="editor-drawer editor-drawer--properties"
            data-open={sidePanel === 'properties'}
          >
            <div className="editor-drawer-bar">
              <span>Властивості</span>
              <button
                type="button"
                onClick={closePanel}
                aria-label="Закрити панель властивостей"
              >
                ×
              </button>
            </div>
            <PropertiesPanel />
          </div>
        </div>
        <div className="editor-status-bar">
          <span
            className={state.connectionType ? 'editor-connection-notice' : ''}
            role={state.connectionType ? 'status' : undefined}
          >
            {state.connectionType
              ? state.connectionFrom
                ? 'Оберіть кінцевий елемент зв’язку.'
                : 'Оберіть початковий елемент зв’язку.'
              : `Елементів: ${state.nodes.length} · Зв’язків: ${state.connections.length}`}
          </span>
          <span className="editor-shortcuts">
            Ctrl + Z – скасувати <span aria-hidden="true">·</span> Delete – видалити
          </span>
          <span>UML / MODELYNX</span>
        </div>
      </fieldset>
    </div>
  );
};

export const EditorPage = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [imported, setImported] = useState(null);
  const diagramId = searchParams.get('id');
  const importKey = searchParams.get('import');
  const requestedType = ['CLASS', 'USE_CASE', 'SEQUENCE', 'ACTIVITY'].includes(
    searchParams.get('type'),
  )
    ? searchParams.get('type')
    : 'CLASS';
  const documentKey = diagramId
    ? `diagram:${diagramId}`
    : importKey
      ? `import:${importKey}`
      : requestedType === 'CLASS'
        ? 'new'
        : `new:${requestedType}`;
  const initialDocument =
    !diagramId && imported?.key === importKey
      ? imported.diagram
      : !diagramId && !importKey
        ? { title: 'Нова діаграма', type: requestedType, data: { nodes: [], connections: [] } }
        : null;
  const onImport = (diagram, universal = false) => {
    const key = crypto.randomUUID();
    setImported({ key, diagram, universal });
    setSearchParams({ import: key });
  };
  return (
    <DiagramProvider
      key={`${user.id}:${documentKey}`}
      initialDiagram={initialDocument}
    >
      <EditorWorkspace
        diagramId={diagramId}
        initialDocument={initialDocument}
        onImport={onImport}
        documentKey={documentKey}
        initialUniversal={imported?.key === importKey && imported?.universal}
      />
    </DiagramProvider>
  );
};
