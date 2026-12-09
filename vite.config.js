import { defineConfig } from 'vite';

// base './' supaya build bisa dibuka lewat file:// di app Mac (Electron).
export default defineConfig({
  base: './',
  build: { chunkSizeWarningLimit: 1500, target: 'es2022' },
  server: { port: 5173 },
});
