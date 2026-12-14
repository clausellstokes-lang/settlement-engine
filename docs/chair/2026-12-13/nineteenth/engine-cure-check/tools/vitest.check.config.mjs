/**
 * ENGINE-CURE CHECK 1 (a reader seat; nothing of the product changes): the probes of this folder run under vitest (the
 * pipeline reads `import.meta.env`), but they are NOT tests: their names carry no `.test.`, so the repository's suite
 * never collects them. This config extends the repository's and includes only the file named by PROBE.
 *   PROBE=<name>.probe.mjs OUT=<file.json> npx vitest run --config docs/chair/2026-12-13/nineteenth/engine-cure-check/tools/vitest.check.config.mjs
 */
import { mergeConfig } from 'vite';
import base from '../../../../../../vite.config.js';

const HERE = 'docs/chair/2026-12-13/nineteenth/engine-cure-check/tools';
const resolved = typeof base === 'function' ? base({ mode: 'test', command: 'serve' }) : base;

export default mergeConfig(resolved, {
  test: { include: [`${HERE}/${process.env.PROBE || 'none.probe.mjs'}`] },
});
