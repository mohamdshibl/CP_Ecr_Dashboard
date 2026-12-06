import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const proxyTarget = env.API_PROXY_TARGET;

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: { '@': path.resolve(import.meta.dirname, './src') },
    },
    server: {
      port: 5173,
      // The API does not currently answer CORS preflight requests, so in
      // development requests to /api are forwarded server-side to the API host.
      proxy: proxyTarget
        ? { '/api': { target: proxyTarget, changeOrigin: true, secure: true } }
        : undefined,
    },
  };
});
