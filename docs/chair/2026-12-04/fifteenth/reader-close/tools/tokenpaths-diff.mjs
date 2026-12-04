// Where the marked born texts (⟦O…⟧) stand in two trees' SERVER outputs on the same corpus, by path class.
// node tokenpaths-diff.mjs <a-corpus.json> <b-corpus.json> [labelPrefix]
import { readFileSync } from 'node:fs';
const [A, B, PREFIX = 'edited'] = process.argv.slice(2);
const load = (p) => JSON.parse(readFileSync(p, 'utf8')).filter((x) => x.label.startsWith(PREFIX));
const paths = (doc) => {
  const out = {};
  const walk = (x, p) => {
    if (typeof x === 'string') { const m = x.match(/⟦O\d+⟧/g); if (m) { const k = p.replace(/\.\d+(?=\.|$)/g, '[]'); out[k] = (out[k] || 0) + m.length; } return; }
    if (Array.isArray(x)) { x.forEach((c, i) => walk(c, `${p}.${i}`)); return; }
    if (x && typeof x === 'object') for (const [k, c] of Object.entries(x)) walk(c, p ? `${p}.${k}` : k);
  };
  walk(doc, '');
  return out;
};
const sum = (rows, side) => rows.reduce((acc, r) => { for (const [k, n] of Object.entries(paths(r[side]))) acc[k] = (acc[k] || 0) + n; return acc; }, {});
const a = load(A); const b = load(B);
for (const side of ['server', 'client']) {
  const pa = sum(a, side); const pb = sum(b, side);
  const tot = (o) => Object.values(o).reduce((x, y) => x + y, 0);
  console.log(`${side}: towns ${a.length}; tokens ${tot(pa)} -> ${tot(pb)}`);
  for (const k of [...new Set([...Object.keys(pa), ...Object.keys(pb)])].sort()) if ((pa[k] || 0) !== (pb[k] || 0)) console.log(`   ${k}: ${pa[k] || 0} -> ${pb[k] || 0}`);
}
