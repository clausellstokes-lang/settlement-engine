// READER 127-5: F1 seed for seed, tip against the LINE: per holder, per seed, her landing (index, id), her stored role after, the
// office's holders by stored role, her house's cards; and the whole result's hash with 127's words masked.
// usage: node f1cmp5.mjs <line.jsonl> <tip.jsonl> <holders5.json> <out.json>
import { readFileSync, writeFileSync } from 'node:fs';
const [L, T, HOLD, OUT] = process.argv.slice(2);
const rd = (f) => new Map(readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)).map((j) => [`${j.id}|${j.holderId}`, j]));
const A = rd(L), B = rd(T); const H = new Map(JSON.parse(readFileSync(HOLD, 'utf8')).map((h) => [`${h.id}|${h.holderId}`, h]));
const res = { w: { holders: 0, seeds: 0, twoAtLine: 0, twoAtTip: 0, twoBoth: 0, structDiffer: 0, maskedDiffer: 0, errors: 0, towns: new Set(), ex: [] }, m: { holders: 0, seeds: 0, twoAtLine: 0, twoAtTip: 0, twoBoth: 0, structDiffer: 0, maskedDiffer: 0, errors: 0, towns: new Set(), ex: [] }, missing: [] };
for (const [k, b] of B) {
  const a = A.get(k); const h = H.get(k); if (!a || !h) { res.missing.push(k); continue; }
  const r = res[h.woman ? 'w' : 'm']; r.holders++;
  b.seeds.forEach((sb, i) => {
    const sa = a.seeds[i]; r.seeds++;
    if (sa.error || sb.error) { r.errors++; return; }
    const two = (x) => x.holders.length > 1; if (two(sa)) r.twoAtLine++; if (two(sb)) r.twoAtTip++; if (two(sa) && two(sb)) r.twoBoth++;
    const st = (x) => JSON.stringify([x.at, x.herId, x.herRole, x.holders, x.house]);
    if (st(sa) !== st(sb)) { r.structDiffer++; r.towns.add(h.id); if (r.ex.length < 10) r.ex.push(`${h.id} s${sb.s}: line ${st(sa)} | tip ${st(sb)}`); }
    if (sa.masked !== sb.masked) { r.maskedDiffer++; r.towns.add(h.id); if (r.ex.length < 10) r.ex.push(`${h.id} s${sb.s}: masked hash differs`); }
  });
}
for (const r of [res.w, res.m]) r.towns = [...r.towns];
writeFileSync(OUT, JSON.stringify(res, null, 1));
console.log(JSON.stringify({ women: { ...res.w, ex: res.w.ex.length }, men: { ...res.m, ex: res.m.ex.length }, missing: res.missing.length }));
