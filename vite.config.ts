import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 3001,
    proxy: {
      '/api': {
        target: process.env.SHARED_API_ORIGIN || process.env.API_ORIGIN || 'http://localhost:4000',
        changeOrigin: true,
      },
      '/ws': {
        target: process.env.SHARED_API_ORIGIN || process.env.API_ORIGIN || 'http://localhost:4000',
        ws: true,
        changeOrigin: true,
      },
    },
  },
});
