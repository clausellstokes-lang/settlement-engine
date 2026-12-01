// node runmut3.mjs <mutants.json> [ids...] : each mutant applied ALONE to /home/user/w-mut (the tip), its tests run, the file
// restored byte for byte from /home/user/w-tip; 'control' runs the same files unmutated. Results: /home/user/scratch/mut/results.jsonl
import { readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const [FILE, ...want] = process.argv.slice(2);
const ALL = JSON.parse(readFileSync(FILE, 'utf8'));
const M = want.length ? ALL.filter((m) => want.includes(m.id.split(' ')[0])) : ALL;
const OUT = '/home/user/scratch/mut/results.jsonl';
for (const m of M) {
  const path = `/home/user/w-mut/${m.file}`; const orig = readFileSync(`/home/user/w-tip/${m.file}`, 'utf8');
  let mut = orig; let applied = true;
  if (m.from) { if (!orig.includes(m.from) || orig.split(m.from).length !== 2) applied = false; else mut = mut.replace(m.from, m.to); }
  if (applied && m.prepend) { const i = mut.indexOf(m.prependBefore); if (i < 0) applied = false; else mut = mut.slice(0, i) + m.prepend + mut.slice(i); }
  if (applied && m.insert) { const i = mut.indexOf(m.before); if (i < 0) applied = false; else mut = mut.slice(0, i) + m.insert + mut.slice(i); }
  if (!applied) { appendFileSync(OUT, JSON.stringify({ id: m.id, applied: false }) + '\n'); console.log(m.id.split(' ')[0], 'NOT APPLIED'); continue; }
  if (!m.control) writeFileSync(path, mut);
  const t0 = Date.now();
  const r = spawnSync('npx', ['vitest', 'run', ...m.tests], { cwd: '/home/user/w-mut', encoding: 'utf8', timeout: 1500000, maxBuffer: 64 * 1024 * 1024 });
  writeFileSync(path, orig);
  const back = readFileSync(path, 'utf8') === orig;
  const txt = (r.stdout || '') + (r.stderr || '');
  writeFileSync(`/home/user/scratch/mut/${m.id.split(' ')[0]}.log`, txt);
  const summary = (txt.match(/Test Files\s+[^\n]+/) || [''])[0] + ' / ' + (txt.match(/Tests\s+[^\n]+/) || [''])[0];
  const failed = [...txt.matchAll(/(?:FAIL|×)\s+([^\n]{0,180})/g)].map((x) => x[1]).slice(0, 10);
  appendFileSync(OUT, JSON.stringify({ id: m.id, applied: true, control: !!m.control, exit: r.status, killed: !m.control && r.status !== 0, restored: back, secs: Math.round((Date.now() - t0) / 1000), summary, failed }) + '\n');
  console.log(m.id.split(' ')[0], 'exit', r.status, 'restored', back, summary);
}
