// node runmut.mjs : each mutant applied to /home/user/mut alone, its tests run, the file restored from /home/user/tip
import { readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const M = JSON.parse(readFileSync('/home/user/scratch/q6/mutants.json', 'utf8'));
const OUT = '/home/user/scratch/q6/results.jsonl';
for (const m of M) {
  const path = `/home/user/mut/${m.file}`; const orig = readFileSync(`/home/user/tip/${m.file}`, 'utf8');
  if (!orig.includes(m.from)) { appendFileSync(OUT, JSON.stringify({ id: m.id, applied: false }) + '\n'); continue; }
  writeFileSync(path, orig.replace(m.from, m.to));
  const r = spawnSync('npx', ['vitest', 'run', ...m.tests], { cwd: '/home/user/mut', encoding: 'utf8', timeout: 900000 });
  writeFileSync(path, orig);
  const txt = (r.stdout || '') + (r.stderr || '');
  const failed = [...txt.matchAll(/(?:FAIL|×)\s+([^\n]{0,160})/g)].map((x) => x[1]).slice(0, 6);
  const summary = (txt.match(/Tests\s+[^\n]+/) || [''])[0];
  appendFileSync(OUT, JSON.stringify({ id: m.id, applied: true, exit: r.status, killed: r.status !== 0, summary, failed }) + '\n');
  console.log(m.id, 'exit', r.status, summary);
}
