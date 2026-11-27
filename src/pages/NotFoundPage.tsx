import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="card card-narrow">
      <h1>Страница не найдена</h1>
      <p className="muted">Такого адреса не существует.</p>
      <Link to="/tasks" className="btn">
        На главную
      </Link>
    </div>
  );
}
