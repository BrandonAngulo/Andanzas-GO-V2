import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

import { ViteImageOptimizer } from 'vite-plugin-image-optimizer';

// Identificador de esta versión: en Vercel es el commit; en otros lados, la hora de la compilación.
const buildId = (process.env.VERCEL_GIT_COMMIT_SHA || '').slice(0, 7) || Date.now().toString(36);

// Publica /version.json con el identificador, para que la app instalada sepa si hay algo nuevo.
function versionFile(): Plugin {
  return {
    name: 'andanzas-version-file',
    apply: 'build',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ version: buildId }) });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ command }) => ({
  define: {
    __APP_VERSION__: JSON.stringify(command === 'build' ? buildId : 'dev'),
  },
  plugins: [
    react(),
    versionFile(),
    ViteImageOptimizer({
      png: {
        quality: 80,
      },
      jpeg: {
        quality: 80,
      },
      jpg: {
        quality: 80,
      },
      webp: {
        lossless: true,
      },
    }),
  ],
  server: {
    port: 3000,
  },
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 750,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
          supabase: ['@supabase/supabase-js'],
          maps: ['@vis.gl/react-google-maps'],
          motion: ['framer-motion'],
          markdown: ['react-markdown', 'remark-gfm'],
        },
      },
    },
  }
}));
