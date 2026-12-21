// closerPaintDiff.mjs <a.json> <b.json>: the elements of two closerPaint runs whose paint differs, by DOM path; both values.
import { readFileSync } from 'node:fs';
const [a, b] = process.argv.slice(2).map((f) => JSON.parse(readFileSync(f, 'utf8')));
const B = new Map(b.rows.map((r) => [r.path, r]));
const A = new Map(a.rows.map((r) => [r.path, r]));
let n = 0;
for (const r of a.rows) {
  const s = B.get(r.path);
  if (!s) { console.log(`ONLY-A ${r.path} <${r.tag}> "${r.text}"`); continue; }
  if (s.tag !== r.tag) console.log(`TAG ${r.path} ${r.tag} vs ${s.tag}`);
  const d = Object.keys(r.v).filter((k) => r.v[k] !== s.v[k]);
  if (d.length) { n += 1; console.log(`${r.path} <${r.tag}> "${r.text}"`); for (const k of d) console.log(`   ${k}: ${r.v[k]}  ->  ${s.v[k]}`); }
}
for (const s of b.rows) if (!A.has(s.path)) console.log(`ONLY-B ${s.path} <${s.tag}> "${s.text}"`);
console.log(`${n} elements differ of ${a.rows.length} / ${b.rows.length}`);
