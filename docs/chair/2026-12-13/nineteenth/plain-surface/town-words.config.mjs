/**
 * THE TOWN'S WORDS (PLAIN MEASURE 2, unit 2): the runner's settings for `town-words.measure.jsx`.
 * The repository's own settings, with the one measuring file as the only file run. The measuring file's name is one
 * the suite's own include does not match, so no run of the suite ever runs it. See `town-words.mjs` for the command.
 */
import { mergeConfig } from 'vite';
import base from '../../../../../vite.config.js';

const HERE = 'docs/chair/2026-12-13/nineteenth/plain-surface';

export default async (env) => {
  const b = typeof base === 'function' ? await base(env) : base;
  return mergeConfig(b, {
    test: {
      include: [`${HERE}/town-words.measure.jsx`],
      testTimeout: 6 * 60 * 60 * 1000,
      hookTimeout: 6 * 60 * 60 * 1000,
    },
  });
};
