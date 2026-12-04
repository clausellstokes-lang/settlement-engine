// READER CLOSE, delta read: two trees' outputs on the same 132 towns (server and client), leaf for leaf.
// node diff-corpus.mjs <a-corpus.json> <b-corpus.json>
import { readFileSync } from 'node:fs';
const [A, B] = process.argv.slice(2);
const a = JSON.parse(readFileSync(A, 'utf8'));
const b = JSON.parse(readFileSync(B, 'utf8'));
const canon = (v) => (Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k])])) : v);
const J = (v) => JSON.stringify(canon(v));
function leafDiff(x, y, p, out) {
  if (J(x) === J(y)) return;
  if (x && y && typeof x === 'object' && typeof y === 'object' && Array.isArray(x) === Array.isArray(y)) {
    if (Array.isArray(x) && x.length !== y.length) { out.push({ path: `${p}[] (length ${x.length} -> ${y.length})` }); return; }
    for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) leafDiff(x[k], y[k], Array.isArray(x) ? `${p}[]` : (p ? `${p}.${k}` : k), out);
    return;
  }
  out.push({ path: p, a: x === undefined ? '∅' : JSON.stringify(x).slice(0, 90), b: y === undefined ? '∅' : JSON.stringify(y).slice(0, 90) });
}
const res = { towns: a.length, server: { equal: 0, classes: {} }, client: { equal: 0, classes: {} }, twinsA: 0, twinsB: 0, examples: [] };
for (let i = 0; i < a.length; i++) {
  if (a[i].label !== b[i].label) throw new Error(`corpus order differs at ${i}`);
  for (const side of ['server', 'client']) {
    const d = []; leafDiff(a[i][side], b[i][side], '', d);
    if (!d.length) res[side].equal++;
    for (const x of d) { res[side].classes[x.path] = (res[side].classes[x.path] || 0) + 1; if (res.examples.length < 40) res.examples.push({ town: a[i].label, side, ...x }); }
  }
  if (J(a[i].server) === J(a[i].client)) res.twinsA++;
  if (J(b[i].server) === J(b[i].client)) res.twinsB++;
}
console.log(JSON.stringify(res, null, 1));
