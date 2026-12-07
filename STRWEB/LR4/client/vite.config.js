import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Все запросы к /api проксируются на Express-сервер — удобно при разработке
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});