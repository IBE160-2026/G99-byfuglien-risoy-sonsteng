import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// The client lives in client/ and is built to client/dist, which Express serves
// in `npm start` and `npm run demo`. In `npm run dev` Vite proxies /api to the
// local server; changeOrigin rewrites Host to 127.0.0.1:PORT so the server's
// Host check (AD-1) accepts the call. `configure` rewrites Origin the same way,
// but only when it is the dev server's own, so the Origin check (AD-1,
// presisering 2026-12-02) accepts the app and still rejects every other page.
// The server itself only ever accepts its own address as Origin.
const DEV_PORT = 5173;
const DEV_ORIGINS = [`http://127.0.0.1:${DEV_PORT}`, `http://localhost:${DEV_PORT}`];

export default defineConfig(({ command, mode }) => {
  // Read PORT from the repo-root .env only for the dev server; `vite build`
  // (used by `npm run demo`) never reads .env.
  const env = command === 'serve' ? loadEnv(mode, process.cwd(), '') : {};
  const serverPort = Number(env.PORT) || 3000;
  const target = `http://127.0.0.1:${serverPort}`;

  return {
    root: 'client',
    plugins: [react()],
    build: {
      outDir: 'dist',
      emptyOutDir: true,
    },
    server: {
      host: '127.0.0.1',
      port: DEV_PORT,
      strictPort: true,
      proxy: {
        '/api': {
          target,
          changeOrigin: true,
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq, req) => {
              if (DEV_ORIGINS.includes(req.headers.origin ?? '')) proxyReq.setHeader('origin', target);
            });
          },
        },
      },
    },
  };
});
