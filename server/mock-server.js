// Mock REST API для SPA «Task Manager» (Node.js без внешних зависимостей).
// Эндпоинты: POST /auth/login, GET /auth/me, GET/POST /tasks, GET/PATCH/DELETE /tasks/:id.
// Данные хранятся в db.json; токены - в памяти сервера (после перезапуска нужно войти снова).
import { randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const TITLE_MAX = 100;
const DESCRIPTION_MAX = 500;

export function createMockServer({ dbFile, delay = 300 } = {}) {
  const file = dbFile ?? fileURLToPath(new URL('./db.json', import.meta.url));
  const db = JSON.parse(readFileSync(file, 'utf8'));
  const sessions = new Map(); // token -> userId

  const save = () => writeFileSync(file, JSON.stringify(db, null, 2));
  const publicUser = ({ id, email, name }) => ({ id, email, name });
  const publicTask = ({ userId: _userId, ...task }) => task;
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function send(res, status, body) {
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    });
    res.end(JSON.stringify(body));
  }

  function readBody(req) {
    return new Promise((resolve, reject) => {
      let raw = '';
      req.on('data', (chunk) => (raw += chunk));
      req.on('end', () => {
        if (!raw) return resolve({});
        try {
          const parsed = JSON.parse(raw);
          resolve(parsed && typeof parsed === 'object' ? parsed : {});
        } catch {
          reject(new Error('Некорректный JSON'));
        }
      });
    });
  }

  function currentUser(req) {
    const [scheme, token] = (req.headers.authorization ?? '').split(' ');
    const userId = scheme === 'Bearer' ? sessions.get(token) : undefined;
    return db.users.find((u) => u.id === userId) ?? null;
  }

  // Проверка полей задачи; partial = true для PATCH
  function validateTask(data, partial) {
    if ('title' in data || !partial) {
      if (typeof data.title !== 'string' || !data.title.trim()) return 'Заголовок обязателен';
      if (data.title.trim().length > TITLE_MAX) return `Заголовок не длиннее ${TITLE_MAX} символов`;
    }
    if ('description' in data && data.description != null) {
      if (typeof data.description !== 'string') return 'Описание должно быть строкой';
      if (data.description.length > DESCRIPTION_MAX) return `Описание не длиннее ${DESCRIPTION_MAX} символов`;
    }
    if ('completed' in data && typeof data.completed !== 'boolean') return 'Поле completed должно быть true или false';
    return null;
  }

  async function handle(req, res) {
    const url = new URL(req.url, 'http://localhost');
    const path = url.pathname.replace(/^\/api(?=\/)/, '').replace(/\/+$/, '') || '/';
    if (req.method === 'OPTIONS') return send(res, 204, {});
    if (delay > 0) await wait(delay); // имитация сетевой задержки

    // ---- аутентификация ----
    if (path === '/auth/login' && req.method === 'POST') {
      const { email, password } = await readBody(req);
      const user = db.users.find((u) => u.email === email && u.password === password);
      if (!user) return send(res, 401, { message: 'Неверный email или пароль' });
      const token = `mock.${randomBytes(16).toString('hex')}`;
      sessions.set(token, user.id);
      return send(res, 200, { token, user: publicUser(user) });
    }

    const user = currentUser(req);
    if (!user) return send(res, 401, { message: 'Требуется авторизация' });
    if (path === '/auth/me' && req.method === 'GET') return send(res, 200, publicUser(user));

    // ---- задачи ----
    const match = path.match(/^\/tasks(?:\/(\d+))?$/);
    if (!match) return send(res, 404, { message: 'Маршрут не найден' });
    const id = match[1] ? Number(match[1]) : null;
    const own = (t) => t.userId === user.id;

    if (id === null) {
      if (req.method === 'GET') {
        let list = db.tasks.filter(own);
        const q = url.searchParams.get('q')?.trim().toLowerCase();
        const completed = url.searchParams.get('completed');
        if (q) list = list.filter((t) => `${t.title} ${t.description}`.toLowerCase().includes(q));
        if (completed === 'true' || completed === 'false') list = list.filter((t) => t.completed === (completed === 'true'));
        return send(res, 200, list.map(publicTask).sort((a, b) => b.id - a.id));
      }
      if (req.method === 'POST') {
        const data = await readBody(req);
        const error = validateTask(data, false);
        if (error) return send(res, 400, { message: error });
        const task = {
          id: db.tasks.reduce((max, t) => Math.max(max, t.id), 0) + 1,
          userId: user.id,
          title: data.title.trim(),
          description: (data.description ?? '').trim(),
          completed: false,
          createdAt: new Date().toISOString(),
        };
        db.tasks.push(task);
        save();
        return send(res, 201, publicTask(task));
      }
      return send(res, 405, { message: 'Метод не поддерживается' });
    }

    const task = db.tasks.find((t) => t.id === id && own(t));
    if (!task) return send(res, 404, { message: 'Задача не найдена' });
    if (req.method === 'GET') return send(res, 200, publicTask(task));
    if (req.method === 'PATCH') {
      const data = await readBody(req);
      const error = validateTask(data, true);
      if (error) return send(res, 400, { message: error });
      if ('title' in data) task.title = data.title.trim();
      if ('description' in data) task.description = (data.description ?? '').trim();
      if ('completed' in data) task.completed = data.completed;
      save();
      return send(res, 200, publicTask(task));
    }
    if (req.method === 'DELETE') {
      db.tasks.splice(db.tasks.indexOf(task), 1);
      save();
      return send(res, 200, {});
    }
    return send(res, 405, { message: 'Метод не поддерживается' });
  }

  return http.createServer((req, res) => {
    handle(req, res).catch((error) => send(res, 400, { message: error.message }));
  });
}

// Запуск: node server/mock-server.js  (порт 3001, задержка MOCK_DELAY мс)
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 3001);
  createMockServer({ delay: Number(process.env.MOCK_DELAY ?? 300) }).listen(port, () => {
    console.log(`Mock API: http://localhost:${port}  (демо-вход: demo@example.com / demo12345)`);
  });
}
