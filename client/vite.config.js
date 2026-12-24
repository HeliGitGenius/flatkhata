import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    // The browser only talks to Vite, which passes API calls on to Express.
    // That keeps everything on one origin, so CORS is not needed.
    proxy: { '/api': 'http://127.0.0.1:5000' },
  },
});
