// READER 127-5: the twin, pairing against pairing, arm by arm (each arm's output hashed with 127's words masked on both sides).
// usage: node twincmp5.mjs <A.jsonl> <B.jsonl> <gov.json lists> <out.json>
import { readFileSync, writeFileSync } from 'node:fs';
const [A0, B0, OUT] = process.argv.slice(2);
const rd = (f) => new Map(readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)).map((j) => [j.id, j]));
const A = rd(A0), B = rd(B0);
const gov = new Set([...JSON.parse(readFileSync('/home/user/s5/results/rl-line-tip.json', 'utf8')).govList, ...JSON.parse(readFileSync('/home/user/s5/results/rl-line-tip-S.json', 'utf8')).govList]);
const FORM_Q = new Set(['search:Elder Priestess', 'search:priestess', 'search:senior priest', 'search:senior priestess', 'search:chief priestess', 'search:overseer', 'search:granary keeper', 'search:keeper of the sick', 'search:peat-master']);
const res = { towns: 0, govTowns: 0, errors: [], arms: {} };
for (const [id, b] of B) {
  const a = A.get(id); if (!a) { res.errors.push(`${id} missing in A`); continue; }
  if (a.error || b.error) { res.errors.push(`${id}: ${(a.error || '').slice(0, 120)} | ${(b.error || '').slice(0, 120)}`); continue; }
  const g = gov.has(id); res.towns++; if (g) res.govTowns++;
  for (const k of new Set([...Object.keys(a.arms), ...Object.keys(b.arms)])) {
    const x = (res.arms[k] ||= { towns: 0, differ: 0, differGov: 0, ex: [] }); x.towns++;
    if (a.arms[k] !== b.arms[k]) { if (g) x.differGov++; else { x.differ++; if (x.ex.length < 12) x.ex.push(id); } }
  }
}
for (const [k, v] of Object.entries(res.arms)) v.kind = FORM_Q.has(k) ? 'form-query (the intended 127-35 (5) change)' : 'held exact';
writeFileSync(OUT, JSON.stringify(res, null, 1));
const brief = Object.fromEntries(Object.entries(res.arms).map(([k, v]) => [k, `${v.differ}${v.differGov ? `+${v.differGov}gov` : ''}/${v.towns}`]));
console.log(JSON.stringify({ towns: res.towns, govTowns: res.govTowns, errors: res.errors.length, arms: brief }));
