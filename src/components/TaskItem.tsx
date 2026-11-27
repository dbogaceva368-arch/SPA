import { Link } from 'react-router-dom';
import type { Task } from '../types';
import { formatDate } from '../utils/format';

interface TaskItemProps {
  task: Task;
  busy: boolean;
  onToggle: (task: Task) => void;
}

// Элемент списка: чекбокс, заголовок-ссылка, описание; выполненные зачёркнуты и помечены галочкой
export default function TaskItem({ task, busy, onToggle }: TaskItemProps) {
  return (
    <li className={`task${task.completed ? ' task-done' : ''}`}>
      <input
        type="checkbox"
        className="task-check"
        checked={task.completed}
        disabled={busy}
        onChange={() => onToggle(task)}
        aria-label={`Отметить «${task.title}» как ${task.completed ? 'невыполненную' : 'выполненную'}`}
      />
      <div className="task-body">
        <Link to={`/tasks/${task.id}`} className="task-title">
          {task.title}
        </Link>
        {task.description && <p className="task-description">{task.description}</p>}
        <span className="task-date">{formatDate(task.createdAt)}</span>
      </div>
      {task.completed && <span className="badge-done">✓ Выполнено</span>}
    </li>
  );
}
