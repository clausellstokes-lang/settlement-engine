// READER 127 (third seat): node exactdiff.mjs <dirA> <dirB> <out.json> : EVERY differing leaf, exact (no canonical form), born record and stamp apart
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [A, B, OUT] = process.argv.slice(2);
function flat(v, p, out) {
  if (v && typeof v === 'object') {
    if (Array.isArray(v)) { out.set(`${p}.#len`, v.length); v.forEach((x, i) => flat(x, `${p}[${i}]`, out)); }
    else { const ks = Object.keys(v); out.set(`${p}.#keys`, ks.join(',')); for (const k of ks) flat(v[k], `${p}.${k}`, out); }
  } else out.set(p, v);
  return out;
}
const R = { towns: 0, bornMoved: [], stampMoved: [], leaves: [], stampLeaves: [], keyOrderOnly: [] };
for (const c of ['C', 'V']) for (const f of readdirSync(`${A}/${c}`).filter((x) => x.endsWith('.json.gz')).sort()) {
  const seed = `${c}/${f.replace(/\.json\.gz$/, '')}`; R.towns++;
  const ra = readFileSync(`${A}/${c}/${f}`); const rb = readFileSync(`${B}/${c}/${f}`);
  const ta = JSON.parse(gunzipSync(ra).toString('utf8')); const tb = JSON.parse(gunzipSync(rb).toString('utf8'));
  const pa = ta.publicProse; const pb = tb.publicProse; delete ta.publicProse; delete tb.publicProse;
  const ja = JSON.stringify(ta); const jb = JSON.stringify(tb);
  if (ja !== jb) {
    R.bornMoved.push(seed);
    const fa = flat(ta, '', new Map()); const fb = flat(tb, '', new Map());
    let n = 0;
    for (const k of new Set([...fa.keys(), ...fb.keys()])) { const va = fa.get(k); const vb = fb.get(k); if (va === vb) continue; n++; R.leaves.push({ seed, k, a: va, b: vb }); }
    if (!n) R.keyOrderOnly.push(seed);
  }
  const sa = JSON.stringify(pa); const sb = JSON.stringify(pb);
  if (sa !== sb) {
    R.stampMoved.push(seed);
    const fa = flat(pa, '', new Map()); const fb = flat(pb, '', new Map());
    for (const k of new Set([...fa.keys(), ...fb.keys()])) { const va = fa.get(k); const vb = fb.get(k); if (va === vb) continue; R.stampLeaves.push({ seed, k, a: va, b: vb }); }
  }
}
writeFileSync(OUT, JSON.stringify(R, null, 1));
const byPath = {}; for (const l of R.leaves) { const kk = l.k.replace(/\[\d+\]/g, '[]'); byPath[kk] = (byPath[kk] || 0) + 1; }
const byPair = {}; for (const l of R.leaves) { const p = `${JSON.stringify(l.a)} -> ${JSON.stringify(l.b)}`; byPair[p] = (byPair[p] || 0) + 1; }
console.log(JSON.stringify({ towns: R.towns, bornMoved: R.bornMoved.length, leaves: R.leaves.length, keyOrderOnly: R.keyOrderOnly.length, stampMoved: R.stampMoved.length, stampLeaves: R.stampLeaves.length }));
console.log('moved towns:', R.bornMoved.join(' '));
console.log('by path:', JSON.stringify(byPath));
console.log('by pair:', JSON.stringify(byPair).slice(0, 2000));
