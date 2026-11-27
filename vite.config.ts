import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// В режиме разработки запросы /api/... проксируются на mock API (порт 3001).
// Префикс /api нужен, чтобы адреса API не совпадали с маршрутами SPA (/tasks).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
});
