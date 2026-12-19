// TOWN FIT 3, THE MEASURE OF THE KINDS TO COME, CRISES (d): what a crisis writes on people and on institutions. The same
// working as k-crisis.mjs, the roster and the land held, but THE PEOPLE AND TIES DEALT AGAIN BY THE FORGE, once with the
// crises as held and once with one more: the people's fields and the institutions' fields that come back different.
// Run: node docs/chair/2026-12-18/twenty-third/town-fit/scripts/k-people.mjs
import { AMEND_TOWNS, forge, work, entriesOf, shapeOf, tally } from './kinds-lib.mjs';
import { crisisFit } from '../../../../../../src/domain/townEdit/crisisFit.js';
import { buildStressEntry } from '../../../../../../src/generators/stressGenerator.js';
import { STRESS_TYPE_MAP } from '../../../../../../src/data/stressTypes.js';
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const fields = [], inst = [], counts = [];
for (const [i, t] of AMEND_TOWNS.entries()) {
  const r = forge(t);
  const held = entriesOf(r.stress);
  const types = held.map((e) => e.type);
  const fits = Object.keys(STRESS_TYPE_MAP).filter((k) => k !== 'wartime' && !types.includes(k) && crisisFit(r, k).fits);
  const plusType = fits[i % fits.length];
  const entry = { ...buildStressEntry('', plusType, STRESS_TYPE_MAP[plusType]), source: 'forced', forcedByConfig: true };
  const a = work(r, { holdPeople: false });
  const b = work(r, { holdPeople: false, stress: shapeOf([...held, entry]) });
  const byId = new Map(a.npcs.map((n) => [n.id, n]));
  let changedPeople = 0;
  for (const n of b.npcs) {
    const o = byId.get(n.id);
    if (!o) { fields.push('(a person not in the other)'); continue; }
    const ks = [...new Set([...Object.keys(o), ...Object.keys(n)])].filter((k) => !same(o[k], n[k]));
    if (ks.length) changedPeople++;
    fields.push(...ks);
  }
  for (const x of b.institutions) {
    const o = a.institutions.find((y) => y.name === x.name);
    if (!o) { inst.push('(an institution not in the other)'); continue; }
    inst.push(...[...new Set([...Object.keys(o), ...Object.keys(x)])].filter((k) => !same(o[k], x[k])));
  }
  counts.push(`${i}:${plusType} people ${a.npcs.length}->${b.npcs.length} changed ${changedPeople} temp ${b.npcs.filter((n) => n.temporary).length} ties ${a.relationships.length}->${b.relationships.length} tiesSame ${same(a.relationships, b.relationships)}`);
}
console.log(counts.join('\n'));
console.log('PEOPLE FIELDS (count of people, all towns):', JSON.stringify(tally(fields)));
console.log('INSTITUTION FIELDS:', JSON.stringify(tally(inst)));
