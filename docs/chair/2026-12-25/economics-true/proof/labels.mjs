/**
 * LABELS WITH NOTHING BEHIND THEM (E6), over whole dossiers: `node docs/chair/2026-12-25/economics-true/proof/labels.mjs [--each 34]`.
 * `--each` is the settlements of each of the six sizes, a third calm, a third in a famine, a third under a siege.
 */
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = resolve(fileURLToPath(new URL('.', import.meta.url))), ROOT = resolve(HERE, '../../../../..');
const at = process.argv.indexOf('--each'), each = at > 0 ? Number(process.argv[at + 1]) : 34, LANES = 4;
const plan = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'].flatMap((size) => Array.from({ length: each }, (_, i) => ({ seed: `labels-${size}-${i}`, size, crisis: [null, 'famine', 'under_siege'][i % 3] })));
const dir = mkdtempSync(join(tmpdir(), 'labels-'));
const config = join(dir, 'vitest.config.mjs');
writeFileSync(config, `import react from '${ROOT}/node_modules/@vitejs/plugin-react/dist/index.js';
export default { root: '${ROOT}', plugins: [react()], test: { environment: 'node', include: ['docs/chair/2026-12-25/economics-true/proof/labels.render.census.jsx'], testTimeout: 300000, pool: 'forks', fileParallelism: false, server: { deps: { inline: [/@testing-library\\//] } } } };
`);
const codes = await Promise.all(Array.from({ length: LANES }, (_, lane) => new Promise((done) => {
  writeFileSync(join(dir, `plan.${lane}.json`), JSON.stringify(plan.filter((_row, i) => i % LANES === lane)));
  spawn('npx', ['vitest', 'run', '--config', config, '--reporter=dot'], { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, LABELS_PLAN: join(dir, `plan.${lane}.json`), LABELS_OUT: join(dir, `out.${lane}.json`) } }).on('close', done);
})));
const found = codes.flatMap((_, lane) => JSON.parse(readFileSync(join(dir, `out.${lane}.json`), 'utf8')));
rmSync(dir, { recursive: true });
const by = new Map();
for (const f of found) { const key = `${f.mark} | ${f.view} | ${f.line.replace(/\d+/g, '#')}`; const e = by.get(key) ?? { n: 0, f }; e.n += 1; by.set(key, e); }
console.log(`${plan.length} settlements, each with every page, the printed dossier and the journal; lanes ended ${codes.join(' ')}; ${found.length} lines found`);
for (const [key, { n, f }] of [...by].sort((a, b) => b[1].n - a[1].n)) console.log(`${n}  ${key}\n       next: ${f.next}  (${f.seed})`);
