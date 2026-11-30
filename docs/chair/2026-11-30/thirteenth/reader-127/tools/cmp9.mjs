// node cmp9.mjs <a.jsonl> <prefixA> <b.jsonl> <prefixB> : per town in A, lines (canonicalised) only in A / only in B, per view
import { readFileSync } from 'node:fs';
import { canonAll } from './phrases.mjs';
const [FA, PA, FB, PB] = process.argv.slice(2);
const load = (f) => new Map(readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).map((r) => [r.id, r]));
const A = load(FA); const B = load(FB);
for (const [id, a] of A) {
  if (!id.startsWith(PA + '/')) continue;
  const t = id.slice(PA.length + 1); const b = B.get(`${PB}/${t}`); if (!b) { console.log(t, 'MISSING in B'); continue; }
  for (const side of ['views', 'shareViews']) {
    const va = a[side] || {}; const vb = b[side] || {};
    for (const tab of new Set([...Object.keys(va), ...Object.keys(vb)])) {
      const la = new Set((va[tab] || []).map(canonAll)); const lb = new Set((vb[tab] || []).map(canonAll));
      const oa = [...la].filter((x) => !lb.has(x)); const ob = [...lb].filter((x) => !la.has(x));
      const keep = (x) => /civic association|Law & order|law is strong|Adequate|Strained|Surplus|Stable|Order|order/.test(x);
      const fa = oa.filter(keep); const fb = ob.filter(keep);
      if (fa.length || fb.length) console.log(t, side, tab, '| A-only:', JSON.stringify(fa).slice(0, 300), '| B-only:', JSON.stringify(fb).slice(0, 300));
    }
  }
}
