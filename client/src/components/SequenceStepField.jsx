import { useState } from 'react';
import { sequenceStepError } from '../utils/diagramSequence';

export function SequenceStepField({ value, onChange, onFocus, onBlur }) {
  const [previous, setPrevious] = useState(value);
  const [draft, setDraft] = useState(String(value));
  const [touched, setTouched] = useState(false);
  if (previous !== value) {
    setPrevious(value);
    setDraft(String(value));
    setTouched(false);
  }
  const number = draft.trim() === '' ? NaN : Number(draft);
  const error = sequenceStepError(number);
  return (
    <div>
      <label
        htmlFor="sequence-step"
        className="block text-xs text-slate-400 mb-1"
      >
        Крок повідомлення
      </label>
      <input
        id="sequence-step"
        type="number"
        min={1}
        max={999}
        step={1}
        value={draft}
        aria-invalid={touched && Boolean(error)}
        aria-describedby="sequence-step-hint"
        onFocus={onFocus}
        onChange={(event) => {
          const text = event.target.value;
          setDraft(text);
          setTouched(false);
          const next = text.trim() === '' ? NaN : Number(text);
          if (!sequenceStepError(next)) onChange(next);
        }}
        onBlur={() => {
          setTouched(true);
          onBlur?.();
        }}
        className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm"
      />
      <p
        id="sequence-step-hint"
        role={touched && error ? 'alert' : undefined}
        className={`text-xs mt-1 ${touched && error ? 'text-red-300' : 'text-slate-500'}`}
      >
        {touched && error
          ? `${error} Збережено останній коректний крок.`
          : 'Менший номер розташований вище. Кожен номер має бути вільним.'}
      </p>
    </div>
  );
}
