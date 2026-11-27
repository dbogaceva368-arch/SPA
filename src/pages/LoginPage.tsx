import { useState, type FormEvent } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';
import { useToast } from '../store/ToastContext';
import { validateLogin } from '../utils/validation';

export default function LoginPage() {
  const { status, login } = useAuth();
  const { notify } = useToast();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // После входа возвращаем на страницу, куда пользователь хотел попасть, иначе на /tasks
  const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname ?? '/tasks';
  if (status === 'authenticated') return <Navigate to={from} replace />;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError('');
    const found = validateLogin({ email, password });
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      notify('Вы вошли в систему', 'success');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Не удалось войти';
      setFormError(message);
      notify(message, 'error');
      setSubmitting(false);
    }
  }

  return (
    <div className="card card-narrow">
      <h1>Вход</h1>
      {formError && (
        <div className="alert alert-error" role="alert">
          {formError}
        </div>
      )}
      <form onSubmit={handleSubmit} noValidate>
        <div className={`field${errors.email ? ' field-error' : ''}`}>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {errors.email && <span className="error-text">{errors.email}</span>}
        </div>
        <div className={`field${errors.password ? ' field-error' : ''}`}>
          <label htmlFor="password">Пароль</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {errors.password && <span className="error-text">{errors.password}</span>}
        </div>
        <button type="submit" className="btn btn-block" disabled={submitting}>
          {submitting ? 'Вход…' : 'Войти'}
        </button>
      </form>
      <p className="hint demo-hint">
        Демо-доступ: <strong>demo@example.com</strong> / <strong>demo12345</strong>{' '}
        <button
          type="button"
          className="link-button"
          onClick={() => {
            setEmail('demo@example.com');
            setPassword('demo12345');
          }}
        >
          подставить
        </button>
      </p>
    </div>
  );
}
