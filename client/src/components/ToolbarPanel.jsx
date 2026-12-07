import { PaletteNodeIcon } from './PaletteNodeIcon';
import { useState } from 'react';
import { useDiagram } from '../context/DiagramContext';
import { diagramPalettes, nodeDefinitions } from '../utils/diagramNodes';
import { connectionDefinitions, connectionPalettes } from '../utils/diagramConnections';

export const ToolbarPanel = ({ onAdd, onConnect, initialUniversal = false }) => {
  const { state, dispatch } = useDiagram();
  const [universal, setUniversal] = useState(initialUniversal);
  return (
    <aside
      aria-label="Типи, елементи та зв’язки"
      className="editor-panel editor-palette"
    >
      <div>
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
          Тип діаграми
        </h3>
        <div className="editor-diagram-types">
          {[
            { id: 'CLASS', label: 'Діаграма класів' },
            { id: 'USE_CASE', label: 'Варіанти використання' },
            { id: 'SEQUENCE', label: 'Послідовності' },
            { id: 'ACTIVITY', label: 'Діяльності' },
          ].map((item) => (
            <button
              type="button"
              key={item.id}
              aria-pressed={state.diagramType === item.id}
              onClick={() => {
                if (
                  item.id !== state.diagramType &&
                  (state.nodes.length || state.connections.length) &&
                  !window.confirm('Змінити тип діаграми й очистити полотно? Дію можна скасувати.')
                )
                  return;
                dispatch({ type: 'SET_DIAGRAM_TYPE', payload: item.id });
              }}
              className={`editor-diagram-type p-2 rounded-lg text-xs font-medium text-left border ${state.diagramType === item.id ? 'bg-purple-600/20 border-purple-500 text-purple-300' : 'bg-purple-950/40 border-purple-900/70 hover:bg-purple-900/40 hover:border-purple-500/70 text-purple-200/80'}`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
          Елементи
        </h3>
        <p className="text-xs text-slate-500 mb-3">
          Перетягніть на полотно або натисніть, щоб додати.
        </p>
        <label className="editor-universal-toggle">
          <input
            type="checkbox"
            checked={universal}
            onChange={(event) => setUniversal(event.target.checked)}
          />{' '}
          Усі елементи
        </label>
        {universal && (
          <p className="text-xs text-slate-500 mb-3">
            Повна палітра. Типи зв’язків та їхні правила залежать від типу діаграми.
          </p>
        )}
        <div className="flex flex-col gap-2">
          {(universal ? Object.keys(nodeDefinitions) : diagramPalettes[state.diagramType]).map(
            (type) => (
              <button
                type="button"
                key={type}
                title={nodeDefinitions[type].hint}
                draggable
                onDragStart={(event) => event.dataTransfer.setData('nodeType', type)}
                onClick={() => onAdd?.(type)}
                className="editor-node-button"
              >
                <span
                  className={`editor-node-icon editor-node-icon--${type}`}
                  aria-hidden="true"
                >
                  <PaletteNodeIcon type={type} />
                </span>
                <span>{nodeDefinitions[type].label}</span>
                <span aria-hidden="true">+</span>
              </button>
            ),
          )}
        </div>
      </div>
      <div>
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
          Зв’язки
        </h3>
        <label
          htmlFor="new-connection-type"
          className="block text-xs text-slate-400 mb-2"
        >
          Тип зв’язку
        </label>
        <select
          id="new-connection-type"
          value={state.connectionType || ''}
          onChange={(event) => {
            dispatch({ type: 'END_CHANGE' });
            dispatch({ type: 'SET_CONNECTION_TYPE', payload: event.target.value });
            if (event.target.value) onConnect?.();
          }}
          className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-sm"
        >
          <option value="">Оберіть тип</option>
          {connectionPalettes[state.diagramType].map((type) => (
            <option
              key={type}
              value={type}
            >
              {connectionDefinitions[type].label}
            </option>
          ))}
        </select>
        <p
          role="status"
          className="text-xs text-slate-400 mt-2"
        >
          {state.connectionType
            ? state.connectionFrom
              ? 'Тепер натисніть на кінцевий елемент.'
              : 'Натисніть на початковий елемент, потім на кінцевий.'
            : 'Оберіть тип, щоб з’єднати два елементи.'}
        </p>
        {state.diagramType === 'SEQUENCE' && (
          <p className="text-xs text-slate-500 mt-2">
            Для повідомлення самому собі оберіть тип зв’язку й двічі натисніть на того самого
            учасника.
          </p>
        )}
        {state.connectionType && (
          <>
            <p className="text-xs text-slate-500 mt-2">
              {connectionDefinitions[state.connectionType]?.hint}
            </p>
            <button
              onClick={() => dispatch({ type: 'SET_CONNECTION_TYPE', payload: null })}
              className="text-purple-300 text-sm underline mt-2"
            >
              Скасувати зв’язок (Esc)
            </button>
          </>
        )}
        {state.connectionError && (
          <p
            role="alert"
            className="text-xs text-red-300 mt-2"
          >
            {state.connectionError}
          </p>
        )}
      </div>
    </aside>
  );
};
