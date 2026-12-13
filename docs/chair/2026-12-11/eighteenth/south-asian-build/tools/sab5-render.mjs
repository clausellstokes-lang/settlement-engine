// sab5-render.mjs (SOUTH ASIAN BUILD 5; a measure): sab-render.mjs with the tree named, so one copy renders any tree.
//   SAB_ROOT=<tree> [SA_TOKEN=<token>] node sab5-render.mjs <plan.json> <outDir> [workers]
// SA_TOKEN, where set, stands in for a record saved under a legacy token: both culture fields set to it after the birth.
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(process.env.SAB_ROOT);
const [planPath, outArg, w = '4'] = process.argv.slice(2);
const out = resolve(outArg); const workers = Number(w);
const plan = JSON.parse(readFileSync(planPath, 'utf8'));
mkdirSync(join(out, 'rows'), { recursive: true });
const RENDER = join(out, 'sab5.census.jsx');
const { symlinkSync, existsSync } = await import('node:fs'); if (!existsSync(join(out, 'node_modules'))) symlinkSync(join(ROOT, 'node_modules'), join(out, 'node_modules'));
writeFileSync(RENDER, readFileSync(join(HERE, 'sab5-render.census.tmpl.jsx'), 'utf8').replaceAll('__ROOT__', ROOT));
writeFileSync(join(out, 'vitest.sa.config.mjs'), `import react from '${join(ROOT, 'node_modules/@vitejs/plugin-react/dist/index.js')}';
export default { root: '${ROOT}', plugins: [react()], test: { environment: 'node', dir: '${out}', include: ['sab5.census.jsx'], testTimeout: 300000, pool: 'forks', fileParallelism: false, server: { deps: { inline: [/@testing-library\\//] } } } };
`);
console.log(`sab5-render: ${plan.length} dossiers, ${workers} workers, root ${ROOT} -> ${out}`);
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
console.log(`sab5-render: ${done} of ${plan.length} rendered; worker exits ${codes.join(',')}`);
process.exit(done === plan.length ? 0 : 2);
