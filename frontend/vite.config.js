import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** Match backend `PORT` from ../backend/.env so the proxy stays in sync. */
function backendApiOrigin() {
  const envPath = path.join(__dirname, '..', 'backend', '.env');
  let port = '5001';
  try {
    const text = fs.readFileSync(envPath, 'utf8');
    for (const line of text.split('\n')) {
      const t = line.trim();
      if (t.startsWith('#')) continue;
      if (t.startsWith('PORT=')) {
        const v = t.slice('PORT='.length).trim().replace(/^["']|["']$/g, '');
        if (v) port = v;
        break;
      }
    }
  } catch {
    /* use default */
  }
  return `http://127.0.0.1:${port}`;
}

const apiTarget = backendApiOrigin();

/** Plain URL lines — Vite's default banner is often missing/buffered in IDE terminals. */
function printDevServerUrl() {
  return {
    name: 'print-dev-server-url',
    configureServer(server) {
      const httpServer = server.httpServer;
      if (!httpServer) return;

      const writeUrls = () => {
        const addr = httpServer.address();
        if (!addr || typeof addr !== 'object') return;
        const port = addr.port;
        const { https, host } = server.config.server;
        const protocol = https ? 'https' : 'http';
        let hostname = 'localhost';
        if (host && host !== true) {
          hostname = Array.isArray(host) ? host[0] : host;
        }
        const primary =
          hostname === '0.0.0.0' || hostname === '::' ? 'localhost' : hostname;
        const localUrl = `${protocol}://${primary}:${port}/`;
        process.stdout.write('\n');
        process.stdout.write(`  Meal frontend (local): ${localUrl}\n`);
        process.stdout.write(`  API proxy target:      ${apiTarget}\n`);
        process.stdout.write('\n');
      };

      if (httpServer.listening) writeUrls();
      else httpServer.once('listening', writeUrls);
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  clearScreen: false,
  plugins: [printDevServerUrl(), react(), tailwindcss()],
  server: {
    port: 5173,
    strictPort: false,
    proxy: {
      '/api': {
        target: apiTarget,
        changeOrigin: true,
      },
      '/uploads': {
        target: apiTarget,
        changeOrigin: true,
      },
      '/menu-images': {
        target: apiTarget,
        changeOrigin: true,
      },
    },
  },
});
