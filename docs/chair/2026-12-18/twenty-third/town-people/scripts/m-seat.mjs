// TOWN PEOPLE 1, R-7's measure: run from the repository root: node docs/chair/2026-12-18/twenty-third/town-people/scripts/m-seat.mjs
// On the fourteen towns, the seat's holder removed (the card, the ties from and to them, and the ranks below them in each
// power closed up by one, R-6): who the seat's readers then read.
import { resolve } from 'node:path';
const imp = (p) => import(resolve(process.cwd(), p));
const { forgeTowns } = await imp('tests/domain/townEdit/townEditTowns.js');
const { seatCandidatesOf } = await imp('src/domain/dossier/seatHolder.js');
const { isSeatVacant, seatKeeperOf } = await imp('src/domain/people/seatKeeper.js');
const { governingFactionOf, nameOf } = await imp('src/domain/rulingPower.js');
const rows = [];
for (const t of forgeTowns()) {
  const s = t.settlement;
  const holder = seatCandidatesOf(s)[0];
  if (!holder) { rows.push([t.label, '(none)', '', '', '']); continue; }
  const gov = nameOf(governingFactionOf(s));
  const after = structuredClone(s);
  after.npcs = after.npcs.filter((n) => n.id !== holder.id).map((n) => ({
    ...n,
    memberships: (n.memberships || []).map((m) => {
      const was = (holder.memberships || []).find((h) => h.power === m.power);
      return was && typeof was.rank === 'number' && typeof m.rank === 'number' && m.rank > was.rank ? { ...m, rank: m.rank - 1 } : m;
    }),
  }));
  after.relationships = after.relationships.filter((r) => r.from !== holder.id && r.to !== holder.id);
  const next = seatCandidatesOf(after)[0];
  const how = next ? (next.memberships || []).some((m) => m.power === gov && m.rank === 1) ? 'the power\'s next first' : 'a member with a seat title' : 'no one';
  rows.push([t.label, `${holder.title} (rank ${(holder.memberships || []).find((m) => m.power === gov)?.rank ?? '-'})`, next ? next.title : '', how, `${isSeatVacant(after)}/${!!seatKeeperOf(after)}`]);
}
console.log('| town | holder removed | the readers read next | how | vacant modifier / keeper |');
console.log('|---|---|---|---|---|');
for (const r of rows) console.log(`| ${r.join(' | ')} |`);
