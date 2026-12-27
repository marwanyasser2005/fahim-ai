import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

/** Fills %SITE_URL% in index.html. Same default as src/config/site.ts. */
const siteUrl = (mode) => {
  const url = (loadEnv(mode, rootDir, 'VITE_').VITE_SITE_URL || 'https://fahim-ai-egypt.vercel.app').replace(/\/$/, '');
  return { name: 'takhta-site-url', transformIndexHtml: { order: 'pre', handler: (html) => html.replaceAll('%SITE_URL%', url) } };
};

export default defineConfig(({ mode }) => ({
  plugins: [siteUrl(mode), react()],
  resolve: { alias: { '@': path.resolve(rootDir, 'src') } },
  optimizeDeps: { exclude: ['lucide-react'] },
  esbuild: {
    drop: ['console', 'debugger'],
    legalComments: 'none',
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    minify: 'esbuild',
    cssMinify: true,
    target: 'es2022',
    reportCompressedSize: true,
  },
  server: { port: 5173, open: false },
}));
