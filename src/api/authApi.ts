import type { LoginResponse, User } from '../types';
import { request } from './http';

export const authApi = {
  /** POST /auth/login -> { token, user } */
  login: (email: string, password: string) =>
    request<LoginResponse>('/auth/login', { method: 'POST', body: { email, password }, auth: false }),

  /** GET /auth/me - проверка токена при загрузке приложения */
  me: () => request<User>('/auth/me'),
};
