// R7 residue: r7cmp5's masked diff with the veto list's Faith-prose and house-label rows also masked (OWNER-VETO-127.md §3-§5:
// "no church of its own" -> "no house of worship of its own"; "the church's name" -> "the name of its house of worship"; the
// house labels by their catalogue key; the income rows) and concatenated textContent split at a lower->upper seam.
import { readFileSync, writeFileSync } from 'node:fs';
import { mask127 } from './mask5.mjs';
const [A, B, OUT] = process.argv.slice(2);
const rd = (f) => new Map(readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)).map((j) => [j.id, j]));
const L = rd(A), T = rd(B);
const V = (s) => mask127(String(s).replace(/([a-z])([A-Z])/g, '$1 $2')
  .replace(/the church[’']s name/gi, 'the name of its house of worship').replace(/\bno church building\b/gi, 'no house of worship')
  .replace(/\bchurch\b/gi, 'house of worship').replace(/\bLord[’']s reeve\b/g, "Lord's overseer").replace(/\bVillage reeve\b/g, 'Village overseer')
  .replace(/\bmonastery or friary\b/gi, 'monastic house'));
const ms = (arr) => { const m = new Map(); for (const x of arr) m.set(x, (m.get(x) || 0) + 1); return m; };
const diff = (a, b) => { const ma = ms(a), mb = ms(b); const out = []; for (const [k, v] of ma) if ((mb.get(k) || 0) !== v) out.push(`- ${k}`); for (const [k, v] of mb) if ((ma.get(k) || 0) !== v) out.push(`+ ${k}`); return out; };
const res = { towns: 0, diffTowns: 0, diffLines: 0, ex: [] };
for (const [id, l] of L) { const t = T.get(id); res.towns++; let d0 = 0;
  for (const k of ['views', 'shareViews', 'dmShareViews']) { const keys = new Set([...Object.keys(l[k] || {}), ...Object.keys(t[k] || {})]);
    for (const tab of keys) { const d = diff((l[k]?.[tab] || []).map(V), (t[k]?.[tab] || []).map(V)); d0 += d.length; if (d.length && res.ex.length < 40) res.ex.push(`${id} [${k}/${tab}] ${d.slice(0, 4).join(' || ').slice(0, 500)}`); } }
  if (d0) { res.diffTowns++; res.diffLines += d0; } }
writeFileSync(OUT, JSON.stringify(res, null, 1));
console.log(JSON.stringify({ towns: res.towns, diffTowns: res.diffTowns, diffLines: res.diffLines })); console.log(res.ex.join('\n'));
