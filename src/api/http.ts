// Базовый HTTP-клиент: подставляет токен, разбирает JSON и превращает ошибки в ApiError

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const TOKEN_KEY = 'task_manager_token';

/** Хранение JWT-токена в localStorage */
export const tokenStorage = {
  get: (): string | null => localStorage.getItem(TOKEN_KEY),
  set: (token: string): void => localStorage.setItem(TOKEN_KEY, token),
  clear: (): void => localStorage.removeItem(TOKEN_KEY),
};

let baseUrl: string = import.meta.env?.VITE_API_URL ?? '/api';
let unauthorizedHandler: (() => void) | null = null;

export function configureApi(options: { baseUrl?: string }): void {
  if (options.baseUrl) baseUrl = options.baseUrl;
}

/** Вызывается, когда сервер отвечает 401 на запрос с токеном (сессия истекла) */
export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  auth?: boolean;
}

export async function request<T>(
  path: string,
  { method = 'GET', body, auth = true }: RequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = auth ? tokenStorage.get() : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'Нет связи с сервером. Проверьте, что запущен mock API (npm run api).');
  }

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    if (response.status === 401 && token && unauthorizedHandler) unauthorizedHandler();
    const message =
      (data as { message?: string } | null)?.message ?? `Ошибка сервера (${response.status})`;
    throw new ApiError(response.status, message);
  }
  return data as T;
}
