# Modelynx

Вебзастосунок для створення UML-діаграм класів, варіантів використання, послідовностей і діяльностей.

## Структура

| Папка                                  | Призначення                                           |
| -------------------------------------- | ----------------------------------------------------- |
| client/src/components                  | Компоненти редактора, головної сторінки й авторизації |
| client/src/pages                       | Сторінки застосунку                                   |
| client/src/context, hooks              | Стан редактора, сесія, локальні чернетки              |
| client/src/utils, api                  | Геометрія, файли, історія, запити до сервера          |
| client/public/brand                    | Логотипи, два робочі шрифти та їхні ліцензії          |
| client/public/examples                 | Чотири JSON-приклади для імпорту                      |
| server/controllers, routes, middleware | API та перевірка авторизації                          |
| server/prisma                          | Схема бази й історія міграцій                         |
| shared                                 | Спільні UML-правила клієнта й сервера                 |
| documentation                          | Архітектура, правила UML та сценарій демонстрації     |
| documentation/coursework               | Документи курсової роботи та графічні матеріали       |

## Локальний запуск

Потрібні Node.js/npm і PostgreSQL 16. Стек: React 18, React Router 7, Vite, Express, Prisma 5.22.0.

У терміналі з папки server:

```powershell
npm ci
npx prisma generate
npm run dev
```

У другому терміналі з папки client:

```powershell
npm ci
npm run dev -- --host 127.0.0.1
```

Локальний server/.env уже налаштований. На новому комп’ютері створіть його за server/.env.example, задайте власний пароль PostgreSQL і довгий JWT_SECRET. Для нової порожньої БД застосуйте наявні міграції через npx prisma migrate deploy з папки server. Не скидайте робочу БД.

Відкривати http://localhost:5173. API: http://localhost:5000/api/health. 