import { useState } from 'react';
import { sequenceLifecycleError } from '../../../shared/sequenceLifecycle.js';
import { useDiagram } from '../context/DiagramContext';
import { activationError, MAX_ACTIVATIONS } from '../../../shared/diagramActivation.js';

function ActivationRow({ interval, index, onSave, onRemove }) {
  const [start, setStart] = useState(String(interval.startStep));
  const [end, setEnd] = useState(String(interval.endStep));
  const [error, setError] = useState('');
  return (
    <div className="activation-row">
      <div className="activation-fields">
        <label>
          Початок {index + 1}
          <input
            aria-label={`Початок активації ${index + 1}`}
            type="number"
            min="1"
            max="999"
            step="1"
            value={start}
            onChange={(e) => setStart(e.target.value)}
          />
        </label>
        <label>
          Завершення {index + 1}
          <input
            aria-label={`Завершення активації ${index + 1}`}
            type="number"
            min="1"
            max="999"
            step="1"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
          />
        </label>
      </div>
      <div className="activation-actions">
        <button
          type="button"
          onClick={() => setError(onSave({ startStep: Number(start), endStep: Number(end) }))}
        >
          Застосувати
        </button>
        <button
          type="button"
          aria-label={`Видалити активацію ${index + 1}`}
          onClick={onRemove}
        >
          Прибрати
        </button>
      </div>
      {error && (
        <p
          role="alert"
          className="activation-error"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export const ActivationProperties = ({ node }) => {
  const { state, dispatch } = useDiagram();
  const intervals = node.activations || [];
  const [error, setError] = useState('');
  const change = (activations) => {
    const candidate = { ...node, activations };
    const message =
      activationError(candidate, state.diagramType) ||
      sequenceLifecycleError(
        state.nodes.map((item) => (item.id === node.id ? candidate : item)),
        state.connections,
        state.diagramType,
      );
    if (!message) {
      dispatch({ type: 'UPDATE_NODE_PROPS', payload: { id: node.id, props: { activations } } });
      setError('');
    }
    return message;
  };
  const add = () => {
    const startStep = Math.max(0, ...intervals.map((interval) => interval.endStep)) + 1;
    setError(change([...intervals, { startStep, endStep: Math.min(999, startStep + 1) }]));
  };
  return (
    <section
      className="activation-properties"
      aria-label="Активації учасника"
    >
      <h4>Смуги активації</h4>
      <p>
        Періоди виконання дії на лінії життя. Початок і завершення задаються кроками повідомлень.
        Зміни інтервалу підтвердіть кнопкою «Застосувати».
      </p>
      {intervals.map((interval, index) => (
        <ActivationRow
          key={`${index}:${interval.startStep}:${interval.endStep}`}
          interval={interval}
          index={index}
          onSave={(value) => change(intervals.map((item, i) => (i === index ? value : item)))}
          onRemove={() => setError(change(intervals.filter((_, i) => i !== index)))}
        />
      ))}
      <button
        type="button"
        disabled={intervals.length >= MAX_ACTIVATIONS}
        onClick={add}
      >
        Додати активацію
      </button>
      {error && (
        <p
          role="alert"
          className="activation-error"
        >
          {error}
        </p>
      )}
      <p>
        Для вкладеної активації задайте початок пізніше, а завершення раніше, ніж у зовнішньої. Її
        смуга зміститься праворуч. Часткові перетини не дозволені.
      </p>
    </section>
  );
};
