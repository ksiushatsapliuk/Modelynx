import { useDiagram } from '../context/DiagramContext';
import { selectedNodeIds, supportsFrameGroups } from '../utils/diagramGroups';
import { frameTypes } from '../../../shared/umlElements.js';
export function MultiSelectionProperties() {
  const { state, dispatch } = useDiagram(),
    ids = selectedNodeIds(state);
  const arrange =
    supportsFrameGroups(state.diagramType) &&
    !state.nodes.some((node) => ids.includes(node.id) && frameTypes.includes(node.type));
  const act = (type, payload) => {
    dispatch({ type: 'END_CHANGE' });
    dispatch({ type, payload });
  };
  return (
    <aside
      aria-label="Властивості групи"
      className="editor-panel editor-properties editor-multi-selection"
    >
      <h3>Вибрано елементів: {ids.length}</h3>
      <p className="text-xs text-slate-400">
        Shift або Ctrl + натискання – додати чи прибрати фігуру. Перетягніть вибрану фігуру або
        використайте стрілки, щоб перемістити всі вибрані.
      </p>
      <h4>Вирівнювання</h4>
      <div className="editor-arrange-actions">
        {[
          ['left', 'Ліворуч'],
          ['center-x', 'По центру ↔'],
          ['right', 'Праворуч'],
          ['top', 'Угорі'],
          ['center-y', 'По центру ↕'],
          ['bottom', 'Унизу'],
          ['space-x', 'Рівні відступи ↔'],
          ['space-y', 'Рівні відступи ↕'],
        ].map(([mode, label]) => (
          <button
            key={mode}
            type="button"
            disabled={!arrange || (mode.startsWith('space') && ids.length < 3)}
            onClick={() => act('ARRANGE_SELECTION', mode)}
          >
            {label}
          </button>
        ))}
      </div>
      {!arrange && (
        <p className="text-xs text-slate-400">
          Вирівнювання доступне для фігур без рамок у класах, варіантах використання та діяльностях.
        </p>
      )}
      {supportsFrameGroups(state.diagramType) && (
        <button
          type="button"
          onClick={() => act('DUPLICATE_SELECTED_NODE', { token: 'copy_' + crypto.randomUUID() })}
        >
          Дублювати вибране
        </button>
      )}
      <button
        type="button"
        className="text-red-300"
        onClick={() => act('DELETE_ELEMENT')}
      >
        Видалити вибране
      </button>
      <button
        type="button"
        onClick={() => act('SELECT_ELEMENT', null)}
      >
        Зняти вибір
      </button>
      {state.connectionError && (
        <p
          role="alert"
          className="text-red-300"
        >
          {state.connectionError}
        </p>
      )}
    </aside>
  );
}
