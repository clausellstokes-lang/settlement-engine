// READER 127-5: the hand-over and the heal, line against tip (masked): the heal's outcome per holder, and every site's written roles.
// usage: node handcmp5.mjs <line.jsonl> <tip.jsonl> <holders5.json> <out.json>
import { readFileSync, writeFileSync } from 'node:fs';
import { mask127 } from './mask5.mjs';
const [L, T, HOLD, OUT] = process.argv.slice(2);
const rd = (f) => new Map(readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)).map((j) => [j.id, j]));
const A = rd(L), B = rd(T); const H = new Map(JSON.parse(readFileSync(HOLD, 'utf8')).map((h) => [h.id, h]));
const res = { holders: 0, errors: [], heal: { w: { linked: 0, woundAfterKill: 0, healedLine: 0, healedTip: 0, stayLine: 0, stayTip: 0 }, m: { linked: 0, woundAfterKill: 0, healedLine: 0, healedTip: 0, stayLine: 0, stayTip: 0 } }, sites: { equal: 0, differ: 0, ex: [] }, stampLine: [], stampTip: [], tipRoles: {} };
for (const [id, b] of B) {
  const a = A.get(id); const h = H.get(id); if (!a || !h) continue; res.holders++;
  if (a.error || b.error) { res.errors.push(`${id}: ${a.error || ''} ${b.error || ''}`.slice(0, 300)); continue; }
  const r = res.heal[h.woman ? 'w' : 'm'];
  if (b.heal && !b.heal.veto) {
    r.linked++; if ((b.heal.woundsAfterKill || []).length) r.woundAfterKill++;
    const healed = (x) => x.heal && Array.isArray(x.heal.woundsAfterFill) && x.heal.woundsAfterFill.length < (x.heal.woundsAfterKill || []).length;
    if (healed(a)) r.healedLine++; else r.stayLine++; if (healed(b)) r.healedTip++; else r.stayTip++;
    if (res.stampTip.length < 6) { res.stampLine.push(`${id}: ${JSON.stringify(a.heal.woundsAfterKill)}`); res.stampTip.push(`${id}: ${JSON.stringify(b.heal.woundsAfterKill)}`); }
  }
  const strip = (x) => { const y = JSON.parse(JSON.stringify(x)); delete y.file; delete y.written; delete y.ms; return mask127(JSON.stringify(y)); };
  if (strip(a) === strip(b)) res.sites.equal++; else { res.sites.differ++; if (res.sites.ex.length < 8) { const x = strip(a), y = strip(b); let i = 0; while (i < x.length && x[i] === y[i]) i++; res.sites.ex.push(`${id}: ...${x.slice(Math.max(0, i - 120), i + 120)} || ...${y.slice(Math.max(0, i - 120), i + 120)}`); } }
  for (const s of b.site1 || []) for (const m of s.moved || []) { const k = m.replace(/^.*-> role /, ''); res.tipRoles[`site1 ${k}`] = (res.tipRoles[`site1 ${k}`] || 0) + 1; }
  if (b.site2?.successor) { const k = `site2 ${b.site2.successor.role}`; res.tipRoles[k] = (res.tipRoles[k] || 0) + 1; }
  for (const k2 of ['toMan', 'toWoman']) { const x = b.site3?.[k2]; if (x?.assign?.receiver) { const k = `site3 ${k2} ${x.assign.receiver.replace(/^.*role /, '')}`; res.tipRoles[k] = (res.tipRoles[k] || 0) + 1; } }
}
writeFileSync(OUT, JSON.stringify(res, null, 1));
console.log(JSON.stringify({ holders: res.holders, errors: res.errors.length, heal: res.heal, sites: { equal: res.sites.equal, differ: res.sites.differ }, tipRoles: res.tipRoles }));
