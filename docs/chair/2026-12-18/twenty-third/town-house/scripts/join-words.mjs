// TOWN HOUSE 2: the measure of the chair's word of 23:45 UTC, point (3) (d). Not a gate.
// Removes every institution with a made person on the fourteen towns and one forged town of each size; for each
// removal whose battery finds new words, prints the goals dealt again, the lines listed, and each line's place. Then
// counts, on the 120 forged towns of (H0)'s sample, the towns that carry each of the three findings as forged.
// Run: node docs/chair/2026-12-18/twenty-third/town-house/scripts/join-words.mjs
import { resolve } from 'node:path';
const imp = (p) => import(resolve(process.cwd(), p));
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { applyTownChange } = await imp('src/domain/townEdit/door.js');
const { madePeopleOf } = await imp('src/domain/townEdit/houseRemove.js');
const { recordBatteryFindings } = await imp('src/generators/recordBatteryFindings.js');
const { TOWN_SPECS } = await imp('tests/domain/townEdit/townEditTowns.js');
const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const forge = (config, seed) => generateSettlementPipeline(config, null, { seed, customContent: {} });
const towns = [...TOWN_SPECS.map((s) => ({ label: s.label, settlement: forge(s.config, s.seed) })),
  ...SIZES.map((settType) => ({ label: `${settType}/forged`, settlement: forge({ settType }, `town-house-h0-${settType}`) }))];
const WORDS = /without a/;
let removals = 0;
for (const t of towns) {
  const s = t.settlement;
  for (const i of s.institutions.filter((x) => madePeopleOf(s, x.name).length)) {
    removals += 1;
    const r = applyTownChange({ id: 'm', settlement: structuredClone(s) }, { kind: 'remove-institution', name: i.name });
    if (!r.ok) { console.log(`${t.label} | ${i.name} | refused ${r.code}`); continue; }
    const dealt = r.delta.filter((l) => l.cause === 'goal_names_gone').length;
    const listed = r.left.filter((l) => l.cause === 'words_name_gone');
    const seat = r.left.filter((l) => l.cause === 'seat_empty').length;
    if (dealt || listed.length || seat) {
      console.log(`${t.label} | ${i.name} | goals dealt again ${dealt} | listed ${listed.length} | seat_empty ${seat}`);
      for (const l of listed) console.log(`    ${l.where.replace(/^battery\./, '')} | ${l.thing.kind}`);
    }
  }
}
console.log(`removals ${removals}`);
const tally = { 'garrison without a garrison': 0, 'soldiers without a garrison or a hired company': 0, 'hospital without a hospital': 0 };
for (let n = 0; n < 120; n += 1) {
  const s = forge({ settType: SIZES[n % 6] }, `town-house-h0-sample-${n}`);
  const found = new Set(recordBatteryFindings(s).map((f) => String(f.detail)).filter((d) => WORDS.test(d)));
  for (const k of Object.keys(tally)) if (found.has(k)) tally[k] += 1;
}
console.log(`forged 120: ${JSON.stringify(tally)}`);
