/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Адрес API (по умолчанию /api - прокси Vite на mock-сервер) */
  readonly VITE_API_URL?: string;
}
