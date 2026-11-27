import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react';
import { tasksApi } from '../api/tasksApi';
import type { NewTask, Task, TaskFilter, TaskUpdate } from '../types';
import {
  initialTasksState,
  selectCounts,
  selectVisibleTasks,
  tasksReducer,
  type TasksState,
} from './tasksReducer';

interface TasksContextValue {
  state: TasksState;
  visibleTasks: Task[];
  counts: Record<TaskFilter, number>;
  /** Загрузка списка; ошибка сохраняется в state.error, а не выбрасывается */
  loadTasks: () => Promise<void>;
  /** Методы ниже выбрасывают ApiError - сообщение показывает вызывающий компонент */
  createTask: (data: NewTask) => Promise<Task>;
  updateTask: (id: number, patch: TaskUpdate) => Promise<Task>;
  removeTask: (id: number) => Promise<void>;
  setSearch: (search: string) => void;
  setFilter: (filter: TaskFilter) => void;
}

const TasksContext = createContext<TasksContextValue | null>(null);

export function TasksProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(tasksReducer, initialTasksState);

  const loadTasks = useCallback(async () => {
    dispatch({ type: 'load/start' });
    try {
      dispatch({ type: 'load/success', items: await tasksApi.list() });
    } catch (error) {
      dispatch({
        type: 'load/failure',
        error: error instanceof Error ? error.message : 'Не удалось загрузить задачи',
      });
    }
  }, []);

  const createTask = useCallback(async (data: NewTask) => {
    const task = await tasksApi.create(data);
    dispatch({ type: 'task/added', task });
    return task;
  }, []);

  const updateTask = useCallback(async (id: number, patch: TaskUpdate) => {
    const task = await tasksApi.update(id, patch);
    dispatch({ type: 'task/updated', task });
    return task;
  }, []);

  const removeTask = useCallback(async (id: number) => {
    await tasksApi.remove(id);
    dispatch({ type: 'task/removed', id });
  }, []);

  const setSearch = useCallback((search: string) => dispatch({ type: 'search/set', search }), []);
  const setFilter = useCallback((filter: TaskFilter) => dispatch({ type: 'filter/set', filter }), []);

  const value = useMemo<TasksContextValue>(
    () => ({
      state,
      visibleTasks: selectVisibleTasks(state),
      counts: selectCounts(state.items),
      loadTasks,
      createTask,
      updateTask,
      removeTask,
      setSearch,
      setFilter,
    }),
    [state, loadTasks, createTask, updateTask, removeTask, setSearch, setFilter],
  );

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
}

export function useTasks(): TasksContextValue {
  const context = useContext(TasksContext);
  if (!context) throw new Error('useTasks должен использоваться внутри TasksProvider');
  return context;
}
