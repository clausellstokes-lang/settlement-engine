import { defineConfig } from 'vitest/config';
export default defineConfig({ root: '/home/user/settlement-engine', esbuild: { jsx: 'automatic' }, test: { include: ['<this tools folder>/u11-respelled.vitest.mjs'], environment: 'node', testTimeout: 1800000 } });
