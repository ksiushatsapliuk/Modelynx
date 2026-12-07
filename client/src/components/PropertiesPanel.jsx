import { MultiSelectionProperties } from './MultiSelectionProperties';
import { frameGroupIds, supportsFrameGroups, selectedNodeIds } from '../utils/diagramGroups';
import { lifetimeEndStep } from '../../../shared/sequenceLifecycle.js';
import { classifierTypes, frameTypes } from '../../../shared/umlElements.js';
import { UmlNodeProperties } from './UmlNodeProperties';
import { ActivationProperties } from './ActivationProperties';
import { useDiagram } from '../context/DiagramContext';
import { nodeDefinitions } from '../utils/diagramNodes';
import { ConnectionProperties } from './ConnectionProperties';

export const PropertiesPanel = () => {
  const { state, dispatch } = useDiagram();
  if (selectedNodeIds(state).length > 1) return <MultiSelectionProperties />;
  const selectedNode = state.nodes.find((node) => node.id === state.selectedElement?.id);
  const selectedConnection =
    state.selectedElement?.type === 'connection' &&
    state.connections.find((connection) => connection.id === state.selectedElement.id);
  if (selectedConnection) return <ConnectionProperties connection={selectedConnection} />;
  if (!selectedNode)
    return (
      <aside
        aria-label="Властивості"
        className="editor-panel editor-properties editor-properties-empty"
      >
        <span aria-hidden="true">⌖</span>
        <h3>Усе – у деталях.</h3>
        <p>Оберіть елемент або зв’язок на полотні, щоб змінити його властивості.</p>
      </aside>
    );
  const change = (props) =>
    dispatch({ type: 'UPDATE_NODE_PROPS', payload: { id: selectedNode.id, props } });
  const group = {
    onFocus: () => dispatch({ type: 'BEGIN_CHANGE' }),
    onBlur: () => dispatch({ type: 'END_CHANGE' }),
  };
  const inputClass =
    'w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm text-white focus:outline-none focus:border-purple-500';
  const lifetimeEnd =
    state.diagramType === 'SEQUENCE'
      ? lifetimeEndStep(selectedNode, state.nodes, state.connections)
      : undefined;
  const classLike = classifierTypes.includes(selectedNode.type);
  return (
    <aside
      key={selectedNode.id}
      aria-label="Властивості елемента"
      className="editor-panel editor-properties"
    >
      <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
        Властивості елемента
      </h3>
      <p className="text-sm text-purple-300">{nodeDefinitions[selectedNode.type]?.label}</p>
      {nodeDefinitions[selectedNode.type]?.hint && (
        <p className="text-xs text-slate-400">
          {nodeDefinitions[selectedNode.type].hint}
          {['fork', 'join'].includes(selectedNode.type) &&
            ' Підпис смуги необов’язковий: назву можна залишити порожньою.'}
        </p>
      )}
      {supportsFrameGroups(state.diagramType) && (
        <section
          className="activation-properties editor-frame-actions"
          aria-label="Групування та копіювання"
        >
          {frameTypes.includes(selectedNode.type) && (
            <>
              <label className="flex items-center gap-2 text-xs text-purple-200">
                <input
                  type="checkbox"
                  checked={state.moveFrameContents !== false}
                  onChange={(event) =>
                    dispatch({ type: 'SET_MOVE_FRAME_CONTENTS', payload: event.target.checked })
                  }
                />
                Переміщувати вміст рамки
              </label>
              <p className="text-xs text-slate-400">
                Повністю всередині:{' '}
                {frameGroupIds(state.nodes, selectedNode.id, state.diagramType).size - 1}. Вміст
                визначається на початку переміщення. Вимкніть, щоб пересунути лише рамку.
              </p>
            </>
          )}
          <button
            type="button"
            onClick={() => {
              dispatch({ type: 'END_CHANGE' });
              dispatch({
                type: 'DUPLICATE_SELECTED_NODE',
                payload: { token: 'copy_' + crypto.randomUUID() },
              });
            }}
          >
            Дублювати {frameTypes.includes(selectedNode.type) ? 'рамку з вмістом' : 'елемент'}
          </button>
          <p className="text-xs text-slate-400">
            Копія з’явиться зі зміщенням. До копії рамки входять повністю внутрішні фігури та
            зв’язки між ними.
          </p>
        </section>
      )}
      <div>
        <label
          htmlFor="element-title"
          className="block text-xs text-slate-400 mb-1"
        >
          Назва
        </label>
        <input
          id="element-title"
          type="text"
          value={selectedNode.title || ''}
          onChange={(event) => change({ title: event.target.value })}
          {...group}
          className={inputClass}
        />
      </div>
      {state.diagramType === 'SEQUENCE' && ['lifeline', 'actor'].includes(selectedNode.type) && (
        <ActivationProperties
          key={selectedNode.id}
          node={selectedNode}
        />
      )}
      {lifetimeEnd !== undefined && (
        <p className="text-xs text-purple-200">
          Лінія життя завершується на кроці {lifetimeEnd}. Змініть крок у властивостях маркера
          знищення або повідомлення видалення.
        </p>
      )}
      <UmlNodeProperties
        node={selectedNode}
        change={change}
        group={group}
        connections={state.connections}
        nodes={state.nodes}
        diagramType={state.diagramType}
      />
      {state.connectionError && (
        <p
          role="alert"
          className="text-red-300"
        >
          {state.connectionError}
        </p>
      )}
      {selectedNode.type === 'class' && (
        <label className="flex items-center gap-2 text-xs text-purple-200">
          <input
            type="checkbox"
            checked={Boolean(selectedNode.isAbstract)}
            onChange={(event) => change({ isAbstract: event.target.checked })}
          />{' '}
          Абстрактний клас
        </label>
      )}
      {classLike && (
        <>
          <div>
            <label
              htmlFor="element-attributes"
              className="block text-xs text-slate-400 mb-1"
            >
              {selectedNode.type === 'enumeration'
                ? 'Значення переліку – по одному в рядку'
                : 'Атрибути – по одному в рядку'}
            </label>
            <textarea
              id="element-attributes"
              rows={4}
              value={(selectedNode.attributes || []).join('\n')}
              onChange={(event) => change({ attributes: event.target.value.split('\n') })}
              {...group}
              className={inputClass}
              placeholder={
                selectedNode.type === 'enumeration' ? 'НОВИЙ\nЗБЕРЕЖЕНИЙ' : '- назва: String'
              }
            />
          </div>
          {selectedNode.type !== 'enumeration' && (
            <div>
              <label
                htmlFor="element-methods"
                className="block text-xs text-slate-400 mb-1"
              >
                Методи – по одному в рядку
              </label>
              <textarea
                id="element-methods"
                rows={4}
                value={(selectedNode.methods || []).join('\n')}
                onChange={(event) => change({ methods: event.target.value.split('\n') })}
                {...group}
                className={inputClass}
                placeholder="+ виконати(): void"
              />
            </div>
          )}
        </>
      )}
      <div>
        <label
          htmlFor="element-width"
          className="block text-xs text-slate-400 mb-1"
        >
          Ширина
        </label>
        <input
          id="element-width"
          type="range"
          min={80}
          max={600}
          step={10}
          value={selectedNode.width}
          onChange={(event) => change({ width: Number(event.target.value) })}
          {...group}
          className="w-full accent-purple-500"
        />
        <span className="text-xs text-slate-400">{selectedNode.width} пкс</span>
      </div>
      {(frameTypes.includes(selectedNode.type) ||
        (selectedNode.type === 'lifeline' && lifetimeEnd === undefined)) && (
        <div>
          <label
            htmlFor="element-height"
            className="block text-xs text-slate-400 mb-1"
          >
            {selectedNode.type === 'lifeline' ? 'Довжина лінії життя' : 'Висота рамки'}
          </label>
          <input
            id="element-height"
            type="range"
            min={120}
            max={1200}
            step={10}
            value={selectedNode.height}
            onChange={(event) => change({ height: Number(event.target.value) })}
            {...group}
            className="w-full accent-purple-500"
          />
          <span className="text-xs text-slate-400">{selectedNode.height} пкс</span>
        </div>
      )}
      <div>
        <label
          htmlFor="element-font"
          className="block text-xs text-slate-400 mb-1"
        >
          Розмір тексту
        </label>
        <select
          id="element-font"
          value={selectedNode.fontSize || 12}
          onChange={(event) => change({ fontSize: Number(event.target.value) })}
          {...group}
          className={inputClass}
        >
          {[10, 12, 14, 16, 18, 20].map((size) => (
            <option
              key={size}
              value={size}
            >
              {size} пкс
            </option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="element-fill"
            className="block text-xs text-slate-400 mb-1"
          >
            Заливка
          </label>
          <input
            id="element-fill"
            type="color"
            value={selectedNode.fill || '#1e293b'}
            onChange={(event) => change({ fill: event.target.value })}
            {...group}
            className="w-full h-9"
          />
        </div>
        <div>
          <label
            htmlFor="element-stroke"
            className="block text-xs text-slate-400 mb-1"
          >
            Контур
          </label>
          <input
            id="element-stroke"
            type="color"
            value={selectedNode.stroke || '#64748b'}
            onChange={(event) => change({ stroke: event.target.value })}
            {...group}
            className="w-full h-9"
          />
        </div>
      </div>
      <button
        onClick={() => dispatch({ type: 'DELETE_ELEMENT' })}
        className="mt-auto bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 p-2 rounded text-xs font-medium"
      >
        Видалити елемент
      </button>
    </aside>
  );
};
