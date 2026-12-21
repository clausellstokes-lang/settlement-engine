// PRINTED MEASURE 1: the config that runs this lane's measuring tool and nothing else.
// It is the repository's own config with one change: the files it runs are this folder's
// `*.tool.jsx`, which no suite of the repository picks up (they are not named as tests).
// Run from the repository's root:
//   npx vitest run --config docs/chair/2026-12-14/twentieth/printed-measure/tools/vitest.tools.config.mjs
import { mergeConfig } from 'vitest/config';
import base from '../../../../../../vite.config.js';

export default mergeConfig(base, {
  test: {
    include: ['docs/chair/2026-12-14/twentieth/printed-measure/tools/*.tool.jsx'],
    testTimeout: 1200000,
    hookTimeout: 1200000,
  },
});
