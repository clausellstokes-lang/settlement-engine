// node --experimental-import-meta-resolve docs/chair/2026-12-26/round-3/crises.mjs <tree> <out folder outside the tree> [key]
// Sixteen settlements under one crisis or two, forged as the forge button sends them; twelve of them then changed through the one door.
// Writes <out>/before/<key>.json and <out>/after/<key>.json; print either with ../../2026-12-25/slips/FORGE-AND-PRINT.md (keep the settlement's own id).
import { mkdirSync, writeFileSync } from 'node:fs';
const [T, OUT, ONLY] = process.argv.slice(2);
for (const d of ['before', 'after']) mkdirSync(`${OUT}/${d}`, { recursive: true });
const { birthConfig, loadGenerationLawPayloads } = await import(T + '/src/domain/density/densityCreateBoundary.js'); await loadGenerationLawPayloads();
const { generateSettlementPipeline } = await import(T + '/src/generators/generateSettlementPipeline.js');
const { applyTownChange } = await import(T + '/src/domain/townEdit/door.js');
const BUTTON = { settType: 'town', tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', contentProfile: 'grounded', settlementAgeMode: 'auto', settlementAgeYears: 0, priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, _randomizePriorities: true, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customInstitutions: [], customResources: [], customTradeRoutes: [] };
const at = (settType, stresses) => ({ ...BUTTON, settType, selectedStresses: stresses, selectedStressesRandom: false });
const on = (type) => ({ kind: 'add-crisis', type }), off = (type) => ({ kind: 'remove-crisis', type });
const LIST = [
  ['01-betrayed-small', 'hamlet', ['recently_betrayed'], on('infiltrated')],
  ['02-betrayed-large', 'city', [], on('recently_betrayed')],
  ['03-infiltrated-small', 'village', [], on('infiltrated')],
  ['04-infiltrated-large', 'city', ['infiltrated'], off('infiltrated')],
  ['05-insurgency-small', 'village', ['insurgency'], on('occupied')],
  ['06-insurgency-large', 'metropolis', ['insurgency']],
  ['07-revolt-small', 'town', ['slave_revolt']],
  ['08-revolt-large', 'city', [], on('slave_revolt')],
  ['09-wartime-small', 'thorp', ['wartime'], on('famine')],
  ['10-wartime-large', 'city', ['wartime']],
  ['11-siege-famine', 'town', ['under_siege', 'famine'], off('under_siege')],
  ['12-occupied-plague', 'city', ['occupied'], on('plague_onset')],
  ['13-succession-debt', 'town', ['succession_void', 'indebted'], off('succession_void')],
  ['14-migration-famine', 'town', ['mass_migration', 'famine']],
  ['15-monster-siege', 'village', ['monster_pressure'], on('under_siege')],
  ['16-plague-famine', 'village', ['plague_onset', 'famine'], off('famine')],
];
for (const [key, size, st, ...changes] of LIST) {
  if (ONLY && ONLY !== key) continue;
  const born = generateSettlementPipeline(birthConfig(at(size, st)), null, { seed: `round-3-${key}`, customContent: {} });
  born.id = `r3-${key}`; let row = { id: born.id, settlement: born }; const told = [];
  for (const change of changes) { const r = applyTownChange(row, change); if (r.ok) row = r.town; told.push(`${change.kind} ${change.type} ${r.ok ? `(${r.delta.length} lines)` : `refused ${r.code}`}`); }
  writeFileSync(`${OUT}/before/${key}.json`, JSON.stringify(born)); if (changes.length) writeFileSync(`${OUT}/after/${key}.json`, JSON.stringify(row.settlement));
  console.log(key, '|', told.join('; '));
}
