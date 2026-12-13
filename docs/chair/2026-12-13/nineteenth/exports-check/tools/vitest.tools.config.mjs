// EXPORTS CHECK 1: the config that runs this lane's reading tool and nothing else.
// It is the repository's own config with one change: the files it runs are this folder's
// `*.tool.jsx`, which no suite of the repository picks up (they are not named as tests).
// Run from the repository's root:
//   npx vitest run --config docs/chair/2026-12-13/nineteenth/exports-check/tools/vitest.tools.config.mjs
import { mergeConfig } from 'vitest/config';
import base from '../../../../../../vite.config.js';

export default mergeConfig(base, {
  test: {
    include: ['docs/chair/2026-12-13/nineteenth/exports-check/tools/*.tool.jsx'],
    testTimeout: 600000,
    hookTimeout: 600000,
  },
});
