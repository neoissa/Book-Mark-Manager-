import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';
import {copyFileSync} from 'fs';

// Plugin to copy dashboard.html into the dist output after build
const copyDashboard = {
  name: 'copy-dashboard',
  closeBundle() {
    try { copyFileSync('dashboard.html', 'dist/dashboard.html'); } catch(e) {}
    try { copyFileSync('start-dashboard.bat', 'dist/start-dashboard.bat'); } catch(e) {}
  }
};

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [react(), tailwindcss(), copyDashboard],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
