import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Loader from '../components/Loader';
import TaskFilters from '../components/TaskFilters';
import TaskItem from '../components/TaskItem';
import { useTasks } from '../store/TasksContext';
import { useToast } from '../store/ToastContext';
import type { Task } from '../types';

// Список задач: поиск, фильтрация, быстрая отметка выполнения
export default function TasksPage() {
  const { state, visibleTasks, counts, loadTasks, setSearch, setFilter, updateTask } = useTasks();
  const { notify } = useToast();
  const [busyId, setBusyId] = useState<number | null>(null);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  async function handleToggle(task: Task) {
    setBusyId(task.id);
    try {
      await updateTask(task.id, { completed: !task.completed });
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Не удалось обновить задачу', 'error');
    } finally {
      setBusyId(null);
    }
  }

  const noItems = state.items.length === 0;

  return (
    <div className="card">
      <div className="page-head">
        <h1>Мои задачи</h1>
        <Link to="/tasks/new" className="btn">
          + Новая задача
        </Link>
      </div>

      <TaskFilters
        search={state.search}
        filter={state.filter}
        counts={counts}
        onSearch={setSearch}
        onFilter={setFilter}
      />

      {state.status === 'loading' && noItems && <Loader label="Загружаем задачи…" />}

      {state.status === 'failed' && noItems && (
        <div className="alert alert-error" role="alert">
          <p>{state.error}</p>
          <button type="button" className="btn btn-small" onClick={() => void loadTasks()}>
            Повторить
          </button>
        </div>
      )}

      {(state.status === 'succeeded' || !noItems) && (
        <>
          {visibleTasks.length === 0 ? (
            <p className="empty">
              {noItems ? 'Задач пока нет. Создайте первую!' : 'По вашему запросу ничего не найдено.'}
            </p>
          ) : (
            <ul className="task-list">
              {visibleTasks.map((task) => (
                <TaskItem key={task.id} task={task} busy={busyId === task.id} onToggle={handleToggle} />
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
