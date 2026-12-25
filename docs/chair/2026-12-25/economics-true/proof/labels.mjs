/**
 * LABELS WITH NOTHING BEHIND THEM (E6), over whole dossiers: `node docs/chair/2026-12-25/economics-true/proof/labels.mjs [--each 34]`.
 * `--seed friday-game` reads one settlement: at e604dbd5d4 it finds the empty "Needed, and not brought in", which shows that the search sees.
 * `--each` is the settlements of each of the six sizes, a third calm, a third in a famine, a third under a siege.
 */
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = resolve(fileURLToPath(new URL('.', import.meta.url))), ROOT = resolve(HERE, '../../../../..');
const at = process.argv.indexOf('--each'), each = at > 0 ? Number(process.argv[at + 1]) : 34, BATCH = 9, lanesAt = process.argv.indexOf('--lanes'), LANES = lanesAt > 0 ? Number(process.argv[lanesAt + 1]) : 2; // a batch is one process, so its memory goes back when it ends
const one = process.argv.indexOf('--seed'); // one settlement by name, a town, calm
const plan = one > 0 ? [{ seed: process.argv[one + 1], size: 'town', crisis: null, plain: true }] : ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'].flatMap((size) => Array.from({ length: each }, (_, i) => ({ seed: `labels-${size}-${i}`, size, crisis: [null, 'famine', 'under_siege'][i % 3] })));
const dir = mkdtempSync(join(tmpdir(), 'labels-'));
const config = join(dir, 'vitest.config.mjs');
writeFileSync(config, `import react from '${ROOT}/node_modules/@vitejs/plugin-react/dist/index.js';
export default { root: '${ROOT}', plugins: [react()], test: { environment: 'node', include: ['docs/chair/2026-12-25/economics-true/proof/labels.render.census.jsx'], testTimeout: 300000, pool: 'forks', fileParallelism: false, server: { deps: { inline: [/@testing-library\\//] } } } };
`);
const batches = Array.from({ length: Math.ceil(plan.length / BATCH) }, (_, b) => plan.slice(b * BATCH, (b + 1) * BATCH));
const codes = [];
/** @param {number} b */
const run = (b) => new Promise((done) => {
  writeFileSync(join(dir, `plan.${b}.json`), JSON.stringify(batches[b])); writeFileSync(join(dir, `out.${b}.json`), 'null');
  spawn('npx', ['vitest', 'run', '--config', config, '--reporter=dot'], { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, LABELS_PLAN: join(dir, `plan.${b}.json`), LABELS_OUT: join(dir, `out.${b}.json`) } }).on('close', (code) => { codes[b] = code; done(null); });
});
let next = 0;
await Promise.all(Array.from({ length: LANES }, async () => { while (next < batches.length) await run(next++); }));
const outs = codes.map((_, b) => JSON.parse(readFileSync(join(dir, `out.${b}.json`), 'utf8')));
const lost = codes.filter((code, b) => code !== 0 || outs[b] === null).length, found = outs.flatMap((o) => o ?? []);
rmSync(dir, { recursive: true });
const by = new Map();
for (const f of found) { const key = `${f.mark} | ${f.view} | ${f.line.replace(/\d+/g, '#')}`; const e = by.get(key) ?? { n: 0, f }; e.n += 1; by.set(key, e); }
console.log(`${plan.length} settlements, each with every page, the printed dossier and the journal; ${batches.length} batches, ${lost} of them not finished; ${found.length} lines found`);
for (const [key, { n, f }] of [...by].sort((a, b) => b[1].n - a[1].n)) console.log(`${n}  ${key}\n       next: ${f.next}  (${f.seed})`);
