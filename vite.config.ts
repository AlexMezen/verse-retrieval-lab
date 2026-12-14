import { defineConfig } from 'vite';

export default defineConfig({
  root: 'web',
  base: process.env.BASE_PATH ?? '/',
  build: { outDir: '../dist', emptyOutDir: true, assetsInlineLimit: 0, target: 'es2022' },
  worker: { format: 'es' },
  optimizeDeps: { include: ['@huggingface/transformers', 'zod'] },
});
