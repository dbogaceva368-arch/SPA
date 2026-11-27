// Интеграционные тесты слоя API против mock-сервера (запускается на свободном порту)
import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync } from 'node:fs';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { authApi } from './authApi';
import { ApiError, configureApi, setUnauthorizedHandler, tokenStorage } from './http';
import { tasksApi } from './tasksApi';

const memory = new Map<string, string>();
(globalThis as unknown as { localStorage: Storage }).localStorage = {
  getItem: (k: string) => memory.get(k) ?? null,
  setItem: (k: string, v: string) => void memory.set(k, v),
  removeItem: (k: string) => void memory.delete(k),
} as Storage;

let server: Server;

before(async () => {
  const modulePath = '../../server/mock-server.js';
  const { createMockServer } = (await import(modulePath)) as {
    createMockServer: (options: { dbFile: string; delay: number }) => Server;
  };
  const dbFile = join(mkdtempSync(join(tmpdir(), 'tasks-')), 'db.json');
  copyFileSync(new URL('../../server/db.json', import.meta.url), dbFile);
  server = createMockServer({ dbFile, delay: 0 });
  await new Promise<void>((resolve) => server.listen(0, resolve));
  configureApi({ baseUrl: `http://localhost:${(server.address() as AddressInfo).port}` });
});

after(() => server.close());

describe('API', () => {
  it('без токена задачи недоступны (401)', async () => {
    await assert.rejects(tasksApi.list(), (e: ApiError) => e.status === 401);
  });

  it('неверный пароль -> 401 с сообщением', async () => {
    await assert.rejects(authApi.login('demo@example.com', 'wrong'), (e: ApiError) => e.status === 401 && e.message.includes('Неверный'));
  });

  it('вход возвращает { token, user }, а /auth/me проверяет токен', async () => {
    const { token, user } = await authApi.login('demo@example.com', 'demo12345');
    assert.ok(token.length > 10);
    assert.equal(user.email, 'demo@example.com');
    tokenStorage.set(token);
    assert.equal((await authApi.me()).id, user.id);
  });

  it('GET /tasks возвращает только задачи пользователя', async () => {
    const list = await tasksApi.list();
    assert.equal(list.length, 5);
    assert.ok(list.every((t) => !('userId' in t)));
  });

  it('CRUD: создание, чтение, изменение, удаление', async () => {
    const created = await tasksApi.create({ title: '  Новая задача ', description: 'Описание' });
    assert.equal(created.title, 'Новая задача');
    assert.equal(created.completed, false);
    assert.equal((await tasksApi.get(created.id)).description, 'Описание');

    const updated = await tasksApi.update(created.id, { completed: true, title: 'Изменено' });
    assert.equal(updated.completed, true);
    assert.equal(updated.title, 'Изменено');

    await tasksApi.remove(created.id);
    await assert.rejects(tasksApi.get(created.id), (e: ApiError) => e.status === 404);
  });

  it('валидация на сервере: пустой заголовок -> 400', async () => {
    await assert.rejects(tasksApi.create({ title: '  ', description: '' }), (e: ApiError) => e.status === 400);
    await assert.rejects(tasksApi.update(1, { title: '' }), (e: ApiError) => e.status === 400);
  });

  it('чужая задача недоступна (404)', async () => {
    await assert.rejects(tasksApi.get(6), (e: ApiError) => e.status === 404);
  });

  it('при 401 с токеном вызывается обработчик истёкшей сессии', async () => {
    let called = 0;
    setUnauthorizedHandler(() => called++);
    tokenStorage.set('broken-token');
    await assert.rejects(tasksApi.list(), (e: ApiError) => e.status === 401);
    assert.equal(called, 1);
    setUnauthorizedHandler(null);
  });

  it('недоступный сервер -> ApiError со статусом 0', async () => {
    configureApi({ baseUrl: 'http://localhost:1' });
    await assert.rejects(tasksApi.list(), (e: ApiError) => e.status === 0);
  });
});
