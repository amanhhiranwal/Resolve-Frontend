import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The frontend runs on 5173 in dev and proxies all backend routes to the Express
// API on 4321, so the browser sees one origin (no CORS). `npm run build` emits
// to frontend/dist, which the Express server (backend/server.js) serves in production.
// `host: true` exposes the dev server on the LAN so it can be opened by IP from
// another device; the proxy target stays localhost because the API runs alongside it.
const api = process.env.API_URL || 'http://localhost:4321';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    strictPort: true,
    // changeOrigin stays off so the API sees the address in the browser, which it checks
    // to refuse requests coming from other websites.
    proxy: Object.fromEntries(['/api', '/media', '/preview', '/runtime'].map(
      (path) => [path, { target: api, changeOrigin: false }]))
  },
  build: { outDir: 'dist', emptyOutDir: true }
});
