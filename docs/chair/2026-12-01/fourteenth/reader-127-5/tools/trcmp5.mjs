// READER 127-5: the title-role reroll, tip against the LINE, person by person and seed for seed.
// usage: node trcmp5.mjs <line.jsonl> <tip.jsonl> <out.json>
import { readFileSync, writeFileSync } from 'node:fs';
const [L, T, OUT] = process.argv.slice(2);
const rd = (f) => new Map(readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)).map((j) => [`${j.id}|${j.personId}`, j]));
const A = rd(L), B = rd(T);
const res = { people: 0, seeds: 0, dupLine: 0, dupTip: 0, worseTowns: [], betterTowns: [], structDiffer: 0, maskedDiffer: 0, errors: 0, byFace: {}, ex: [] };
for (const [k, b] of B) {
  const a = A.get(k); if (!a) continue; res.people++;
  let dl = 0, dt = 0; const f = (res.byFace[b.face] ||= { people: 0, dupLine: 0, dupTip: 0 }); f.people++;
  b.seeds.forEach((sb, i) => { const sa = a.seeds[i]; res.seeds++; if (sa.error || sb.error) { res.errors++; return; }
    if (sa.dup) dl++; if (sb.dup) dt++;
    const st = (x) => JSON.stringify([x.house, x.at, x.herId]);
    if (st(sa) !== st(sb)) { res.structDiffer++; if (res.ex.length < 10) res.ex.push(`${k} s${sb.s}: line ${st(sa)} | tip ${st(sb)}`); }
    if (sa.masked !== sb.masked) { res.maskedDiffer++; if (res.ex.length < 10) res.ex.push(`${k} s${sb.s}: masked differs`); } });
  res.dupLine += dl; res.dupTip += dt; f.dupLine += dl; f.dupTip += dt;
  if (dt > dl) res.worseTowns.push(`${k} ${dl}->${dt}`); if (dt < dl) res.betterTowns.push(`${k} ${dl}->${dt}`);
}
writeFileSync(OUT, JSON.stringify(res, null, 1));
console.log(JSON.stringify({ ...res, worseTowns: res.worseTowns.length, betterTowns: res.betterTowns.length, ex: res.ex.length }));
