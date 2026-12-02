/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // live mode: the dev server forwards API calls to the local services, so the browser never needs CORS
  server: { proxy: { '/auth': 'http://localhost:8081', '/api': 'http://localhost:8080' } },
  test: { environment: 'jsdom', globals: true, setupFiles: './src/test-setup.ts' },
});
