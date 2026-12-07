import { forwardRef, useState } from 'react';
import { createDiagramTemplate, diagramTemplateTypes } from '../utils/diagramTemplates';

export const NewDiagramDialog = forwardRef(function NewDiagramDialog({ onCreate, dirty }, ref) {
  const [type, setType] = useState('CLASS');
  const [blank, setBlank] = useState(false);
  const [confirming, setConfirming] = useState(false);
  return (
    <dialog
      ref={ref}
      className="editor-new-dialog"
      aria-labelledby="new-diagram-heading"
      onClose={() => setConfirming(false)}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (dirty && !confirming) {
            setConfirming(true);
            return;
          }
          onCreate(createDiagramTemplate(type, blank), blank);
        }}
      >
        <div className="editor-new-heading">
          <div>
            <span>НОВИЙ ПОЧАТОК</span>
            <h2 id="new-diagram-heading">Створіть свою діаграму</h2>
          </div>
          <button
            type="button"
            aria-label="Закрити вибір діаграми"
            onClick={() => ref.current.close()}
          >
            ×
          </button>
        </div>
        <p>Оберіть тип та почніть із прикладу або чистого полотна.</p>
        <fieldset disabled={confirming}>
          <legend>Тип діаграми</legend>
          <div className="editor-template-types">
            {diagramTemplateTypes.map((item) => (
              <label key={item.id}>
                <input
                  type="radio"
                  name="template-type"
                  value={item.id}
                  checked={type === item.id}
                  onChange={() => setType(item.id)}
                />
                <span>{item.label}</span>
                <small>{item.description}</small>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset
          disabled={confirming}
          className="editor-template-start"
        >
          <legend>Початкове наповнення</legend>
          <label>
            <input
              type="radio"
              name="template-start"
              checked={!blank}
              onChange={() => setBlank(false)}
            />{' '}
            Готовий шаблон
          </label>
          <label>
            <input
              type="radio"
              name="template-start"
              checked={blank}
              onChange={() => setBlank(true)}
            />{' '}
            Порожнє полотно · усі елементи
          </label>
        </fieldset>
        <p className="editor-template-note">
          Відкриється новий документ. До натискання «Зберегти» він не додається до акаунту. Усі
          елементи шаблону можна редагувати.
        </p>
        {confirming && (
          <p
            role="alert"
            className="editor-template-warning"
          >
            Поточна діаграма має незбережені зміни. Створення нової замінить її в редакторі. Щоб
            спершу зберегти роботу, натисніть «Залишити поточну».
          </p>
        )}
        <div className="editor-new-actions">
          <button
            type="button"
            onClick={() => ref.current.close()}
          >
            {confirming ? 'Залишити поточну' : 'Скасувати'}
          </button>
          <button type="submit">{confirming ? 'Так, створити нову' : 'Створити діаграму ↗'}</button>
        </div>
      </form>
    </dialog>
  );
});
