import { defineConfig } from 'vite';
// Content Security Policy i det ferdige bygget (backlog #64289). Forklart i packages/shared/csp.ts.
import { cspPlugin } from '../../packages/shared/csp.ts';

const apiTarget = process.env.API_PROXY_TARGET || 'http://127.0.0.1:3001';
// Behold webadressen i Host-headeren når nettleseren lagrer via Vite.
const proxy = { '/api': { target: apiTarget, changeOrigin: false } };

export default defineConfig(({ command, isPreview }) => {
  const fieldAppPort = command === 'serve' && !isPreview ? process.env.FIELD_APP_PORT : undefined;
  if (fieldAppPort && (!/^[1-9]\d{0,4}$/.test(fieldAppPort) || Number(fieldAppPort) > 65535)) {
    throw new Error('FIELD_APP_PORT må være et portnummer fra 1 til 65535.');
  }

  // Begge fanene bruker kontorets adresse når vi kobler til den originale feltappen.
  const fieldProxy = fieldAppPort ? {
    '/felt/': { target: `http://127.0.0.1:${fieldAppPort}`, ws: true },
  } : {};

  return {
    plugins: [cspPlugin()],
    define: { __FIELD_APP_DEMO__: JSON.stringify(Boolean(fieldAppPort)) },
    server: { proxy: { ...proxy, ...fieldProxy } },
    preview: { proxy },
  };
});
