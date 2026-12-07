import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { SpatialGrid } from '../components/landing/SpatialGrid';
import { DiagramPreview } from '../components/landing/DiagramPreview';
import { BrandMark, BrandWordmark } from '../components/landing/Brand';
import './LandingPage.css';

const Arrow = () => <span aria-hidden="true">↗</span>;
const diagrams = [
  {
    type: 'usecase',
    name: 'Варіанти використання',
    note: 'Погляньте на систему очима користувача',
    route: 'USE_CASE',
    number: '01',
    description:
      'Показують, хто користується системою та які завдання в ній виконує. Допомагають визначити її можливості й межі ще до проєктування деталей.',
    elements:
      'Актори, варіанти використання, межа системи; асоціації, включення, розширення й узагальнення.',
  },
  {
    type: 'class',
    name: 'Діаграми класів',
    note: 'Надайте системі чітку структуру',
    route: 'CLASS',
    number: '02',
    description:
      'Описують структуру системи: її класи, дані, поведінку та зв’язки між ними. Допомагають продумати модель перед написанням коду.',
    elements:
      'Класи, інтерфейси, переліки enum, атрибути й методи; успадкування, асоціації та кратності.',
  },
  {
    type: 'activity',
    name: 'Діаграми діяльності',
    note: 'Покажіть шлях від дії до результату',
    route: 'ACTIVITY',
    number: '03',
    description:
      'Показують перебіг процесу: послідовність дій, рішення та паралельні гілки. Допомагають пояснити алгоритм або робочий сценарій.',
    elements:
      'Початок, дії, умови, злиття альтернатив, розділення й синхронізація потоків, завершення.',
  },
  {
    type: 'sequence',
    name: 'Діаграми послідовності',
    note: 'Зробіть взаємодії зрозумілими',
    route: 'SEQUENCE',
    number: '04',
    description:
      'Показують обмін повідомленнями між учасниками в часі. Допомагають розібратися, хто, кому та в якому порядку передає запити й відповіді.',
    elements:
      'Учасники й актори, лінії життя, повідомлення та повернення; порядок кроків і повідомлення самому собі.',
  },
];

function Reveal({ children, className = '', ...props }) {
  const ref = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          ref.current?.classList.add('is-visible');
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return (
    <section
      ref={ref}
      className={`feature-panel reveal ${className}`}
      {...props}
    >
      {children}
    </section>
  );
}

