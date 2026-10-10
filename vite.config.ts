import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import os from 'node:os';

// Restricted preview containers can deny network interface enumeration.
// Vite needs it only to print URLs; normal development keeps Node's behavior.
try { os.networkInterfaces(); } catch { os.networkInterfaces = () => ({}); }

export default defineConfig({
  plugins: [react()],
  server: { host: '127.0.0.1', port: 5173, strictPort: true, allowedHosts: ['terminal.local'] },
  preview: { host: '127.0.0.1', port: 4173, strictPort: true },
  build: { target: 'es2022' },
});
