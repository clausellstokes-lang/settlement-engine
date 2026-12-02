// READER 127-5 (10): the printed-word census, line against tip: per surface, lines printed on one side only, paired by token overlap,
// their word-level spans (line span -> tip span) counted over all towns. Every pair must be a veto-list word.
// usage: node pwcmp5.mjs <line.jsonl> <tip.jsonl> <out.json>
import { readFileSync, writeFileSync } from 'node:fs';
const [L, T, OUT] = process.argv.slice(2);
const rd = (f) => new Map(readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)).map((j) => [j.id, j]));
const A = rd(L), B = rd(T);
const gov = new Set([...JSON.parse(readFileSync('/home/user/s5/results/rl-line-tip.json', 'utf8')).govList, ...JSON.parse(readFileSync('/home/user/s5/results/rl-line-tip-S.json', 'utf8')).govList]);
const tok = (s) => s.match(/[A-Za-z0-9'’\-]+|[^\sA-Za-z0-9'’\-]/g) || [];
function spans(a, b) { const x = tok(a), y = tok(b); const n = x.length, m = y.length; if (n * m > 2e6) return [[a.slice(0, 80), b.slice(0, 80)]];
  const Lc = Array.from({ length: n + 1 }, () => new Int32Array(m + 1)); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) Lc[i][j] = x[i] === y[j] ? Lc[i + 1][j + 1] + 1 : Math.max(Lc[i + 1][j], Lc[i][j + 1]);
  const out = []; let i = 0, j = 0, ra = [], rb = []; const flush = () => { if (ra.length || rb.length) out.push([ra.join(' '), rb.join(' ')]); ra = []; rb = []; };
  while (i < n || j < m) { if (i < n && j < m && x[i] === y[j]) { flush(); i++; j++; } else if (j < m && (i === n || Lc[i][j + 1] >= Lc[i + 1][j])) rb.push(y[j++]); else ra.push(x[i++]); } flush(); return out; }
const res = { towns: 0, surfaces: 0, unmatched: 0, unpaired: 0, pairs: {}, unpairedEx: [] };
for (const [id, b] of B) { const a = A.get(id); if (!a || gov.has(id)) continue; res.towns++;
  for (const k of Object.keys(b)) { if (k === 'id') continue; res.surfaces++;
    const bag = new Map(); for (const l of a[k] || []) bag.set(l, (bag.get(l) || 0) + 1);
    const restB = []; for (const l of b[k] || []) { const c = bag.get(l) || 0; if (c) bag.set(l, c - 1); else restB.push(l); }
    const restA = [...bag].flatMap(([l, c]) => Array(c).fill(l));
    const used = new Set();
    for (const lb of restB) { res.unmatched++; const tb = new Set(tok(lb)); let best = -1, bi = -1;
      for (let i = 0; i < restA.length && i < 4000; i++) { if (used.has(i)) continue; const ta = tok(restA[i]); let o = 0; for (const w of ta) if (tb.has(w)) o++; const sc = o / Math.max(ta.length, tb.size, 1); if (sc > best) { best = sc; bi = i; } }
      const short = tok(lb).length <= 5; if (bi < 0 || best < (short ? 0.2 : 0.5)) { res.unpaired++; if (res.unpairedEx.length < 30) res.unpairedEx.push(`${id} [${k}] ${lb.slice(0, 160)}`); continue; }
      used.add(bi); for (const [u, v] of spans(restA[bi], lb)) { const key = `${u} => ${v}`; res.pairs[key] = (res.pairs[key] || 0) + 1; } }
  } }
res.pairs = Object.fromEntries(Object.entries(res.pairs).sort((p, q) => q[1] - p[1]));
writeFileSync(OUT, JSON.stringify(res, null, 1));
console.log(JSON.stringify({ towns: res.towns, surfaces: res.surfaces, unmatched: res.unmatched, unpaired: res.unpaired, pairKinds: Object.keys(res.pairs).length }));
