import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const apiTarget = process.env.VITE_API_TARGET ?? 'http://localhost:4000';
const marketingUrl = (
  process.env.MARKETING_URL ??
  process.env.VITE_MARKETING_URL ??
  'https://blackfram.com'
).replace(/\/$/, '');

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'inject-marketing-url',
      transformIndexHtml: (html) => html.replace(/%MARKETING_URL%/g, marketingUrl),
    },
  ],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: apiTarget,
        changeOrigin: true,
      },
      '/uploads': {
        target: apiTarget,
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
