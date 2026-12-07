import { useState } from 'react';
import { destructionMessage, destructionStep } from '../../../shared/sequenceLifecycle.js';
import { nextSequenceStep } from '../utils/diagramSequence';

export const DestructionProperties = ({ node, nodes, connections, change }) => {
  const incoming = destructionMessage(node, connections);
  const step = destructionStep(node, connections) ?? Math.min(999, nextSequenceStep(connections));
  const [draft, setDraft] = useState(String(step));
  const [error, setError] = useState('');
  const apply = () => {
    const value = draft.trim() ? Number(draft) : NaN;
    if (!Number.isInteger(value) || value < 1 || value > 999) {
      setError('Вкажіть цілий крок від 1 до 999.');
      return;
    }
    setError('');
    change({ destructionStep: value });
  };
  return (
    <section
      className="activation-properties"
      aria-label="Завершення лінії життя"
    >
      <label htmlFor="destruction-participant">Учасник для знищення</label>
      <select
        id="destruction-participant"
        value={node.participantId || ''}
        onChange={(event) => {
          const owner = nodes.find((item) => item.id === node.participantId);
          change({
            participantId: event.target.value,
            destructionStep: step,
            ...(!event.target.value && owner
              ? { x: owner.x + Math.max(80, owner.width) / 2 - Math.max(80, node.width) / 2 }
              : {}),
          });
        }}
      >
        <option value="">Без прив’язки – окремий хрестик</option>
        {nodes
          .filter((item) => ['actor', 'lifeline'].includes(item.type))
          .map((item) => (
            <option
              key={item.id}
              value={item.id}
            >
              {item.title || (item.type === 'actor' ? 'Актор' : 'Учасник')}
            </option>
          ))}
      </select>
      {node.participantId && (
        <>
          <label htmlFor="destruction-step">Крок знищення</label>
          <input
            id="destruction-step"
            type="number"
            min="1"
            max="999"
            step="1"
            disabled={Boolean(incoming)}
            value={incoming ? step : draft}
            onChange={(event) => setDraft(event.target.value)}
          />
          {incoming ? (
            <p>
              Крок визначає повідомлення видалення. Щоб змінити його, оберіть відповідну стрілку.
            </p>
          ) : (
            <button
              type="button"
              onClick={apply}
            >
              Застосувати крок знищення
            </button>
          )}
          <p>
            Хрестик прив’язаний до лінії життя й рухається разом з учасником. Повідомлення та
            активації після знищення відхиляються.
          </p>
        </>
      )}
      {error && (
        <p
          role="alert"
          className="activation-error"
        >
          {error}
        </p>
      )}
    </section>
  );
};
