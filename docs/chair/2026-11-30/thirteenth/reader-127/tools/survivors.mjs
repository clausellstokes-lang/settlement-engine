import { readFileSync, writeFileSync, appendFileSync, readdirSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const ALL = JSON.parse(readFileSync('/home/user/scratch/q6/mutants.json', 'utf8'));
const files = (dir) => readdirSync(dir).flatMap((f) => { const p = `${dir}/${f}`; return statSync(p).isDirectory() ? files(p) : /\.test\.(js|jsx)$/.test(f) ? [p] : []; });
const T = files('/home/user/tip/tests').map((p) => p.replace('/home/user/tip/', ''));
const importers = (mod) => T.filter((f) => new RegExp(`${mod}(\\.js)?['"]`).test(readFileSync(`/home/user/tip/${f}`, 'utf8')));
const RUN = [['M12', 'stressInstitutionEffects'], ['M14', 'npcStructure'], ['M15', 'crisisCast']];
for (const [id, mod] of RUN) {
  const m = ALL.find((x) => x.id.startsWith(id + ' ')); const tests = importers(mod);
  const path = `/home/user/mut/${m.file}`; const orig = readFileSync(`/home/user/tip/${m.file}`, 'utf8');
  writeFileSync(path, orig.replace(m.from, m.to));
  const r = spawnSync('npx', ['vitest', 'run', ...tests], { cwd: '/home/user/mut', encoding: 'utf8', timeout: 1500000 });
  writeFileSync(path, orig);
  const txt = (r.stdout || '') + (r.stderr || '');
  writeFileSync(`/home/user/scratch/q6/${id}-broad.log`, txt);
  const summary = (txt.match(/Test Files\s+[^\n]+/) || [''])[0] + ' / ' + (txt.match(/Tests\s+[^\n]+/) || [''])[0];
  const failed = [...txt.matchAll(/FAIL\s+([^\n]{0,140})/g)].map((x) => x[1]).slice(0, 8);
  appendFileSync('/home/user/scratch/q6/survivors.jsonl', JSON.stringify({ id: m.id, files: tests.length, exit: r.status, summary, failed }) + '\n');
  console.log(id, tests.length, 'files, exit', r.status, summary);
}
