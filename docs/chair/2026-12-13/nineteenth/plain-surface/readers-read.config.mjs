/**
 * THE READER'S FACES (PLAIN MEASURE 3, unit 3): the runner's settings for `readers-read.measure.jsx`. The settings of the
 * tree read (EX_ROOT), with the one measuring file, in this directory, as the only file run. See `readers-read.mjs`.
 */
import path from 'node:path';
import { mergeConfig } from 'vite';

const ROOT = process.env.EX_ROOT;
const HERE = path.dirname(new URL(import.meta.url).pathname);

export default async (env) => {
  const mod = await import(path.join(ROOT, 'vite.config.js'));
  const b = typeof mod.default === 'function' ? await mod.default(env) : mod.default;
  return mergeConfig(b, {
    root: ROOT,
    test: { dir: HERE, include: ['readers-read.measure.jsx'], testTimeout: 6 * 60 * 60 * 1000, hookTimeout: 6 * 60 * 60 * 1000 },
  });
};
