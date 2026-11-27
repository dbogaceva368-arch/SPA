import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';
import { TasksProvider } from '../store/TasksContext';
import Loader from './Loader';

// Защита маршрутов: неавторизованного пользователя перенаправляем на /login.
// TasksProvider находится внутри, поэтому данные задач сбрасываются при выходе.
export default function ProtectedRoute() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'checking') return <Loader label="Проверка авторизации…" />;
  if (status === 'anonymous') return <Navigate to="/login" replace state={{ from: location }} />;

  return (
    <TasksProvider>
      <Outlet />
    </TasksProvider>
  );
}
