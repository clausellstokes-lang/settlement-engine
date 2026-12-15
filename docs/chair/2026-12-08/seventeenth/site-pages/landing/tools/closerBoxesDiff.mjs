// closerBoxesDiff.mjs <a.json> <b.json>: the elements of two closerBoxes runs whose box, font size, wrap or line count
// differs, by DOM path; both values (SITE-PAGE LANDING 7, unit A).
import { readFileSync } from 'node:fs';
const [a, b] = process.argv.slice(2).map((f) => JSON.parse(readFileSync(f, 'utf8')));
const B = new Map(b.rows.map((r) => [r.path, r]));
const A = new Map(a.rows.map((r) => [r.path, r]));
let n = 0;
console.log(`section a ${JSON.stringify(a.section)} b ${JSON.stringify(b.section)}`);
for (const r of a.rows) {
  const s = B.get(r.path);
  if (!s) { console.log(`ONLY-A ${r.path} <${r.tag}> "${r.text}" ${JSON.stringify(r.box)}`); continue; }
  const d = [];
  if (s.tag !== r.tag) d.push(`tag ${r.tag} -> ${s.tag}`);
  if (JSON.stringify(r.box) !== JSON.stringify(s.box)) d.push(`box ${JSON.stringify(r.box)} -> ${JSON.stringify(s.box)}`);
  for (const k of ['fs', 'wrap', 'lines']) if (r[k] !== s[k]) d.push(`${k} ${r[k]} -> ${s[k]}`);
  if (d.length) { n += 1; console.log(`${r.path} <${r.tag}> "${r.text}"  ${d.join('  ')}`); }
}
for (const s of b.rows) if (!A.has(s.path)) console.log(`ONLY-B ${s.path} <${s.tag}> "${s.text}" ${JSON.stringify(s.box)}`);
console.log(`${n} elements differ of ${a.rows.length} / ${b.rows.length}`);
