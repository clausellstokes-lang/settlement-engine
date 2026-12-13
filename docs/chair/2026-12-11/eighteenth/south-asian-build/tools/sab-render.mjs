#!/usr/bin/env node
/**
 * sab-render.mjs (SOUTH ASIAN BUILD 1: the measure's sa-render.mjs, pointed at sab-render.census.jsx; was SOUTH ASIAN MEASURE 1; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/south-asian-measure/tools/sa-render.mjs <plan.json> <outDir> [workers]
 *
 * Renders every plan row through sa-render.census.jsx (the page census's walk) into <outDir>/rows/<seed>.json,
 * with a scratch vitest config written into <outDir> (never committed), the page census's own settings.
 * A plan row is `{ seed, size, crisis, over? }`; `over` is merged into the birth config (culture, terrainOverride).
 */
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../../../../../..');
const RENDER = join(HERE, 'sab-render.census.jsx');
const [planPath, outArg, w = '4'] = process.argv.slice(2);
const out = resolve(outArg); const workers = Number(w);
const plan = JSON.parse(readFileSync(planPath, 'utf8'));
mkdirSync(join(out, 'rows'), { recursive: true });
writeFileSync(join(out, 'vitest.sa.config.mjs'), `import react from '${join(ROOT, 'node_modules/@vitejs/plugin-react/dist/index.js')}';
export default { root: '${ROOT}', plugins: [react()], test: { environment: 'node', include: ['${RENDER}'], testTimeout: 300000, pool: 'forks', fileParallelism: false, server: { deps: { inline: [/@testing-library\\//] } } } };
`);
console.log(`sa-render: ${plan.length} dossiers, ${workers} workers -> ${out}`);
const codes = await Promise.all(Array.from({ length: workers }, (_, i) => {
  const part = join(out, `plan.${i}.json`);
  writeFileSync(part, JSON.stringify(plan.filter((_, j) => j % workers === i)));
  return new Promise((res) => {
    const child = spawn('npx', ['vitest', 'run', '--config', join(out, 'vitest.sa.config.mjs')], { cwd: ROOT, env: { ...process.env, SA_OUT: join(out, 'rows'), SA_PLAN: part }, stdio: ['ignore', 'pipe', 'pipe'] });
    const log = []; child.stdout.on('data', (d) => log.push(d)); child.stderr.on('data', (d) => log.push(d));
    child.on('close', (code) => { writeFileSync(join(out, `render.${i}.log`), Buffer.concat(log)); res(code); });
  });
}));
const done = readdirSync(join(out, 'rows')).filter((f) => f.endsWith('.json')).length;
console.log(`sa-render: ${done} of ${plan.length} rendered; worker exits ${codes.join(',')}`);
process.exit(done === plan.length ? 0 : 2);
