import { Link, useLocation } from 'react-router-dom';
import { DiagramPreview } from '../components/landing/DiagramPreview';
import './InstructionPage.css';
import { GuideElements, GuideConnections } from '../components/GuideDiagramHelp';

const sections = [
  ['guide-start', 'Перші кроки'],
  ['guide-elements', 'Елементи та властивості'],
  ['guide-connections', 'Зв’язки'],
  ['guide-save', 'Збереження та чернетки'],
  ['guide-keys', 'Навігація й клавіші'],
  ['guide-questions', 'Поширені запитання'],
];
const types = [
  ['CLASS', 'Класи'],
  ['USE_CASE', 'Варіанти використання'],
  ['SEQUENCE', 'Послідовності'],
  ['ACTIVITY', 'Діяльності'],
];
const statuses = [
  [
    'Очікує автозбереження',
    'Редактор очікує наступної перевірки локальної чернетки. Для запису в акаунт натисніть «Зберегти».',
  ],
  [
    'Чернетку збережено о 14:05:30',
    'Локальну копію записано в браузері. Час наведено для прикладу; у редакторі він відповідає моменту запису.',
  ],
  [
    'Чернетку відновлено',
    'Локальну копію повернуто на полотно. Перевірте її та натисніть «Зберегти», щоб оновити діаграму в акаунті.',
  ],
  [
    'Збережено на сервері',
    'Поточну версію записано до вашого акаунту. Її можна відкрити зі сторінки «Мої діаграми».',
  ],
];
const shortcuts = [
  ['Перехід до наступного / попереднього елемента', ['Tab / Shift + Tab']],
  ['Вибір елемента або кінця зв’язку', ['Enter / пробіл']],
  ['Точне переміщення вибраного елемента', ['← ↑ ↓ →']],
  ['Переміщення на 10 одиниць', ['Shift', '← ↑ ↓ →']],
  ['Скасувати дію', ['Ctrl', 'Z']],
  ['Повторити дію', ['Ctrl', 'Shift', 'Z']],
  ['Інший спосіб повторити', ['Ctrl', 'Y']],
  ['Видалити обраний елемент або зв’язок', ['Delete']],
  ['Скасувати створення зв’язку або закрити бічну панель', ['Esc']],
];
const GuideSection = ({ id, number, title, children }) => (
  <section
    className="guide-section"
    id={id}
    aria-labelledby={`${id}-title`}
  >
    <div className="guide-section-title">
      <span>{number}</span>
      <h2 id={`${id}-title`}>{title}</h2>
    </div>
    {children}
  </section>
);

