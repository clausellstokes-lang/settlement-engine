// WORDS-BUILD A, the proof until REBUILD-GUARD 1's tool joins (COMMON-WORDS-BUILD point 11).
// For every row of rows-A.tsv with a "new" fragment: where the old stands at BASE and at HEAD, and the file:line where
// the new stands at HEAD. "(cut)" rows: the old must be gone. Run from the repository root:
//   node docs/chair/2026-12-08/seventeenth/words-build/tools/proof-A.mjs [base-sha]
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const BASE = process.argv[2] || 'e5ce0621e7';
const here = dirname(fileURLToPath(import.meta.url));
const show = (rev, file) => { try { return execFileSync('git', ['show', `${rev}:${file}`], { encoding: 'utf8', maxBuffer: 64 << 20 }); } catch { return ''; } };
const count = (text, frag) => (frag ? text.split(frag).length - 1 : 0);
const lineOf = (text, frag) => { const i = text.indexOf(frag); return i < 0 ? '-' : text.slice(0, i).split('\n').length; };
let bad = 0;
for (const l of readFileSync(join(here, 'rows-A.tsv'), 'utf8').split('\n')) {
  if (!l || l.startsWith('#')) continue;
  const [ruling, row, file, rawOld, , rawNew] = l.split('\t');
  const old = rawOld.replace(/\\n/g, '\n');
  const neu = (rawNew || '').replace(/\\n/g, '\n');
  if (!neu) continue;
  const b = show(BASE, file); const h = readFileSync(file, 'utf8');
  const oldB = count(b, old); const oldH = count(h, old);
  const ok = neu === '(cut)' ? oldH === 0 && oldB > 0 : oldH === 0 && count(h, neu) > 0 && oldB > 0;
  if (!ok) bad += 1;
  console.log([ok ? 'OK ' : 'BAD', `${ruling}:${row}`, file, `old base×${oldB} head×${oldH}`, neu === '(cut)' ? 'cut' : `new at :${lineOf(h, neu)}`].join('\t'));
}
console.log(bad ? `${bad} row(s) not proven` : 'every built row proven');
process.exitCode = bad ? 1 : 0;
