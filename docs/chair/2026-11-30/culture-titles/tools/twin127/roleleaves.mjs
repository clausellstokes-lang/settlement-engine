// CULTURE-TITLES 3 (127-33): every stored role leaf (npcs[].role, relationships[].npc1Role / npc2Role) of C 900 + V 900, dir A against dir B
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [A, B] = process.argv.slice(2);
const leaves = (t) => [...(t.npcs || []).map((n, i) => [`npcs[${i}].role`, n.role]), ...(t.relationships || []).flatMap((r, k) => [[`rel[${k}].npc1Role`, r.npc1Role], [`rel[${k}].npc2Role`, r.npc2Role]])];
const out = { towns: 0, leaves: 0, differ: 0, townsDiffer: 0, pairs: {}, ex: [] };
for (const c of ['C', 'V']) for (const f of readdirSync(`${A}/${c}`).filter((x) => x.endsWith('.json.gz'))) {
  const a = JSON.parse(gunzipSync(readFileSync(`${A}/${c}/${f}`)).toString('utf8'));
  const b = JSON.parse(gunzipSync(readFileSync(`${B}/${c}/${f}`)).toString('utf8'));
  out.towns++; const la = leaves(a), lb = leaves(b); out.leaves += la.length;
  let d = 0; const n = Math.max(la.length, lb.length);
  for (let i = 0; i < n; i++) { const x = la[i], y = lb[i]; if (!x || !y || x[0] !== y[0] || x[1] !== y[1]) { d++; const k = `${x?.[1]} -> ${y?.[1]}`; out.pairs[k] = (out.pairs[k] || 0) + 1; if (out.ex.length < 8) out.ex.push(`${c}/${f} ${x?.[0]}: ${k}`); } }
  if (d) { out.differ += d; out.townsDiffer++; }
}
out.pairs = Object.fromEntries(Object.entries(out.pairs).sort((p, q) => q[1] - p[1]).slice(0, 40));
console.log(JSON.stringify(out, null, 1));
