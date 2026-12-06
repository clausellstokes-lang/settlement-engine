// town-words-run.mjs (2026-12-06): runs town-words-render.census.jsx over the sixty own-words seeds, in N vitest
// workers, the way scripts/census/page-census.mjs of the product runs its renderer (its own vitest config, written
// outside the checkout; root the checkout; cache outside the checkout).
//   node /home/user/wt/site-look/house/scripts/town-words-run.mjs [--workers 3] [--only seed,seed]
// Rows land in /tmp/claude-0/s/272501939186/scratchpad/townwords/rows/<seed>.json; logs beside them.
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = '/home/user/wt/third-join';
const SCR = '/tmp/claude-0/s/272501939186/scratchpad/townwords';
const RENDER = '/home/user/wt/site-look/house/scripts/town-words-render.census.jsx';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const workers = Number(arg('workers', '3'));
const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
let plan = []; for (const size of SIZES) for (let i = 1; i <= 10; i++) plan.push({ seed: `own-words-${size}-${i}`, size });
const only = arg('only'); if (only) plan = plan.filter((r) => only.split(',').includes(r.seed));
if (!process.argv.includes('--redo')) plan = plan.filter((r) => !existsSync(join(SCR, 'rows', r.seed + '.json')));
mkdirSync(join(SCR, 'rows'), { recursive: true });
const cfg = join(SCR, 'vitest.town-words.config.mjs');
writeFileSync(cfg, `import react from '${ROOT}/node_modules/@vitejs/plugin-react/dist/index.js';
export default { root: '${ROOT}', cacheDir: '${SCR}/vite-cache', plugins: [react()], server: { fs: { allow: ['${ROOT}', '/home/user/wt/site-look/house/scripts'] } },
  test: { dir: '/home/user/wt/site-look/house/scripts', environment: 'node', include: ['${RENDER}'], testTimeout: 600000, pool: 'forks', fileParallelism: false, server: { deps: { inline: [/@testing-library\\//] } } } };
`);
console.log(`town-words: rendering ${plan.length} dossiers in ${workers} workers`);
const t0 = Date.now();
if (!plan.length) process.exit(0);
const codes = await Promise.all(Array.from({ length: workers }, (_, w) => {
  const part = join(SCR, `plan.${w}.json`);
  writeFileSync(part, JSON.stringify(plan.filter((_, i) => i % workers === w)));
  return new Promise((resolve) => {
    const child = spawn(join(ROOT, 'node_modules/.bin/vitest'), ['run', '--config', cfg], {
      cwd: ROOT, env: { ...process.env, TOWN_WORDS_OUT: join(SCR, 'rows'), TOWN_WORDS_PLAN: part, NODE_OPTIONS: '--max-old-space-size=4096' }, stdio: ['ignore', 'pipe', 'pipe'],
    });
    const log = [];
    child.stdout.on('data', (d) => log.push(d)); child.stderr.on('data', (d) => log.push(d));
    child.on('close', (code) => { writeFileSync(join(SCR, `render.${w}.log`), Buffer.concat(log)); resolve(code); });
  });
}));
console.log(`town-words: exit codes ${codes.join(',')} in ${Math.round((Date.now() - t0) / 1000)}s`);
