// Состояние списка задач: чистый reducer (удобно тестировать) и селекторы
import type { Task, TaskFilter } from '../types';

export type LoadStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface TasksState {
  items: Task[];
  status: LoadStatus;
  error: string | null;
  search: string;
  filter: TaskFilter;
}

export const initialTasksState: TasksState = {
  items: [],
  status: 'idle',
  error: null,
  search: '',
  filter: 'all',
};

export type TasksAction =
  | { type: 'load/start' }
  | { type: 'load/success'; items: Task[] }
  | { type: 'load/failure'; error: string }
  | { type: 'search/set'; search: string }
  | { type: 'filter/set'; filter: TaskFilter }
  | { type: 'task/added'; task: Task }
  | { type: 'task/updated'; task: Task }
  | { type: 'task/removed'; id: number };

const newestFirst = (a: Task, b: Task): number => b.id - a.id;

export function tasksReducer(state: TasksState, action: TasksAction): TasksState {
  switch (action.type) {
    case 'load/start':
      return { ...state, status: 'loading', error: null };
    case 'load/success':
      return { ...state, status: 'succeeded', error: null, items: [...action.items].sort(newestFirst) };
    case 'load/failure':
      return { ...state, status: 'failed', error: action.error };
    case 'search/set':
      return { ...state, search: action.search };
    case 'filter/set':
      return { ...state, filter: action.filter };
    case 'task/added':
      return { ...state, items: [action.task, ...state.items.filter((t) => t.id !== action.task.id)].sort(newestFirst) };
    case 'task/updated':
      return {
        ...state,
        items: state.items.some((t) => t.id === action.task.id)
          ? state.items.map((t) => (t.id === action.task.id ? action.task : t))
          : [...state.items, action.task].sort(newestFirst),
      };
    case 'task/removed':
      return { ...state, items: state.items.filter((t) => t.id !== action.id) };
    default:
      return state;
  }
}

/** Задачи, подходящие под поисковую строку и выбранный фильтр */
export function selectVisibleTasks(state: TasksState): Task[] {
  const query = state.search.trim().toLowerCase();
  return state.items.filter((task) => {
    if (state.filter === 'active' && task.completed) return false;
    if (state.filter === 'completed' && !task.completed) return false;
    if (!query) return true;
    return `${task.title} ${task.description}`.toLowerCase().includes(query);
  });
}

export function selectCounts(items: Task[]): Record<TaskFilter, number> {
  const completed = items.filter((t) => t.completed).length;
  return { all: items.length, completed, active: items.length - completed };
}
