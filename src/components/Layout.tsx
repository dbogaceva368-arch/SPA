import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';

// Общий каркас: шапка с навигацией и область страницы
export default function Layout() {
  const { user, status, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <>
      <header className="navbar">
        <div className="navbar-inner">
          <Link to="/tasks" className="brand">
            ✓ Task Manager
          </Link>
          <nav className="nav-links">
            {status === 'authenticated' && <NavLink to="/tasks">Задачи</NavLink>}
            <NavLink to="/about">О приложении</NavLink>
          </nav>
          {status === 'authenticated' && user && (
            <div className="nav-user">
              <span className="user-name">{user.name}</span>
              <button type="button" className="btn btn-small btn-light" onClick={handleLogout}>
                Выйти
              </button>
            </div>
          )}
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  );
}
