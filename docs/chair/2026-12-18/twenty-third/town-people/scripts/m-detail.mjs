// TOWN PEOPLE 3, A1's table: run from the repository root: node docs/chair/2026-12-18/twenty-third/town-people/scripts/m-detail.mjs
// Every line a born card carries, against what an added person carries, on the fourteen towns. A field is a card's
// top key, and for a key holding an object, each of its own keys (`presentation.behaviour`). A field is CARRIED where
// its value is neither absent, null, an empty string, an empty list nor an empty object; `memberships[].rank` is a rank
// written on any of the card's memberships.
import { resolve } from 'node:path';
const imp = (p) => import(resolve(process.cwd(), p));
const { forgeTowns } = await imp('tests/domain/townEdit/townEditTowns.js');
const { applyTownChange } = await imp('src/domain/townEdit/door.js');

const carried = (v) => !(v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0)
  || (typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 0));
function fieldsOf(card) {
  const out = new Set();
  for (const [k, v] of Object.entries(card || {})) {
    if (!carried(v)) continue;
    out.add(k);
    if (v && typeof v === 'object' && !Array.isArray(v)) for (const [k2, v2] of Object.entries(v)) if (carried(v2)) out.add(`${k}.${k2}`);
  }
  // inside the list of memberships: a rank written on any of them
  if (Array.isArray(card?.memberships) && card.memberships.some((m) => Number.isInteger(m?.rank))) out.add('memberships[].rank');
  return out;
}
const rows = new Map();
const row = (f) => { if (!rows.has(f)) rows.set(f, { bornFaces: 0, bornLoose: 0, addHouse: 0, addLoose: 0 }); return rows.get(f); };
let bornFaces = 0, bornLoose = 0, adds = 0;
for (const t of forgeTowns()) {
  const s = t.settlement;
  for (const p of s.npcs) {
    const face = p.institution?.kind === 'house';
    face ? bornFaces++ : bornLoose++;
    for (const f of fieldsOf(p)) row(f)[face ? 'bornFaces' : 'bornLoose']++;
  }
  const house = s.institutions.find((i) => s.npcs.some((n) => n.institution?.kind === 'house' && n.institution.key === i.name));
  const role = s.npcs.find((n) => n.institution?.key === house.name).institution.title;
  for (const [what, change] of [['addHouse', { kind: 'add-person', role, institution: house.name }], ['addLoose', { kind: 'add-person', role: 'the fishmonger', institution: null }]]) {
    const r = applyTownChange({ id: 'x', settlement: s }, change);
    if (!r.ok) throw new Error(`${t.label}: ${r.code}`);
    const card = r.town.settlement.npcs.find((n) => n.id === r.delta[0].thing.id);
    for (const f of fieldsOf(card)) row(f)[what]++;
  }
  adds++;
}
console.log(`born faces of an institution: ${bornFaces}; born people with none: ${bornLoose}; adds of each kind: ${adds}`);
console.log('| field | born faces carrying | born, no institution, carrying | added face carrying | added, no institution, carrying |');
console.log('|---|---|---|---|---|');
for (const [f, r] of [...rows.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
  console.log(`| \`${f}\` | ${r.bornFaces} | ${r.bornLoose} | ${r.addHouse} | ${r.addLoose} |`);
}
