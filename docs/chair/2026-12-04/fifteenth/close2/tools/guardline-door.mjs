// docs/chair/2026-12-04/fifteenth/close2/tools/guardline-door.mjs <sentence file> <join base>
// The chair's GUARD-LINE door: the old limit-3 sentence has 0 hits in the joined tree's tracked files and in the commit
// messages since the join base. Whitespace-insensitive (a wrapped copy counts), so a line break cannot hide one.
import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
const [file, base] = process.argv.slice(2);
const norm = (s) => s.replace(/\s+/g, ' ').trim();
const needle = norm(readFileSync(file, 'utf8'));
if (!needle) { console.error('empty sentence'); process.exit(1); }
const hits = [];
for (const f of execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8', maxBuffer: 1 << 28 }).split('\0').filter(Boolean)) {
  let st; try { st = statSync(f); } catch { continue; } if (!st.isFile() || st.size > 4e6) continue;
  const buf = readFileSync(f); if (buf.includes(0)) continue;
  if (norm(buf.toString('utf8')).includes(needle)) hits.push(f);
}
const msgs = execFileSync('git', ['log', '--format=%H%n%B%x00', `${base}..HEAD`], { encoding: 'utf8', maxBuffer: 1 << 28 }).split('\0')
  .filter((m) => norm(m).includes(needle)).map((m) => m.trim().split('\n')[0]);
console.log(`GUARD-LINE door: tree ${hits.length} file(s)${hits.length ? ` (${hits.join(', ')})` : ''}; messages ${msgs.length}${msgs.length ? ` (${msgs.join(', ')})` : ''}`);
process.exit(hits.length || msgs.length ? 1 : 0);