export const InstructionPage = () => {
  const { hash } = useLocation();
  return (
    <main
      className="guide-page"
      lang="uk"
      id="guide-top"
    >
      <div className="guide-container">
        <header className="guide-hero">
          <div>
            <span className="guide-eyebrow">
              <i /> ПОСІБНИК MODELYNX
            </span>
            <h1>
              Від першої ідеї.
              <br />
              <span>До зрозумілої схеми.</span>
            </h1>
            <p>
              Короткий шлях від порожнього полотна до діаграми,
              <br className="guide-wide-break" /> яку можна зберегти й розвивати далі.
            </p>
            <Link
              to="/editor"
              className="guide-primary"
            >
              Відкрити редактор <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <div
            className="guide-hero-art"
            aria-hidden="true"
          >
            <div>
              <span>ВАШ НАСТУПНИЙ ЗВ’ЯЗОК</span>
              <span>↗</span>
            </div>
            <DiagramPreview type="class" />
            <ol>
              <li>
                <b>01</b> Додайте
              </li>
              <li>
                <b>02</b> Поєднайте
              </li>
              <li>
                <b>03</b> Збережіть
              </li>
            </ol>
          </div>
        </header>
        <div className="guide-layout">
          <aside className="guide-sidebar">
            <nav aria-label="Зміст інструкції">
              <h2>НА ЦІЙ СТОРІНЦІ</h2>
              {sections.map(([id, title], index) => (
                <a
                  key={id}
                  href={`#${id}`}
                  aria-current={(hash || '#guide-start') === `#${id}` ? 'location' : undefined}
                >
                  <span>0{index + 1}</span>
                  {title}
                </a>
              ))}
            </nav>
            <p>
              Уже є збережена схема?
              <Link to="/diagrams">
                До моїх діаграм <span aria-hidden="true">↗</span>
              </Link>
            </p>
          </aside>
          <div className="guide-content">
            <GuideSection
              id="guide-start"
              number="01"
              title="Перші кроки"
            >
              <p className="guide-lead">
                Увійдіть в акаунт, а потім почніть нову діаграму або відкрийте наявну.
              </p>
              <ol className="guide-steps">
                <li>
                  <span
                    className="guide-step-number"
                    aria-hidden="true"
                  >
                    1
                  </span>
                  <div>
                    <h3>Увійдіть у свій простір</h3>
                    <p>
                      <Link to="/register">Зареєструйтеся</Link> або{' '}
                      <Link to="/login">увійдіть</Link>, щоб працювати з редактором і зберігати
                      власні діаграми.
                    </p>
                    <div className="guide-note">
                      <b>Акаунт і завершення роботи</b>
                      <p>
                        Пароль має містити щонайменше 8 символів. Регістр і крайні пробіли пошти не
                        впливають на вхід. Після п’яти невдалих спроб акаунт блокується на 15
                        хвилин; сесія діє до 24 годин.
                      </p>
                      <p>
                        Перед виходом збережіть роботу. «Вийти» завершує поточну сесію, інші входи
                        залишаються чинними. Якщо виникла помилка, повторіть вихід.
                      </p>
                    </div>
                  </div>
                </li>
                <li>
                  <span
                    className="guide-step-number"
                    aria-hidden="true"
                  >
                    2
                  </span>
                  <div>
                    <span className="guide-path-label">НОВА ДІАГРАМА</span>
                    <h3>Оберіть тип діаграми</h3>
                    <p>
                      Оберіть один із чотирьох типів нижче. У редакторі через «Файл → Нова діаграма»
                      можна почати з готового шаблону або порожнього полотна.
                    </p>
                    <div
                      className="guide-type-links"
                      aria-label="Почати з обраного типу"
                    >
                      {types.map(([type, label]) => (
                        <Link
                          key={type}
                          to={`/editor?type=${type}`}
                        >
                          {label} <span aria-hidden="true">↗</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </li>
                <li>
                  <span
                    className="guide-step-number"
                    aria-hidden="true"
                  >
                    3
                  </span>
                  <div>
                    <span className="guide-path-label">АБО – НАЯВНИЙ ФАЙЛ</span>
                    <h3>Відкрийте діаграму з JSON</h3>
                    <p>
                      Якщо діаграма вже є на пристрої, пропустіть вибір типу.{' '}
                      <Link to="/editor">Відкрийте редактор</Link>, оберіть «Файл → Відкрити JSON» і
                      вкажіть файл Modelynx. Тип, елементи та зв’язки завантажаться з нього.
                    </p>
                    <div className="guide-note">
                      <p>
                        Пункти 2 і 3 – альтернативні способи почати роботу. Також можна продовжити
                        серверну версію зі сторінки <Link to="/diagrams">«Мої діаграми»</Link>.
                        Перед заміною незбереженої роботи редактор попросить підтвердження.
                      </p>
                    </div>
                  </div>
                </li>
              </ol>
            </GuideSection>
            <GuideSection
              id="guide-elements"
              number="02"
              title="Елементи та властивості"
            >
              <GuideElements />
            </GuideSection>
            <GuideSection
              id="guide-connections"
              number="03"
              title="Зв’язки"
            >
              <GuideConnections />
            </GuideSection>
            <GuideSection
              id="guide-save"
              number="04"
              title="Збереження та чернетки"
            >
              <h3 className="guide-subheading">1. Серверне збереження та локальна чернетка</h3>
              <dl className="guide-property-list">
                <div>
                  <dt>Зберегти в акаунт</dt>
                  <dd>
                    Вкажіть назву й натисніть «Зберегти». Статус «Збережено на сервері» підтвердить
                    запис. Відкрити цю версію можна в «Мої діаграми».
                  </dd>
                </div>
                <div>
                  <dt>Відновити чернетку</dt>
                  <dd>
                    Зміни автоматично записуються в цьому браузері кожні 30 секунд і перед серверним
                    збереженням. Після повторного відкриття оберіть «Відновити чернетку» або
                    «Продовжити без чернетки».
                  </dd>
                </div>
              </dl>
              <div className="guide-note">
                <p>
                  Чернетка не оновлює серверну версію й недоступна в іншому браузері. Після
                  відновлення або подальших змін натисніть «Зберегти», щоб записати поточну діаграму
                  в акаунт.
                </p>
              </div>
              <dl className="guide-property-list">
                <div>
                  <dt>Сервер не відповідає</dt>
                  <dd>
                    Зміни залишаються в редакторі. Збережіть JSON як резервну копію або повторіть
                    збереження після відновлення з’єднання. Завислий запит завершується через 15
                    секунд.
                  </dd>
                </div>
                <div>
                  <dt>Конфлікт між вкладками</dt>
                  <dd>
                    Якщо інша вкладка вже зберегла новішу версію, редактор не перезапише її.
                    «Зберегти як окрему діаграму» збереже вашу роботу копією. «Відкрити серверну
                    версію» замінить поточні зміни після підтвердження.
                  </dd>
                </div>
              </dl>
              <div className="guide-note">
                <p>
                  Після таймауту нова діаграма могла вже записатися на сервері. Перед повторним
                  створенням перевірте «Мої діаграми». Повне офлайн-відкриття застосунку не
                  підтримується: чернетка відновлюється після повернення доступу до сервера.
                </p>
              </div>
              <h4 className="guide-minor-heading">Як читати статус збереження</h4>
              <div className="guide-statuses">
                {statuses.map(([name, description], index) => (
                  <div key={name}>
                    <span
                      className={`guide-status-label ${index === 0 ? 'guide-status-label--waiting' : ''}`}
                    >
                      <i />
                      {name}
                    </span>
                    <p>{description}</p>
                  </div>
                ))}
              </div>
              <h3 className="guide-subheading">2. Збереження роботи файлом</h3>
              <dl className="guide-property-list">
                <div>
                  <dt>JSON – щоб продовжити редагування</dt>
                  <dd>
                    Оберіть «Файл → Зберегти JSON». Файл містить елементи, координати й зв’язки;
                    відкрити його можна через «Файл → Відкрити JSON».
                  </dd>
                </div>
                <div>
                  <dt>SVG – для масштабування</dt>
                  <dd>
                    Оберіть «Файл → Експорт SVG», щоб отримати векторне зображення для звіту або
                    презентації.
                  </dd>
                </div>
                <div>
                  <dt>PNG – готове зображення</dt>
                  <dd>
                    Оберіть «Файл → Експорт PNG», щоб вставити діаграму в документ або поділитися
                    нею як картинкою.
                  </dd>
                </div>
              </dl>
              <div className="guide-note">
                <b>Деталі експорту</b>
                <p>
                  SVG і PNG містять усю діаграму на світлому фоні, без панелей, сітки та виділення.
                  Для подальшого редагування зберігайте JSON: імпорт зображень як редагованих схем
                  поки недоступний.
                </p>
                <p>
                  «Зберегти JSON як…» дозволяє вибрати розташування в браузерах із такою підтримкою.
                  Імпорт JSON створює новий документ і не перезаписує вихідну серверну діаграму.
                </p>
                <p>
                  PNG зазвичай має подвійну роздільність; великі схеми автоматично зменшуються до
                  8192 пікселів на бік і 16 мільйонів пікселів загалом.
                </p>
              </div>
            </GuideSection>
            <GuideSection
              id="guide-keys"
              number="05"
              title="Навігація й клавіші"
            >
              <p className="guide-lead">Основні команди для роботи з полотном.</p>
              <div
                className="guide-shortcuts"
                role="region"
                aria-label="Гарячі клавіші"
              >
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Дія</th>
                      <th scope="col">Клавіші</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shortcuts.map(([action, keys]) => (
                      <tr key={action}>
                        <th scope="row">{action}</th>
                        <td>
                          {keys.map((key, index) => (
                            <span key={key}>
                              {index > 0 && <i aria-hidden="true">+</i>}
                              <kbd>{key}</kbd>
                            </span>
                          ))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p>
                Кнопки «−» і «+» змінюють масштаб від 25% до 200%; натискання відсотка повертає
                100%. «Умістити» показує всю діаграму. Ctrl + коліщатко масштабує навколо курсора, а
                «Рука», середня кнопка миші та смуги прокрутки пересувають видиму область.
              </p>
              <div className="guide-note">
                <p>
                  У текстових полях комбінації редагують текст. На macOS замість Ctrl використовуйте
                  ⌘. Переміщення утримуваною стрілкою скасовується однією дією; у режимі «Рука»
                  вузли клавішами не пересуваються.
                </p>
                <p>
                  Історія містить до 100 скасувань у відкритому документі. Завантаження іншого
                  документа або перше серверне збереження нового починає нову історію.
                </p>
              </div>
            </GuideSection>
            <GuideSection
              id="guide-questions"
              number="06"
              title="Поширені запитання"
            >
              <div className="guide-faq">
                <details>
                  <summary>
                    Чи можна змінити тип готової діаграми?<span aria-hidden="true">+</span>
                  </summary>
                  <p>
                    Так. Якщо полотно непорожнє, редактор попросить підтвердження: зміна типу
                    очистить елементи й зв’язки. Цю дію можна скасувати, поки ви працюєте з цим
                    документом.
                  </p>
                </details>
                <details>
                  <summary>
                    Чому я не бачу чернетку в іншому браузері?<span aria-hidden="true">+</span>
                  </summary>
                  <p>
                    Чернетка є локальною копією. Для перенесення між браузерами збережіть діаграму в
                    акаунт або завантажте JSON і відкрийте цей файл в іншому браузері.
                  </p>
                </details>
                <details>
                  <summary>
                    Як знайти потрібну збережену схему?<span aria-hidden="true">+</span>
                  </summary>
                  <p>
                    На сторінці «Мої діаграми» введіть частину назви, оберіть тип або змініть
                    сортування. «Скинути фільтри» повертає всі результати, якщо поточний пошук не
                    має збігів.
                  </p>
                </details>
                <details>
                  <summary>
                    Як відновити те, що випадково видалено?<span aria-hidden="true">+</span>
                  </summary>
                  <p>
                    Натисніть «Скасувати» або Ctrl + Z поза текстовим полем. Видалений вузол
                    повернеться разом із його зв’язками. Після закриття чи завантаження документа
                    попередня історія дій не відновлюється.
                  </p>
                </details>
              </div>
              <div className="guide-roadmap">
                <span className="guide-eyebrow">ПОГЛЯД У МАЙБУТНЄ</span>
                <p>
                  Розпізнавання PNG за допомогою ШІ ще не реалізовано. Анімація на головній
                  демонструє ідею майбутньої можливості.
                </p>
              </div>
            </GuideSection>
          </div>
        </div>
        <footer className="guide-footer">
          <div>
            <span className="guide-eyebrow">ЧАС ПОЄДНАТИ ВАШІ ІДЕЇ</span>
            <h2>Спробуйте на власній схемі.</h2>
            <p>Перший елемент – уже початок системи.</p>
          </div>
          <Link
            to="/editor"
            className="guide-primary"
          >
            До робочого простору <span aria-hidden="true">↗</span>
          </Link>
        </footer>
        <div className="guide-bottom">
          <span>© {new Date().getFullYear()} Modelynx · Оксана Цаплюк</span>
          <a
            href="https://github.com/ksiushatsapliuk"
            target="_blank"
            rel="noopener noreferrer"
          >
            Зв’язатися з розробницею ↗
          </a>
          <a href="#guide-top">На початок ↑</a>
        </div>
      </div>
    </main>
  );
};

export const NotFoundPage = () => (
  <main
    className="guide-not-found"
    lang="uk"
  >
    <span className="guide-eyebrow">MODELYNX / СТОРІНКУ НЕ ЗНАЙДЕНО</span>
    <div
      className="guide-404"
      aria-hidden="true"
    >
      404<span>↗</span>
    </div>
    <h1>Цей зв’язок веде в нікуди.</h1>
    <p>
      Можливо, адреса змінилася або в ній є помилка.
      <br />
      Повернімося туди, де ваші ідеї набувають форми.
    </p>
    <div>
      <Link
        to="/"
        className="guide-primary"
      >
        На головну <span aria-hidden="true">↗</span>
      </Link>
      <Link
        to="/instruction"
        className="guide-secondary"
      >
        Відкрити інструкцію
      </Link>
    </div>
  </main>
);
