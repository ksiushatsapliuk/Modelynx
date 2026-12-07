import { useState } from 'react';
import { multiplicityError } from '../utils/diagramMultiplicity';

export function MultiplicityField({ id, label, value = '', onChange, onFocus, onBlur }) {
  const [previous, setPrevious] = useState(value);
  const [draft, setDraft] = useState(value);
  const [touched, setTouched] = useState(false);

  if (previous !== value) {
    setPrevious(value);
    setDraft(value);
    setTouched(false);
  }
  const error = multiplicityError(draft.trim());
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-xs text-slate-400 mb-1"
      >
        {label}
      </label>
      <input
        id={id}
        value={draft}
        placeholder="Наприклад, 0..*"
        maxLength={22}
        aria-invalid={touched && Boolean(error)}
        aria-describedby={`${id}-hint`}
        onFocus={onFocus}
        onChange={(event) => {
          const next = event.target.value;
          setDraft(next);
          setTouched(false);
          if (!multiplicityError(next.trim())) onChange(next.trim());
        }}
        onBlur={() => {
          setTouched(true);
          onBlur?.();
        }}
        className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm"
      />
      <p
        id={`${id}-hint`}
        className={`text-xs mt-1 ${touched && error ? 'text-red-300' : 'text-slate-500'}`}
        role={touched && error ? 'alert' : undefined}
      >
        {touched && error
          ? `${error} На діаграмі залишено останнє коректне значення.`
          : 'Порожнє поле приховує кратність.'}
      </p>
    </div>
  );
}
