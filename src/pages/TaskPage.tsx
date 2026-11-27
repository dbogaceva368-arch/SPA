import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ApiError } from '../api/http';
import { tasksApi } from '../api/tasksApi';
import ConfirmModal from '../components/ConfirmModal';
import Loader from '../components/Loader';
import TaskForm, { type TaskFormValues } from '../components/TaskForm';
import { useTasks } from '../store/TasksContext';
import { useToast } from '../store/ToastContext';
import type { Task } from '../types';
import { formatDate } from '../utils/format';

type LoadState = 'loading' | 'ready' | 'notfound' | 'error';

interface TaskPageProps {
  mode: 'create' | 'edit';
}

// /tasks/new - создание задачи, /tasks/:id - просмотр, редактирование и удаление
export default function TaskPage({ mode }: TaskPageProps) {
  const { id } = useParams();
  const taskId = Number(id);
  const navigate = useNavigate();
  const { notify } = useToast();
  const { createTask, updateTask, removeTask } = useTasks();

  const [task, setTask] = useState<Task | null>(null);
  const [loadState, setLoadState] = useState<LoadState>(mode === 'edit' ? 'loading' : 'ready');
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadTask = useCallback(async () => {
    if (mode !== 'edit') return;
    if (!Number.isInteger(taskId) || taskId < 1) {
      setLoadState('notfound');
      return;
    }
    setLoadState('loading');
    try {
      setTask(await tasksApi.get(taskId));
      setLoadState('ready');
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        setLoadState('notfound');
      } else {
        setLoadError(error instanceof Error ? error.message : 'Не удалось загрузить задачу');
        setLoadState('error');
      }
    }
  }, [mode, taskId]);

  useEffect(() => {
    void loadTask();
  }, [loadTask]);

  async function handleSubmit(values: TaskFormValues) {
    setSubmitting(true);
    try {
      const data = { title: values.title.trim(), description: values.description.trim() };
      if (mode === 'create') {
        await createTask(data);
        notify('Задача создана', 'success');
        navigate('/tasks');
      } else {
        setTask(await updateTask(taskId, { ...data, completed: values.completed }));
        notify('Изменения сохранены', 'success');
      }
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Не удалось сохранить задачу', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await removeTask(taskId);
      notify('Задача удалена', 'success');
      navigate('/tasks');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Не удалось удалить задачу', 'error');
      setDeleting(false);
      setConfirmOpen(false);
    }
  }

  if (loadState === 'loading') return <Loader label="Загружаем задачу…" />;

  if (loadState === 'notfound') {
    return (
      <div className="card card-narrow">
        <h1>Задача не найдена</h1>
        <p className="muted">Возможно, она была удалена.</p>
        <Link to="/tasks" className="btn">
          К списку задач
        </Link>
      </div>
    );
  }

  if (loadState === 'error') {
    return (
      <div className="card card-narrow">
        <div className="alert alert-error" role="alert">
          {loadError}
        </div>
        <button type="button" className="btn" onClick={() => void loadTask()}>
          Повторить
        </button>
      </div>
    );
  }

  return (
    <div className="card card-narrow">
      <Link to="/tasks" className="back-link">
        ← К списку задач
      </Link>
      <h1>{mode === 'create' ? 'Новая задача' : `Задача №${task?.id}`}</h1>
      {mode === 'edit' && task && (
        <p className="muted">
          Создана: {formatDate(task.createdAt)} ·{' '}
          <span className={task.completed ? 'status-done' : ''}>
            {task.completed ? '✓ Выполнена' : 'Не выполнена'}
          </span>
        </p>
      )}

      <TaskForm
        key={task?.id ?? 'new'}
        initial={task ?? undefined}
        showCompleted={mode === 'edit'}
        submitLabel={mode === 'create' ? 'Создать задачу' : 'Сохранить'}
        submitting={submitting}
        onSubmit={handleSubmit}
      >
        {mode === 'edit' && (
          <button type="button" className="btn btn-danger" onClick={() => setConfirmOpen(true)}>
            Удалить
          </button>
        )}
      </TaskForm>

      <ConfirmModal
        open={confirmOpen}
        title="Удалить задачу?"
        message={`Задача «${task?.title ?? ''}» будет удалена без возможности восстановления.`}
        confirmLabel="Удалить"
        busy={deleting}
        onConfirm={() => void handleDelete()}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
