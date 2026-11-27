import { useState, type FormEvent, type ReactNode } from 'react';
import { validateTask, DESCRIPTION_MAX, TITLE_MAX } from '../utils/validation';

export interface TaskFormValues {
  title: string;
  description: string;
  completed: boolean;
}

interface TaskFormProps {
  initial?: Partial<TaskFormValues>;
  /** Чекбокс «Выполнена» показывается только при редактировании */
  showCompleted?: boolean;
  submitLabel: string;
  submitting: boolean;
  onSubmit: (values: TaskFormValues) => void;
  /** Дополнительные кнопки (например, «Удалить») */
  children?: ReactNode;
}

// Форма создания и редактирования задачи с валидацией
export default function TaskForm({
  initial,
  showCompleted = false,
  submitLabel,
  submitting,
  onSubmit,
  children,
}: TaskFormProps) {
  const [values, setValues] = useState<TaskFormValues>({
    title: initial?.title ?? '',
    description: initial?.description ?? '',
    completed: initial?.completed ?? false,
  });
  const [errors, setErrors] = useState<{ title?: string; description?: string }>({});

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const found = validateTask(values);
    setErrors(found);
    if (Object.keys(found).length === 0) onSubmit(values);
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className={`field${errors.title ? ' field-error' : ''}`}>
        <label htmlFor="title">Заголовок *</label>
        <input
          id="title"
          value={values.title}
          maxLength={TITLE_MAX + 20}
          onChange={(e) => setValues({ ...values, title: e.target.value })}
          aria-invalid={Boolean(errors.title)}
        />
        {errors.title && <span className="error-text">{errors.title}</span>}
      </div>

      <div className={`field${errors.description ? ' field-error' : ''}`}>
        <label htmlFor="description">Описание</label>
        <textarea
          id="description"
          rows={5}
          value={values.description}
          onChange={(e) => setValues({ ...values, description: e.target.value })}
          aria-invalid={Boolean(errors.description)}
        />
        <span className="hint">
          {values.description.length} / {DESCRIPTION_MAX}
        </span>
        {errors.description && <span className="error-text">{errors.description}</span>}
      </div>

      {showCompleted && (
        <label className="check">
          <input
            type="checkbox"
            checked={values.completed}
            onChange={(e) => setValues({ ...values, completed: e.target.checked })}
          />
          Выполнена
        </label>
      )}

      <div className="form-actions">
        <button type="submit" className="btn" disabled={submitting}>
          {submitting ? 'Сохранение…' : submitLabel}
        </button>
        {children}
      </div>
    </form>
  );
}
