import { useDiagram } from '../context/DiagramContext';
import { connectionDefinitions, connectionPalettes } from '../utils/diagramConnections';
import { nodeDefinitions } from '../utils/diagramNodes';
import { supportsMultiplicity } from '../utils/diagramMultiplicity';
import { MultiplicityField } from './MultiplicityField';
import { isSequenceMessage, sequenceStep } from '../utils/diagramSequence';
import { SequenceStepField } from './SequenceStepField';

export const ConnectionProperties = ({ connection }) => {
  const { state, dispatch } = useDiagram();
  const update = (props) =>
    dispatch({ type: 'UPDATE_CONNECTION_PROPS', payload: { id: connection.id, props } });
  const group = {
    onFocus: () => dispatch({ type: 'BEGIN_CHANGE' }),
    onBlur: () => dispatch({ type: 'END_CHANGE' }),
  };
  const name = (id) => {
    const node = state.nodes.find((item) => item.id === id);
    return node?.title || nodeDefinitions[node?.type]?.label;
  };
  return (
    <aside
      aria-label="Властивості зв’язку"
      className="editor-panel editor-properties"
    >
      <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
        Властивості зв’язку
      </h3>
      {state.diagramType === 'SEQUENCE' && isSequenceMessage(connection) && (
        <SequenceStepField
          key={connection.id}
          value={sequenceStep(connection)}
          onChange={(value) => update({ step: value })}
          {...group}
        />
      )}
      {state.diagramType === 'SEQUENCE' && connection.fromId === connection.toId && (
        <p className="text-xs text-slate-400">
          Повідомлення самому собі: учасник викликає власну дію. Стрілка повертається на його лінію
          життя.
        </p>
      )}
      {connection.type === 'message' && (
        <div>
          <label htmlFor="message-kind">Вид повідомлення</label>
          <select
            id="message-kind"
            value={connection.messageKind || 'sync'}
            onChange={(event) => update({ messageKind: event.target.value })}
          >
            <option value="sync">Синхронне – заповнена стрілка</option>
            <option value="async">Асинхронне – відкрита стрілка</option>
            <option value="create">Створення – до заголовка об’єкта</option>
            <option value="delete">Видалення – до хрестика</option>
          </select>
        </div>
      )}
      {state.diagramType === 'USE_CASE' &&
        ['association', 'include', 'extend', 'inheritance'].includes(connection.type) && (
          <div>
            <label htmlFor="connection-routing">Лінія зв’язку</label>
            <select
              id="connection-routing"
              value={connection.routing || 'orthogonal'}
              onChange={(event) => update({ routing: event.target.value })}
            >
              <option value="orthogonal">Ламана – прямі кути</option>
              <option value="straight">Пряма – між фігурами</option>
            </select>
            <p className="text-xs text-slate-400">
              Пряма лінія допомагає розвести зв’язки від одного актора. Кінці приєднуються до
              контуру фігур.
            </p>
          </div>
        )}
      {['flow', 'objectFlow', 'extend'].includes(connection.type) && (
        <div>
          <label htmlFor="connection-guard">Умова</label>
          <input
            id="connection-guard"
            maxLength={200}
            value={connection.guard || ''}
            onChange={(event) => update({ guard: event.target.value })}
            {...group}
          />
        </div>
      )}
      <div>
        <label
          htmlFor="connection-label"
          className="block text-xs text-slate-400 mb-1"
        >
          Підпис зв’язку
        </label>
        <input
          id="connection-label"
          value={connection.label || ''}
          maxLength={200}
          onChange={(event) => update({ label: event.target.value })}
          {...group}
          className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm"
        />
      </div>
      <div>
        <label
          htmlFor="connection-type"
          className="block text-xs text-slate-400 mb-1"
        >
          Тип обраного зв’язку
        </label>
        <select
          id="connection-type"
          value={connection.type}
          onChange={(event) =>
            update({
              type: event.target.value,
              messageKind: undefined,
              guard: undefined,
              ...(!['association', 'include', 'extend', 'inheritance'].includes(event.target.value)
                ? { routing: undefined }
                : {}),
              fromRole: undefined,
              toRole: undefined,
              toNavigable: undefined,
              ...(!supportsMultiplicity(event.target.value)
                ? { fromMultiplicity: '', toMultiplicity: '' }
                : {}),
            })
          }
          {...group}
          className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm"
        >
          {connectionPalettes[state.diagramType].map((type) => (
            <option
              key={type}
              value={type}
            >
              {connectionDefinitions[type].label}
            </option>
          ))}
        </select>
      </div>
      {state.diagramType === 'CLASS' && supportsMultiplicity(connection.type) && (
        <>
          <label htmlFor="from-role">Роль біля початку</label>
          <input
            id="from-role"
            maxLength={60}
            value={connection.fromRole || ''}
            onChange={(event) => update({ fromRole: event.target.value })}
            {...group}
          />
          <label htmlFor="to-role">Роль біля кінця</label>
          <input
            id="to-role"
            maxLength={60}
            value={connection.toRole || ''}
            onChange={(event) => update({ toRole: event.target.value })}
            {...group}
          />
          <label>
            <input
              type="checkbox"
              checked={Boolean(connection.toNavigable)}
              onChange={(event) => update({ toNavigable: event.target.checked })}
            />{' '}
            Навігація від початку до кінця
          </label>
          <MultiplicityField
            key={`${connection.id}:from`}
            id="connection-from-multiplicity"
            label={`Кратність біля «${name(connection.fromId)}»`}
            value={connection.fromMultiplicity}
            onChange={(value) => update({ fromMultiplicity: value })}
            {...group}
          />
          <MultiplicityField
            key={`${connection.id}:to`}
            id="connection-to-multiplicity"
            label={`Кратність біля «${name(connection.toId)}»`}
            value={connection.toMultiplicity}
            onChange={(value) => update({ toMultiplicity: value })}
            {...group}
          />
        </>
      )}
      <p className="text-xs text-slate-400">
        Від: {name(connection.fromId)}
        <br />
        До: {name(connection.toId)}
      </p>
      {state.connectionError && (
        <p
          role="alert"
          className="text-xs text-red-300"
        >
          {state.connectionError}
        </p>
      )}
      <button
        onClick={() => dispatch({ type: 'DELETE_ELEMENT' })}
        className="mt-auto text-red-300 border border-red-500/20 rounded p-2 text-sm"
      >
        Видалити зв’язок
      </button>
    </aside>
  );
};