export const LandingPage = () => {
  const [started, setStarted] = useState(false);
  const [demoPaused, setDemoPaused] = useState(false);
  const startButton = useRef(null);
  const loginChoice = useRef(null);
  const restoreStartFocus = useRef(false);
  const diagramDialog = useRef(null);
  const [selectedDiagram, setSelectedDiagram] = useState(null);
  useEffect(() => {
    if (selectedDiagram && !diagramDialog.current.open) diagramDialog.current.showModal();
  }, [selectedDiagram]);
  useEffect(() => {
    if (started) loginChoice.current?.focus({ preventScroll: true });
    else if (restoreStartFocus.current) {
      startButton.current?.focus({ preventScroll: true });
      restoreStartFocus.current = false;
    }
  }, [started]);
  const closeChoices = (event) => {
    if (event.key === 'Escape') {
      restoreStartFocus.current = true;
      setStarted(false);
    }
  };

  return (
    <main
      className="modelynx-landing"
      lang="uk"
      id="top"
    >
      <section
        className="landing-hero"
        aria-labelledby="hero-title"
      >
        <div className="hero-surface">
          <SpatialGrid />
        </div>
        <div
          className="hero-glow"
          aria-hidden="true"
        />
        <div className="hero-content">
          <p className="hero-eyebrow">
            <span /> ПРОСТІР ДЛЯ ВПОРЯДКОВАНИХ ІДЕЙ
          </p>
          <BrandMark hero />
          <h1 id="hero-title">
            <BrandWordmark />
          </h1>
          <p className="hero-description">
            Великі системи починаються з чіткого бачення.
            <br />
            Перетворюйте ваші ідеї на UML-діаграми.
          </p>
          <div
            className={`hero-actions ${started ? 'is-open' : ''}`}
            onKeyDown={closeChoices}
          >
            <button
              ref={startButton}
              className="start-work"
              onClick={() => setStarted(!started)}
              aria-expanded={started}
              aria-controls="start-choices"
            >
              Почати роботу
            </button>
            <div
              className="start-choices"
              id="start-choices"
              hidden={!started}
            >
              <Link
                ref={loginChoice}
                to="/login"
                className="choice-login"
              >
                Увійти <Arrow />
              </Link>
              <Link
                to="/register"
                className="choice-register"
              >
                Реєстрація <Arrow />
              </Link>
            </div>
          </div>
          <p className="hero-footnote">Ваші ідеї. Ваш браузер. Ваш робочий простір.</p>
        </div>
        <div className="hero-bottom">
          <span>СТВОРЕНО, ЩОБ ПОЄДНУВАТИ ІДЕЇ</span>
          <a href="#possibilities">
            ДІЗНАТИСЯ БІЛЬШЕ <span aria-hidden="true">↓</span>
          </a>
          <span>UML БЕЗ ЗАЙВИХ СКЛАДНОЩІВ</span>
        </div>
      </section>
      <div
        className="possibilities-space"
        id="possibilities"
      >
        <div
          className="possibilities-grid"
          aria-hidden="true"
        >
          <SpatialGrid quiet />
        </div>
        <div className="section-intro">
          <span className="eyebrow">МОЖЛИВОСТІ</span>
          <p>
            Менше складнощів.
            <br />
            <span>Більше розуміння.</span>
          </p>
          <a
            href="#diagram-types"
            className="intro-coordinate"
          >
            [ ОБЕРІТЬ ДІАГРАМУ ↓ ]
          </a>
        </div>
        <div className="feature-stack">
          <Reveal
            className="about-panel"
            aria-labelledby="about-title"
          >
            <div className="panel-copy">
              <span className="eyebrow">
                <i>01 /</i> ВІД ДУМКИ ДО СТРУКТУРИ
              </span>
              <h2 id="about-title">
                Великі ідеї.
                <br />
                Зрозумілі зв’язки.
              </h2>
              <p>
                Від першого ескізу до продуманої системи. Modelynx надає ідеям візуальну мову, щоб
                ви могли проєктувати, розуміти й пояснювати складне.
              </p>
              <a
                href="#diagram-types"
                className="text-link"
              >
                Оберіть вашу діаграму <Arrow />
              </a>
            </div>
            <div className="about-art">
              <span className="art-caption">
                <span className="live-dot" /> ВАША ІДЕЯ НАБУВАЄ ФОРМИ
              </span>
              <DiagramPreview type="class" />
              <div className="art-tools">
                <span>Поєднуйте.</span>
                <span>Уточнюйте.</span>
                <span>Втілюйте.</span>
              </div>
            </div>
            <div className="panel-bottom">
              <span>ДУМАЙТЕ ВІЗУАЛЬНО</span>
              <span>СТВОРЮЙТЕ УСВІДОМЛЕНО</span>
            </div>
          </Reveal>
          <Reveal
            className="diagrams-panel"
            id="diagram-types"
            aria-labelledby="diagrams-title"
          >
            <div className="panel-heading">
              <div>
                <span className="eyebrow">
                  <i>02 /</i> СВОЯ МОВА ДЛЯ КОЖНОГО РІВНЯ
                </span>
                <h2 id="diagrams-title">
                  Різні погляди.
                  <br />
                  <span>Єдина система.</span>
                </h2>
              </div>
              <p>
                Оберіть, із чого почати.
                <br />
                Знайдіть потрібні зв’язки.
              </p>
            </div>
            <div className="diagram-gallery">
              {diagrams.map((diagram) => (
                <article
                  className="diagram-tile"
                  key={diagram.type}
                >
                  <div className="tile-topline">
                    <span>{diagram.number} / UML</span>
                  </div>
                  <button
                    type="button"
                    className="diagram-image-link"
                    onClick={() => setSelectedDiagram(diagram)}
                    aria-haspopup="dialog"
                    aria-label={`Дізнатися більше: ${diagram.name.toLowerCase()}`}
                  >
                    <DiagramPreview type={diagram.type} />
                    <span className="image-caption">{diagram.name}</span>
                  </button>
                  <div className="tile-description">
                    <h3>
                      <button
                        type="button"
                        onClick={() => setSelectedDiagram(diagram)}
                        aria-haspopup="dialog"
                      >
                        {diagram.name} <Arrow />
                      </button>
                    </h3>
                    <p>{diagram.note}</p>
                  </div>
                </article>
              ))}
            </div>
          </Reveal>
          <Reveal
            className="ai-panel"
            aria-labelledby="ai-title"
          >
            <div className="panel-copy">
              <span className="eyebrow">
                <i>03 /</i> НАСТУПНИЙ КРОК
              </span>
              <h2 id="ai-title">
                Від зображення.
                <br />
                До живої схеми.
              </h2>
              <p>
                Діаграма – це більше, ніж зображення. Ми досліджуємо можливість розпізнавання
                UML-елементів на PNG за допомогою ШІ, щоб перетворювати їх на схему, яку можна
                редагувати.
              </p>
              <div className="concept-label">
                <span /> РОЗПІЗНАВАННЯ ШІ · ДЕМОНСТРАЦІЯ ІДЕЇ
              </div>
              <p className="concept-note">
                Погляд у майбутнє. Розпізнавання зображень у редакторі ще недоступне.
              </p>
            </div>
            <div
              className={`recognition-demo ${demoPaused ? 'is-paused' : ''}`}
              aria-label="Демонстрація ідеї: PNG-зображення стає редагованою UML-діаграмою"
            >
              <div className="demo-topbar">
                <span className="demo-lights">
                  <i />
                  <i />
                  <i />
                </span>
                <span>робочий простір / діаграма.png</span>
                <button
                  onClick={() => setDemoPaused(!demoPaused)}
                  aria-label={demoPaused ? 'Відтворити анімацію' : 'Призупинити анімацію'}
                >
                  {demoPaused ? '▶' : 'Ⅱ'}
                </button>
              </div>
              <div className="demo-canvas">
                <div className="source-image">
                  <DiagramPreview type="class" />
                </div>
                <div className="detection-box detection-box--one">
                  <span>КЛАС</span>
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
                <div className="detection-box detection-box--two">
                  <span>КЛАС</span>
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
                <div className="detection-box detection-box--three">
                  <span>КЛАС</span>
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
                <div className="scan-line" />
                <div className="demo-detection-label">Елементи розпізнано</div>
              </div>
              <div className="demo-status">
                <span className="scan-stage">
                  Сканування зображення<span>…</span>
                </span>
                <span className="ready-stage">
                  <span className="live-dot" /> Можна редагувати
                </span>
                <span>PNG / UML</span>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
      <footer
        className="landing-footer"
        id="contacts"
      >
        <div className="footer-top">
          <div>
            <Link
              to="/"
              className="landing-brand"
            >
              <BrandMark />
              <BrandWordmark />
            </Link>
            <p>Простір, де ваші ідеї поєднуються.</p>
          </div>
          <a
            href="#top"
            className="back-to-top"
            aria-label="На початок сторінки"
          >
            ↑
          </a>
        </div>
        <div className="footer-columns">
          <div className="footer-message">
            Трохи структури.
            <br />
            <span>Зовсім новий погляд.</span>
          </div>
          <div>
            <h2>МОЖЛИВОСТІ</h2>
            <a href="#possibilities">Про продукт</a>
            <a href="#diagram-types">Типи діаграм</a>
            <Link to="/instruction">Інструкція</Link>
            <Link to="/editor">
              Робочий простір <Arrow />
            </Link>
          </div>
          <div>
            <h2>ВАШ АКАУНТ</h2>
            <Link to="/login">Увійти</Link>
            <Link to="/register">Реєстрація</Link>
          </div>
          <div>
            <h2>КОНТАКТИ</h2>
            <a
              href="https://github.com/ksiushatsapliuk"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub <Arrow />
            </a>
            <span className="developer-name">
              Оксана Цаплюк
              <br />
              Розробниця проєкту
            </span>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Modelynx. Оксана Цаплюк.</span>
          <span>ДЛЯ ІДЕЙ, ЯКІ ПОЄДНУЮТЬ.</span>
          <span>СТВОРЕНО З УВАГОЮ ДО ДЕТАЛЕЙ</span>
        </div>
      </footer>
      <dialog
        ref={diagramDialog}
        className="landing-dialog"
        aria-labelledby="diagram-info-title"
        aria-describedby="diagram-info-description"
        onClose={() => setSelectedDiagram(null)}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;
          const rect = event.currentTarget.getBoundingClientRect();
          if (
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom
          )
            event.currentTarget.close();
        }}
      >
        {selectedDiagram && (
          <>
            <span className="eyebrow">ЗНАЙОМСТВО З ДІАГРАМОЮ</span>
            <h2 id="diagram-info-title">{selectedDiagram.name}</h2>
            <DiagramPreview type={selectedDiagram.type} />
            <p id="diagram-info-description">{selectedDiagram.description}</p>
            <p className="diagram-info-elements">
              <strong>Що є в редакторі</strong>
              {selectedDiagram.elements}
            </p>
            <div>
              <Link
                to={`/editor?type=${selectedDiagram.route}`}
                className="choice-register"
              >
                Спробувати <Arrow />
              </Link>
              <button
                type="button"
                autoFocus
                onClick={() => diagramDialog.current.close()}
              >
                Повернутися до перегляду
              </button>
            </div>
          </>
        )}
      </dialog>
    </main>
  );
};
