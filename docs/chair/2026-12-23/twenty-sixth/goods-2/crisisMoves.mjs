// GOODS 2: WHAT A CRISIS MOVES ON SERVICES, and what taking it out again leaves.
//   node docs/chair/2026-12-23/twenty-sixth/goods-2/crisisMoves.mjs [seeds per size] [part] [parts]
// For each size and seed the settlement is forged with no crisis, each of the fifteen crises is added by the change's own door and taken out again.
// It prints per crisis: the entries that moved, how many of them moved on their own bound, on none of their own, and how many did not come back.
// `swapped`: settlements where the working gave the crisis's government a house of its own, which the record does not take, while its
// services do (STATE, FOR THE CHAIR); they are counted apart and in no other column.
// Run in parts side by side (part 0 of 4, 1 of 4, ...).
import { resolve } from 'node:path';
const imp = (p) => import(resolve(process.cwd(), p));
await (await imp('scripts/audit/soak-review/corpus.mjs')).ensureLaws();
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { birthConfig } = await imp('src/domain/density/densityCreateBoundary.js');
const { STRESS_TYPE_MAP } = await imp('src/data/stressTypes.js');
const { addCrisis, removeCrisis } = await imp('src/domain/townEdit/houseCrisis.js');
const { servicesMoved, entriesOf } = await imp('tests/helpers/serviceBounds.js').catch(() => ({}));
const [seeds = 1, part = 0, parts = 1] = process.argv.slice(2).map(Number);
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const CRISES = Object.keys(STRESS_TYPE_MAP);
const copy = (v) => JSON.parse(JSON.stringify(v));
const table = Object.fromEntries(CRISES.map((c) => [c, { towns: 0, swapped: 0, entries: 0, moved: 0, own: 0, other: 0, notBack: 0 }]));
const others = [];
let at = 0;
for (let n = 0; n < seeds; n++) for (const settType of TIERS) for (const type of CRISES) {
  if (at++ % parts !== part) continue;
  const seed = `goods-2-rolls-${n}`;
  const town = copy(generateSettlementPipeline(birthConfig({ settType, selectedStressesRandom: false, selectedStresses: [] }), null, { seed, customContent: {} }));
  if ((town.config.stressTypes || []).includes(type)) continue;
  const added = addCrisis.apply(copy(town), { kind: 'add-crisis', type });
  if (!added.ok) { others.push(`${settType} ${seed} ${type}: ${added.code}`); continue; }
  const back = removeCrisis.apply(copy(added.settlement), { kind: 'remove-crisis', type });
  const moved = servicesMoved(town, added.settlement);
  const t = table[type];
  const houses = new Set(added.settlement.institutions.map((i) => i.name));
  const strangers = [...entriesOf(added.settlement).values()].filter((e) => !e.institution.startsWith('(') && !houses.has(e.institution));
  if (strangers.length) { t.swapped += 1; others.push(`${settType} ${seed} ${type} SWAPPED: ${[...new Set(strangers.map((e) => e.institution))].join(', ')}`); continue; }
  t.towns += 1; t.entries += entriesOf(town).size; t.moved += moved.length;
  t.own += moved.filter((m) => m.own).length; t.other += moved.filter((m) => !m.own).length;
  for (const m of moved.filter((x) => !x.own)) others.push(`${settType} ${seed} ${type}: ${m.came ? '+' : '-'} ${m.name} (${m.institution}) ${JSON.stringify([m.was, m.is])}`);
  const left = back.ok ? servicesMoved(town, back.settlement) : [{ name: back.code, institution: '' }];
  t.notBack += left.length;
  for (const m of left) others.push(`${settType} ${seed} ${type} BACK: ${m.came ? '+' : '-'} ${m.name} (${m.institution})`);
}
console.table(table);
for (const line of others) console.log(line);
