/**
 * FILE: web/vite.config.ts
 * WHAT: Vite dev/build configuration including local /api proxy and cookie fixing.
 */
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  // Local dev proxies /api to a running backend. Set VITE_API_PROXY_TARGET in
  // .env.local when the Spring API is not on localhost:8080.
  const proxyTarget = env.VITE_API_PROXY_TARGET || 'http://localhost:8080';

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: proxyTarget,
          changeOrigin: true,
          configure: (proxy) => {
            // The API marks its session cookie Secure. During local dev the
            // proxy is plain http, so strip Secure/Domain or browsers drop it.
            proxy.on('proxyRes', (proxyRes) => {
              const cookies = proxyRes.headers['set-cookie'];
              if (!cookies) return;
              proxyRes.headers['set-cookie'] = cookies.map((cookie) =>
                cookie.replace(/;\s*Secure/gi, '').replace(/;\s*Domain=[^;]+/gi, ''),
              );
            });
          },
        },
      },
    },
    build: {
      outDir: 'dist',
      sourcemap: false,
    },
  };
});
