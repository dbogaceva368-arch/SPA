import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { setUnauthorizedHandler, tokenStorage } from '../api/http';
import { authApi } from '../api/authApi';
import type { User } from '../types';
import { useToast } from './ToastContext';

type AuthStatus = 'checking' | 'authenticated' | 'anonymous';

interface AuthContextValue {
  user: User | null;
  status: AuthStatus;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // При загрузке SPA проверяем сохранённый токен: пока идёт проверка, статус «checking»
  const [status, setStatus] = useState<AuthStatus>(tokenStorage.get() ? 'checking' : 'anonymous');
  const { notify } = useToast();

  const logout = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
    setStatus('anonymous');
  }, []);

  useEffect(() => {
    // Если сервер ответил 401 на запрос с токеном - сессия истекла, возвращаем на /login
    setUnauthorizedHandler(() => {
      logout();
      notify('Сессия истекла. Войдите снова.', 'error');
    });
    return () => setUnauthorizedHandler(null);
  }, [logout, notify]);

  useEffect(() => {
    if (!tokenStorage.get()) return;
    authApi
      .me()
      .then((me) => {
        setUser(me);
        setStatus('authenticated');
      })
      .catch(() => logout());
  }, [logout]);

  const login = useCallback(async (email: string, password: string) => {
    const { token, user: me } = await authApi.login(email, password);
    tokenStorage.set(token);
    setUser(me);
    setStatus('authenticated');
  }, []);

  const value = useMemo(() => ({ user, status, login, logout }), [user, status, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth должен использоваться внутри AuthProvider');
  return context;
}
