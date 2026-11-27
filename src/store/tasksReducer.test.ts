import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Task } from '../types';
import {
  initialTasksState,
  selectCounts,
  selectVisibleTasks,
  tasksReducer,
  type TasksState,
} from './tasksReducer';

const task = (id: number, title: string, completed = false, description = ''): Task => ({
  id,
  title,
  description,
  completed,
  createdAt: '2026-11-20T12:00:00Z',
});

const withItems = (items: Task[]): TasksState => ({ ...initialTasksState, items });

describe('tasksReducer', () => {
  it('загрузка: start -> success сортирует задачи по убыванию id', () => {
    let state = tasksReducer(initialTasksState, { type: 'load/start' });
    assert.equal(state.status, 'loading');
    state = tasksReducer(state, { type: 'load/success', items: [task(1, 'a'), task(3, 'c'), task(2, 'b')] });
    assert.equal(state.status, 'succeeded');
    assert.deepEqual(state.items.map((t) => t.id), [3, 2, 1]);
  });

  it('загрузка: failure сохраняет текст ошибки', () => {
    const state = tasksReducer(initialTasksState, { type: 'load/failure', error: 'Нет связи' });
    assert.equal(state.status, 'failed');
    assert.equal(state.error, 'Нет связи');
  });

  it('добавление, обновление и удаление задачи', () => {
    let state = withItems([task(1, 'a')]);
    state = tasksReducer(state, { type: 'task/added', task: task(2, 'b') });
    assert.deepEqual(state.items.map((t) => t.id), [2, 1]);
    state = tasksReducer(state, { type: 'task/updated', task: task(1, 'a2', true) });
    assert.equal(state.items.find((t) => t.id === 1)?.title, 'a2');
    assert.equal(state.items.find((t) => t.id === 1)?.completed, true);
    state = tasksReducer(state, { type: 'task/removed', id: 2 });
    assert.deepEqual(state.items.map((t) => t.id), [1]);
  });

  it('исходное состояние не мутируется', () => {
    const state = withItems([task(1, 'a')]);
    const snapshot = JSON.stringify(state);
    tasksReducer(state, { type: 'task/removed', id: 1 });
    assert.equal(JSON.stringify(state), snapshot);
  });
});

describe('selectVisibleTasks', () => {
  const items = [
    task(3, 'Купить молоко', false, 'в магазине'),
    task(2, 'Сдать отчёт', true),
    task(1, 'Записаться к врачу', false),
  ];

  it('фильтр «все» возвращает все задачи', () => {
    assert.equal(selectVisibleTasks(withItems(items)).length, 3);
  });

  it('фильтр «невыполненные» и «выполненные»', () => {
    assert.deepEqual(selectVisibleTasks({ ...withItems(items), filter: 'active' }).map((t) => t.id), [3, 1]);
    assert.deepEqual(selectVisibleTasks({ ...withItems(items), filter: 'completed' }).map((t) => t.id), [2]);
  });

  it('поиск без учёта регистра по заголовку и описанию', () => {
    assert.deepEqual(selectVisibleTasks({ ...withItems(items), search: 'МОЛОКО' }).map((t) => t.id), [3]);
    assert.deepEqual(selectVisibleTasks({ ...withItems(items), search: 'магазин' }).map((t) => t.id), [3]);
  });

  it('поиск и фильтр работают вместе', () => {
    const state: TasksState = { ...withItems(items), search: 'отчёт', filter: 'active' };
    assert.equal(selectVisibleTasks(state).length, 0);
  });

  it('счётчики для кнопок фильтра', () => {
    assert.deepEqual(selectCounts(items), { all: 3, completed: 1, active: 2 });
  });
});
