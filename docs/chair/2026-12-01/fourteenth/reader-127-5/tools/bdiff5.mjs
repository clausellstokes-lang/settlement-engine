// READER 127-5: THE BIRTHS, LINE AGAINST TIP, EXPLAINED BY WORDS. For every town in A and B (same corpus subdir, same file), every
// leaf path (identity-keyed, as roleleaves5) whose value differs; for a string leaf, the word-level difference as SPANS (a run of
// removed words -> a run of added words, by LCS over tokens). Collects every (A span -> B span) pair with its count and towns, the
// paths that differ, and per town whether every difference is a span pair. Non-string differences are listed apart.
// usage: node bdiff5.mjs <dirA> <dirB> <subs comma> <out.json> [stripPublicProse=1]
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [A, B, SUBS, OUT, STRIP] = process.argv.slice(2);
const GOV = /Church Council|Ecclesiastical Council|Council of Aldermen|Temple Council|Council of Notables/;
function flat(v, path, out) {
  if (Array.isArray(v)) {
    const seen = new Map();
    v.forEach((x, i) => {
      let key = `[${i}]`;
      if (x && typeof x === 'object' && !Array.isArray(x)) {
        if (typeof x.from === 'string' && typeof x.to === 'string') { const k = `${x.from}>${x.to}`; const n = seen.get(k) || 0; seen.set(k, n + 1); key = `[${k}#${n}]`; }
        else if (typeof x.id === 'string' && x.id) { const k = `id=${x.id}`; const n = seen.get(k) || 0; seen.set(k, n + 1); key = `[${k}#${n}]`; }
      }
      flat(x, `${path}${key}`, out);
    });
    if (!v.length) out.set(path, '[]');
    return;
  }
  if (v && typeof v === 'object') { const ks = Object.keys(v); if (!ks.length) out.set(path, '{}'); for (const k of ks) flat(v[k], `${path}.${k}`, out); return; }
  out.set(path, v);
}
const tok = (s) => s.match(/[A-Za-z0-9'’\-]+|[^\sA-Za-z0-9'’\-]/g) || [];
function spans(a, b) {
  const x = tok(a), y = tok(b); const n = x.length, m = y.length;
  if (n * m > 4e6) return [[a.slice(0, 120), b.slice(0, 120)]];
  const L = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = x[i] === y[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = []; let i = 0, j = 0, ra = [], rb = [];
  const flush = () => { if (ra.length || rb.length) out.push([ra.join(' '), rb.join(' ')]); ra = []; rb = []; };
  while (i < n || j < m) {
    if (i < n && j < m && x[i] === y[j]) { flush(); i++; j++; }
    else if (j < m && (i === n || L[i][j + 1] >= L[i + 1][j])) rb.push(y[j++]);
    else ra.push(x[i++]);
  }
  flush();
  return out;
}
const res = { towns: 0, equal: 0, differ: 0, govTowns: 0, govDiffer: 0, nonGovDiffer: 0, nonString: 0, nonStringEx: [], nonStringTowns: [], pairs: {}, paths: {}, perTown: {} };
for (const sub of SUBS.split(',')) {
  const da = `${A}/${sub}`; if (!existsSync(da)) continue;
  for (const f of readdirSync(da).filter((x) => x.endsWith('.json.gz')).sort()) {
    const fb = `${B}/${sub}/${f}`; if (!existsSync(fb)) continue; res.towns++;
    const sa = gunzipSync(readFileSync(`${da}/${f}`)).toString('utf8'), sb = gunzipSync(readFileSync(fb)).toString('utf8');
    if (sa === sb) { res.equal++; continue; }
    const a = JSON.parse(sa), b = JSON.parse(sb);
    if (STRIP === '1') { delete a.publicProse; delete b.publicProse; }
    const gov = GOV.test(sa) || GOV.test(sb); if (gov) res.govTowns++;
    const ma = new Map(), mb = new Map(); flat(a, '', ma); flat(b, '', mb);
    const id = `${sub}/${f.replace('.json.gz', '')}`; const t = { gov, leaves: 0, nonString: 0, pairs: {} };
    for (const p of new Set([...ma.keys(), ...mb.keys()])) {
      const x = ma.has(p) ? ma.get(p) : '<absent>', y = mb.has(p) ? mb.get(p) : '<absent>';
      if (x === y) continue; t.leaves++;
      const g = p.replace(/\[id=[^\]]*\]|\[\d+\]|\[[^\]]*>[^\]]*\]/g, '[]'); res.paths[g] = (res.paths[g] || 0) + 1;
      if (typeof x === 'string' && typeof y === 'string' && x !== '<absent>' && y !== '<absent>') {
        for (const [u, v] of spans(x, y)) { const k = `${u} => ${v}`; t.pairs[k] = (t.pairs[k] || 0) + 1; }
      } else { t.nonString++; if (!gov && res.nonStringEx.length < 40) res.nonStringEx.push(`${id} ${p}: ${JSON.stringify(x)?.slice(0, 100)} -> ${JSON.stringify(y)?.slice(0, 100)}`); }
    }
    if (!t.leaves) { res.equal++; continue; }
    res.differ++; if (gov) res.govDiffer++; else res.nonGovDiffer++;
    if (t.nonString) { res.nonString++; if (!gov) res.nonStringTowns.push(id); }
    if (!gov) for (const [k, c] of Object.entries(t.pairs)) { res.pairs[k] ||= { n: 0, towns: 0 }; res.pairs[k].n += c; res.pairs[k].towns++; }
    res.perTown[id] = t;
  }
}
res.pairs = Object.fromEntries(Object.entries(res.pairs).sort((p, q) => q[1].towns - p[1].towns));
writeFileSync(OUT, JSON.stringify(res, null, 1));
console.log(JSON.stringify({ towns: res.towns, equal: res.equal, differ: res.differ, govTowns: res.govTowns, govDiffer: res.govDiffer, nonGovDiffer: res.nonGovDiffer, nonStringTowns: res.nonStringTowns.length, pairKinds: Object.keys(res.pairs).length }));
