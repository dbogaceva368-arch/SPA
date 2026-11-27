import type { NewTask, Task, TaskUpdate } from '../types';
import { request } from './http';

// Слой API для задач: GET /tasks, GET /tasks/:id, POST /tasks, PATCH /tasks/:id, DELETE /tasks/:id
export const tasksApi = {
  list: () => request<Task[]>('/tasks'),
  get: (id: number) => request<Task>(`/tasks/${id}`),
  create: (data: NewTask) => request<Task>('/tasks', { method: 'POST', body: data }),
  update: (id: number, patch: TaskUpdate) =>
    request<Task>(`/tasks/${id}`, { method: 'PATCH', body: patch }),
  remove: (id: number) => request<Record<string, never>>(`/tasks/${id}`, { method: 'DELETE' }),
};
