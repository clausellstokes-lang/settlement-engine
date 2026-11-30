// node runmut2.mjs [ids...] : each mutant applied to /home/user/mut2 alone, its tests run, the file restored from /home/user/tip2
import { readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const ALL = JSON.parse(readFileSync('/home/user/scratch/d3/mutants2.json', 'utf8'));
const want = process.argv.slice(2);
const M = want.length ? ALL.filter((m) => want.some((w) => m.id.startsWith(w + ' '))) : ALL;
const OUT = '/home/user/scratch/d3/results2.jsonl';
for (const m of M) {
  const path = `/home/user/mut2/${m.file}`; const orig = readFileSync(`/home/user/tip2/${m.file}`, 'utf8');
  let mut = orig;
  if (m.append) mut = orig + m.append;
  if (m.from) { if (!orig.includes(m.from)) { appendFileSync(OUT, JSON.stringify({ id: m.id, applied: false }) + '\n'); console.log(m.id, 'NOT APPLIED'); continue; } mut = mut.replace(m.from, m.to); }
  if (m.prepend) { const i = mut.indexOf('\nexport function governanceAccountOf'); mut = i > 0 ? mut.slice(0, i + 1) + m.prepend + mut.slice(i + 1) : m.prepend + mut; }
  if (m.insert) { const i = mut.indexOf(m.before); if (i < 0) { console.log(m.id, 'NO ANCHOR'); continue; } mut = mut.slice(0, i) + m.insert + mut.slice(i); }
  writeFileSync(path, mut);
  const r = spawnSync('npx', ['vitest', 'run', ...m.tests], { cwd: '/home/user/mut2', encoding: 'utf8', timeout: 1500000 });
  writeFileSync(path, orig);
  const txt = (r.stdout || '') + (r.stderr || '');
  writeFileSync(`/home/user/scratch/d3/${m.id.split(' ')[0]}.log`, txt);
  const summary = (txt.match(/Test Files\s+[^\n]+/) || [''])[0] + ' / ' + (txt.match(/Tests\s+[^\n]+/) || [''])[0];
  const failed = [...txt.matchAll(/(?:FAIL|×)\s+([^\n]{0,150})/g)].map((x) => x[1]).slice(0, 8);
  appendFileSync(OUT, JSON.stringify({ id: m.id, applied: true, exit: r.status, killed: r.status !== 0, summary, failed }) + '\n');
  console.log(m.id.split(' ')[0], 'exit', r.status, summary);
}
