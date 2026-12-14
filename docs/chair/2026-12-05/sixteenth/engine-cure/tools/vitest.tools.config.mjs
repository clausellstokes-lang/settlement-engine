/**
 * The engine-cure lane's measuring tools run under vitest (the store and the transport read
 * `import.meta.env`, and the re-roll measure spies on module seams), but they are NOT tests:
 * their names carry no `.test.`, so the repository's own suite never collects them. This
 * config extends the repository's and includes only the file named by MEASURE.
 *
 *   MEASURE=rerollFailures.measure.mjs npx vitest run \
 *     --config docs/chair/2026-12-05/sixteenth/engine-cure/tools/vitest.tools.config.mjs
 */
import { mergeConfig } from 'vite';
import base from '../../../../../../vite.config.js';

const HERE = 'docs/chair/2026-12-05/sixteenth/engine-cure/tools';
const resolved = typeof base === 'function' ? base({ mode: 'test', command: 'serve' }) : base;

export default mergeConfig(resolved, {
  test: { include: [`${HERE}/${process.env.MEASURE || 'none.measure.mjs'}`] },
});
