# Task Manager SPA

Небольшое одностраничное приложение (SPA) для управления задачами: вход, список задач с поиском и
фильтрацией, создание, редактирование и удаление (с подтверждением). Работает с mock REST API.

**Стек:** React 18, TypeScript, React Router 6, Context API (`useReducer`), Vite, ESLint, Prettier.

## Запуск (нужен Node.js 18+)

```bash
npm install
npm run api     # окно 1: mock API на http://localhost:3001
npm run dev     # окно 2: приложение на http://localhost:5173
```

Демо-вход: `demo@example.com` / `demo12345` (второй пользователь: `test@example.com` / `test12345`).
Токены хранятся в памяти mock-сервера: после его перезапуска нужно войти заново.

## Скрипты

| Команда                | Назначение                                  |
| ---------------------- | ------------------------------------------- |
| `npm run dev`          | dev-сервер Vite (прокси `/api` -> mock API) |
| `npm run api`          | mock REST API (`MOCK_DELAY` - задержка, мс) |
| `npm run build`        | проверка типов (`tsc`) и сборка в `dist/`   |
| `npm run lint`         | ESLint                                      |
| `npm run format`       | Prettier                                    |
| `npm test`             | модульные и интеграционные тесты            |

## Маршруты SPA

| Путь         | Доступ     | Описание                                   |
| ------------ | ---------- | ------------------------------------------ |
| `/login`     | все        | вход; после входа - переход на `/tasks`    |
| `/tasks`     | после входа | список, поиск, фильтр, отметка выполнения |
| `/tasks/new` | после входа | создание задачи                            |
| `/tasks/:id` | после входа | просмотр, редактирование, удаление         |
| `/about`     | все        | о приложении                               |

Неавторизованный пользователь перенаправляется на `/login`. При загрузке приложение проверяет
токен из `localStorage` запросом `GET /auth/me`; при ответе 401 сессия сбрасывается.

## API (mock-сервер `server/mock-server.js`)

`POST /auth/login`, `GET /auth/me`, `GET /tasks` (`?q=`, `?completed=`), `GET /tasks/:id`,
`POST /tasks`, `PATCH /tasks/:id`, `DELETE /tasks/:id`. Данные хранятся в `server/db.json`.
Примеры тел запросов - в `server/examples/`.

## Структура

```
server/            mock API и db.json
src/api/           слой API (http.ts, authApi.ts, tasksApi.ts)
src/store/         Context API: AuthContext, TasksContext + reducer, ToastContext
src/components/    Layout, ProtectedRoute, TaskItem, TaskForm, TaskFilters, ConfirmModal, Loader
src/pages/         LoginPage, TasksPage, TaskPage, AboutPage, NotFoundPage
src/utils/         валидация и форматирование
```

## Деплой на Vercel / Netlify

Frontend собирается командой `npm run build` (папка `dist`). Для работы нужен доступный по сети API:
задайте переменную окружения `VITE_API_URL` (адрес API) и включите перенаправление всех путей на
`index.html` (SPA fallback).

## Git

```bash
git remote add origin https://github.com/<ваш-логин>/task-manager-spa.git
git push -u origin main
```
