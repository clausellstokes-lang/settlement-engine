// READER 124b 2: node compare-pv.mjs <tip.jsonl...> -- <other.jsonl...>: the page fingerprints (every view of every page, 10-hex sha1)
// and the record fingerprints of one tree's run against another's, on the births both ran. Pages: B, SB (born), O, S (renamed), and on
// the coup arm P1o, P1s (coup only), P2o, P2s (coup, renamed twice).
import { readFileSync } from 'node:fs';
const args = process.argv.slice(2); const cut = args.indexOf('--');
const read = (files) => { const m = new Map(); for (const f of files) for (const l of readFileSync(f, 'utf8').split('\n')) { if (!l) continue; const j = JSON.parse(l); const c = /-([CV])\d/.exec(f.split('/').pop())?.[1] || '?'; m.set(`${c} ${j.seed}`, j); } return m; };
const a = read(args.slice(0, cut)); const b = read(args.slice(cut + 1));
const T = { both: 0, errors: 0, coupBoth: 0 }; const D = {}; const ex = [];
const cmp = (tag, seed, p, q) => { for (const page of Object.keys({ ...p, ...q })) { const P = p[page] || {}; const Q = q[page] || {}; const views = Object.keys({ ...P, ...Q }).filter((v) => P[v] !== Q[v]); const k = `${tag}.${page}`; D[`${k} pages compared`] = (D[`${k} pages compared`] || 0) + 1; if (views.length) { D[`${k} pages differ`] = (D[`${k} pages differ`] || 0) + 1; ex.push(`${seed} ${k}: ${views.join(', ')}`); } } };
for (const [seed, x] of a) { const y = b.get(seed); if (!y) continue; if (x.error || y.error) { T.errors += 1; continue; } T.both += 1;
  if (x.bornSha !== y.bornSha) D.bornShaDiffer = (D.bornShaDiffer || 0) + 1;
  cmp('main', seed, x.pv, y.pv);
  for (const k of ['raw', 'canon', 'served', 'dm']) if (x.rec[k] !== y.rec[k]) D[`main.rec.${k} differs`] = (D[`main.rec.${k} differs`] || 0) + 1;
  if (x.coup?.pv && y.coup?.pv) { T.coupBoth += 1; cmp('coup', seed, x.coup.pv, y.coup.pv); for (const k of ['raw', 'canon', 'served', 'dm']) { if (x.coup.rec[k] !== y.coup.rec[k]) D[`coup.RR.rec.${k} differs`] = (D[`coup.RR.rec.${k} differs`] || 0) + 1; if (x.coup.recC1[k] !== y.coup.recC1[k]) D[`coup.C1.rec.${k} differs`] = (D[`coup.C1.rec.${k} differs`] || 0) + 1; } }
}
console.log(JSON.stringify(T)); console.log(JSON.stringify(D, null, 1)); console.log(ex.slice(0, 30).join('\n'));
