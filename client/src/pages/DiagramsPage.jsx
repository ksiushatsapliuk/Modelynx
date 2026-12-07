import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { diagramRequest, diagramTypeLabels } from '../api/diagrams';
import { DiagramPreview } from '../components/landing/DiagramPreview';
import './DiagramsPage.css';

const types = [
  { id: 'ALL', label: 'Усі діаграми' },
  { id: 'CLASS', label: 'Класи' },
  { id: 'USE_CASE', label: 'Варіанти використання' },
  { id: 'SEQUENCE', label: 'Послідовності' },
  { id: 'ACTIVITY', label: 'Діяльності' },
];
const previews = {
  CLASS: 'class',
  USE_CASE: 'usecase',
  SEQUENCE: 'sequence',
  ACTIVITY: 'activity',
};
const formattedDate = (value) => {
  const date = new Date(value);
  return Number.isFinite(date.getTime())
    ? date.toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' })
    : 'Дату не вказано';
};
const SearchIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    aria-hidden="true"
  >
    <circle
      cx="10.5"
      cy="10.5"
      r="6.5"
    />
    <path d="m16 16 4 4" />
  </svg>
);

export const DiagramsPage = () => {
  const [diagrams, setDiagrams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState('');
  const [type, setType] = useState('ALL');
  const [sort, setSort] = useState('updated');
  useEffect(() => {
    const controller = new AbortController();
    diagramRequest('', { signal: controller.signal })
      .then(setDiagrams)
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [attempt]);
  const visible = diagrams
    .filter(
      (diagram) =>
        (type === 'ALL' || diagram.type === type) &&
        diagram.title.toLocaleLowerCase('uk').includes(query.trim().toLocaleLowerCase('uk')),
    )
    .sort((a, b) =>
      sort === 'title'
        ? a.title.localeCompare(b.title, 'uk')
        : new Date(b.updatedAt) - new Date(a.updatedAt) || b.id - a.id,
    );
  const resetFilters = () => {
    setQuery('');
    setType('ALL');
  };

  return (
    <main
      className="diagram-library"
      lang="uk"
    >
      <div className="library-container">
        <section
          className="library-intro"
          aria-labelledby="library-title"
        >
          <div>
            <span className="library-eyebrow">
              <i /> ОСОБИСТИЙ ПРОСТІР
            </span>
            <h1 id="library-title">
              Мої діаграми<span>.</span>
            </h1>
            <p>Ваші ідеї – під рукою. Продовжте роботу там, де зупинилися.</p>
          </div>
          <Link
            to="/editor"
            className="library-create"
          >
            <span aria-hidden="true">+</span> Нова діаграма <span aria-hidden="true">↗</span>
          </Link>
        </section>
        <section
          className="library-documents"
          aria-labelledby="documents-title"
        >
          <div className="library-section-heading">
            <h2 id="documents-title">
              Збережені діаграми {!loading && !error && <span>{diagrams.length}</span>}
            </h2>
            <span className="library-section-note">ПРОСТІР ДЛЯ ВАШИХ ЗВ’ЯЗКІВ</span>
          </div>
          <div className="library-controls">
            <div className="library-search">
              <SearchIcon />
              <label
                className="sr-only"
                htmlFor="diagram-search"
              >
                Пошук за назвою діаграми
              </label>
              <input
                id="diagram-search"
                type="search"
                placeholder="Знайти за назвою…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                disabled={loading || Boolean(error)}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Очистити пошук"
                >
                  ×
                </button>
              )}
            </div>
            <div className="library-sort">
              <label htmlFor="diagram-sort">Порядок</label>
              <select
                id="diagram-sort"
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                disabled={loading || Boolean(error)}
              >
                <option value="updated">За оновленням</option>
                <option value="title">За назвою</option>
              </select>
            </div>
          </div>
          <div
            className="library-types"
            role="group"
            aria-label="Фільтр за типом діаграми"
          >
            {types.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={type === item.id}
                onClick={() => setType(item.id)}
                disabled={loading || Boolean(error)}
              >
                {item.label}
              </button>
            ))}
          </div>
          {loading ? (
            <>
              <p
                role="status"
                className="library-status"
              >
                Завантажуємо діаграми…
              </p>
              <div
                className="library-grid library-skeletons"
                aria-hidden="true"
              >
                {Array.from({ length: 3 }, (_, i) => (
                  <div
                    key={i}
                    className="library-skeleton"
                  >
                    <div />
                    <span />
                    <span />
                  </div>
                ))}
              </div>
            </>
          ) : error ? (
            <div
              className="library-empty library-error"
              role="alert"
            >
              <span
                className="library-empty-icon"
                aria-hidden="true"
              >
                !
              </span>
              <h3>Не вдалося завантажити діаграми</h3>
              <p>{error}</p>
              <button
                type="button"
                className="library-create"
                onClick={() => {
                  setLoading(true);
                  setError('');
                  setAttempt((value) => value + 1);
                }}
              >
                Спробувати ще раз <span aria-hidden="true">↗</span>
              </button>
            </div>
          ) : diagrams.length === 0 ? (
            <div className="library-empty">
              <span
                className="library-empty-icon"
                aria-hidden="true"
              >
                ◇
              </span>
              <h3>Кожна система починається з ідеї.</h3>
              <p>
                Створіть першу діаграму в редакторі та натисніть «Зберегти».
                <br />
                Вона з’явиться тут, і ви зможете повернутися до роботи.
              </p>
              <Link
                to="/editor"
                className="library-create"
              >
                Створити першу діаграму <span aria-hidden="true">↗</span>
              </Link>
            </div>
          ) : (
            <>
              <p
                className="library-result-count"
                role="status"
              >
                Знайдено: {visible.length} із {diagrams.length}
              </p>
              {visible.length === 0 ? (
                <div className="library-empty">
                  <span
                    className="library-empty-icon"
                    aria-hidden="true"
                  >
                    ⌕
                  </span>
                  <h3>Поки без збігів.</h3>
                  <p>Спробуйте іншу назву або змініть тип діаграми.</p>
                  <button
                    type="button"
                    className="library-reset"
                    onClick={resetFilters}
                  >
                    Скинути фільтри
                  </button>
                </div>
              ) : (
                <ul className="library-grid">
                  {visible.map((diagram) => (
                    <li key={diagram.id}>
                      <Link
                        to={`/editor?id=${diagram.id}`}
                        className="library-card"
                        aria-label={`Відкрити діаграму ${diagram.title}`}
                      >
                        <div
                          className="library-card-visual"
                          aria-hidden="true"
                        >
                          <div className="library-card-kicker">
                            <span>UML / {String(diagram.id).padStart(2, '0')}</span>
                            <span>ІЛЮСТРАЦІЯ ТИПУ</span>
                          </div>
                          <DiagramPreview type={previews[diagram.type] || 'class'} />
                          <span className="library-card-open">
                            Відкрити <span>↗</span>
                          </span>
                        </div>
                        <div className="library-card-content">
                          <span className="library-type-badge">
                            {diagramTypeLabels[diagram.type] || 'UML-діаграма'}
                          </span>
                          <h3>{diagram.title}</h3>
                          <div className="library-card-meta">
                            <span>Оновлено {formattedDate(diagram.updatedAt)}</span>
                            <span aria-hidden="true">↗</span>
                          </div>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </section>
        <footer className="library-footer">
          <span>MODELYNX / ВІД ІДЕЇ ДО СТРУКТУРИ</span>
          <Link to="/#contacts">
            Зв’язатися з розробницею <span aria-hidden="true">↗</span>
          </Link>
        </footer>
      </div>
    </main>
  );
};
