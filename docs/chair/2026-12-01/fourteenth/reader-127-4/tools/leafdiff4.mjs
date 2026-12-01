// READER 127-4: MY OWN EXACT LEAF DIFF of two births trees (not the predecessors' code). For every town in A (C and V, or any
// corpus dir), the stored record (gz JSON, as births.jsx writes it) against B's: every leaf path whose value differs, a key
// present on one side only, and the key ORDER of every object (a key-order-only town is counted apart). With FOLD=1 the office
// word is folded on both sides first ("Elder Priestess" -> "Elder Priest", whole JSON text), so a town that differs ONLY by the
// office word is equal.
// usage: node leafdiff4.mjs <dirA> <dirB> <out.json> [FOLD=1]
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [A, B, OUT, FOLDARG] = process.argv.slice(2);
const FOLD = FOLDARG === 'FOLD=1';
const load = (f) => { let s = gunzipSync(readFileSync(f)).toString(); if (FOLD) s = s.replace(/Elder Priestess/g, 'Elder Priest'); return JSON.parse(s); };
const res = { towns: 0, equal: 0, keyOrderOnly: 0, differ: 0, missingInB: 0, leavesByPath: {}, perTown: {} };
function walk(a, b, path, out, order) {
  if (a === b) return;
  const ta = Array.isArray(a) ? 'array' : a === null ? 'null' : typeof a; const tb = Array.isArray(b) ? 'array' : b === null ? 'null' : typeof b;
  if (ta !== tb || (ta !== 'object' && ta !== 'array')) { out.push([path, a, b]); return; }
  if (ta === 'array') { const n = Math.max(a.length, b.length); for (let i = 0; i < n; i++) { if (i >= a.length) out.push([`${path}[${i}]`, '<absent>', b[i]]); else if (i >= b.length) out.push([`${path}[${i}]`, a[i], '<absent>']); else walk(a[i], b[i], `${path}[${i}]`, out, order); } return; }
  const ka = Object.keys(a), kb = Object.keys(b);
  if (ka.join('\u0000') !== kb.join('\u0000')) order.push(path);
  for (const k of new Set([...ka, ...kb])) { if (!(k in b)) out.push([`${path}.${k}`, a[k], '<absent>']); else if (!(k in a)) out.push([`${path}.${k}`, '<absent>', b[k]]); else walk(a[k], b[k], `${path}.${k}`, out, order); }
}
const generic = (p) => p.replace(/\[\d+\]/g, '[]');
for (const sub of ['C', 'V', '.']) {
  const da = `${A}/${sub}`; if (!existsSync(da)) continue;
  for (const f of readdirSync(da).filter((x) => x.endsWith('.json.gz')).sort()) {
    const fb = `${B}/${sub}/${f}`; res.towns++;
    if (!existsSync(fb)) { res.missingInB++; continue; }
    const a = load(`${da}/${f}`), b = load(fb); const out = [], order = [];
    walk(a, b, '', out, order);
    if (!out.length && !order.length) { res.equal++; continue; }
    if (!out.length) { res.keyOrderOnly++; res.perTown[`${sub}/${f}`] = { order: order.slice(0, 5) }; continue; }
    res.differ++;
    for (const [p] of out) { const g = generic(p); res.leavesByPath[g] = (res.leavesByPath[g] || 0) + 1; }
    res.perTown[`${sub}/${f}`] = { leaves: out.length, order: order.length, ex: out.slice(0, 40).map(([p, x, y]) => [p, typeof x === 'string' ? x.slice(0, 160) : JSON.stringify(x)?.slice(0, 160), typeof y === 'string' ? y.slice(0, 160) : JSON.stringify(y)?.slice(0, 160)]) };
  }
}
writeFileSync(OUT, JSON.stringify(res, null, 1));
console.log(JSON.stringify({ towns: res.towns, equal: res.equal, keyOrderOnly: res.keyOrderOnly, differ: res.differ, missingInB: res.missingInB, paths: Object.keys(res.leavesByPath).length }));
