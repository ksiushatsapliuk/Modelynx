import { Link } from 'react-router-dom';
import { BrandMark, BrandWordmark } from '../landing/Brand';
import { DiagramPreview } from '../landing/DiagramPreview';
import './AuthPages.css';

export const AuthLayout = ({ mode, destination, children }) => (
  <div
    className="auth-screen"
    lang="uk"
  >
    <header className="auth-header">
      <Link
        to="/"
        className="auth-brand"
        aria-label="Modelynx – головна"
      >
        <BrandMark />
        <BrandWordmark />
      </Link>
      <Link
        to="/"
        className="auth-back"
      >
        На головну <span aria-hidden="true">↗</span>
      </Link>
    </header>
    <main className="auth-main">
      <section
        className="auth-story"
        aria-labelledby="auth-story-title"
      >
        <span className="auth-eyebrow">
          <i /> ВАШ ПРОСТІР ДЛЯ UML
        </span>
        <h1 id="auth-story-title">
          Ідеї набувають
          <br />
          <span>чітких обрисів.</span>
        </h1>
        <p>
          Продумуйте структуру, знаходьте зв’язки
          <br className="auth-desktop-break" /> й перетворюйте складне на зрозуміле.
        </p>
        <div
          className="auth-diagram-art"
          aria-hidden="true"
        >
          <div className="auth-art-label">
            <span>01 / ПОЄДНУЙТЕ ІДЕЇ</span>
            <span>↗</span>
          </div>
          <DiagramPreview type="class" />
          <div className="auth-art-bottom">
            <span className="auth-art-dot" /> Одна ідея. Безліч зв’язків.
          </div>
        </div>
        <div className="auth-story-note">
          <span>ВІД ДУМКИ ДО СИСТЕМИ</span>
          <span>З MODELYNX ↗</span>
        </div>
      </section>
      <section
        className="auth-form-side"
        aria-label={mode === 'login' ? 'Вхід у Modelynx' : 'Створення акаунту Modelynx'}
      >
        <div className="auth-panel">
          <nav
            className="auth-tabs"
            aria-label="Вибір входу або реєстрації"
          >
            <Link
              to="/login"
              state={{ from: destination }}
              aria-current={mode === 'login' ? 'page' : undefined}
            >
              Вхід
            </Link>
            <Link
              to="/register"
              state={{ from: destination }}
              aria-current={mode === 'register' ? 'page' : undefined}
            >
              Реєстрація
            </Link>
          </nav>
          {children}
        </div>
        <p className="auth-panel-caption">
          <span aria-hidden="true">◇</span> Ваші діаграми починаються тут.
        </p>
      </section>
    </main>
    <footer className="auth-footer">
      <span>© {new Date().getFullYear()} Modelynx · Оксана Цаплюк</span>
      <a
        href="https://github.com/ksiushatsapliuk"
        target="_blank"
        rel="noopener noreferrer"
      >
        GitHub <span aria-hidden="true">↗</span>
      </a>
    </footer>
  </div>
);
