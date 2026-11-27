// Типы данных приложения

export interface Task {
  id: number;
  title: string;
  description: string;
  completed: boolean;
  createdAt: string;
}

export interface User {
  id: number;
  email: string;
  name: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export type NewTask = Pick<Task, 'title' | 'description'>;
export type TaskUpdate = Partial<Pick<Task, 'title' | 'description' | 'completed'>>;

/** Фильтр списка задач: все / невыполненные / выполненные */
export type TaskFilter = 'all' | 'active' | 'completed';
