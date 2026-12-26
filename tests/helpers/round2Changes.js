/**
 * round2Changes.js: settlements forged as the forge button sends them, and one change of each kind a maker can make, through the one door (the
 * chair's round 2, 2026-12-25: a cure and its sweep hold at a birth and after a change).
 */
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { standingDefenseForces } from '../../src/domain/institutions/defenseInstitutionBuckets.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { rulerChoicesOf } from '../../src/domain/townEdit/rulerChoose.js';
import { governmentChoicesOf } from '../../src/domain/townEdit/governmentChoose.js';

export const SIZES = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
const BUTTON = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', contentProfile: 'grounded', settlementAgeMode: 'auto', settlementAgeYears: 0,
  priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, _randomizePriorities: true, magicExists: true, nearbyResourcesRandom: true,
  nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customInstitutions: [], customResources: [], customTradeRoutes: [] };

export const ready = loadGenerationLawPayloads;
/** @param {string} settType @param {string} seed @param {string} [crisis] @param {object} [more] @returns {any} */
export const birth = (settType, seed, crisis, more = {}) => generateSettlementPipeline(birthConfig({ ...BUTTON, settType, ...more,
  ...(crisis ? { selectedStresses: [crisis], selectedStressesRandom: false } : {}) }), null, { seed, customContent: {} });

/**
 * A settlement whose garrison, watch and militia are taken out one by one, as a maker takes them out: what is left is a hired company, or a charter hall, or nobody.
 * @param {any} settlement @param {ReadonlyArray<'garrison' | 'watch' | 'militia' | 'mercenary'>} [sorts] @returns {any}
 */
export function withoutItsForce(settlement, sorts = ['garrison', 'watch', 'militia']) {
  let row = { id: 'save-1', settlement };
  for (let i = 0; i < 9; i += 1) {
    const stands = standingDefenseForces(row.settlement), name = sorts.flatMap((k) => stands[k].names)[0];
    const answer = name ? applyTownChange(row, { kind: 'remove-institution', name }) : null;
    if (!answer?.ok) break;
    row = answer.town;
  }
  return row.settlement;
}

const labelOf = (row) => (typeof row === 'string' ? row : row?.label || row?.name);
const house = (re) => (s) => { const name = (s.institutions || []).map((i) => i.name).find((n) => re.test(n)); return name && { kind: 'remove-institution', name }; };
const bought = (re) => (s) => { const label = (s.economicState?.primaryImports || []).map(labelOf).find((n) => re.test(n)); return label && { kind: 'remove-import', label }; };
const other = (rows) => rows.filter((r) => !r.on).at(-1)?.id;
const crisis = (type) => (s) => (JSON.stringify(s.stress ?? []).includes(`"${type}"`) ? null : { kind: 'add-crisis', type });
/** Each kind of change, for a settlement as it stands; null where there is nothing of the kind to change. @type {Readonly<Record<string, (s: any) => any>>} */
export const CHANGES = Object.freeze({
  'an import of iron, arms or horses taken off': bought(/iron|arms|weapon|horse/i),
  'the watch taken out': house(/watch|garrison|barracks|militia/i),
  'a siege laid': crisis('under_siege'),
  'an occupation laid': crisis('occupied'),
  'a famine laid': crisis('famine'),
  'another ruler': (s) => { const power = other(rulerChoicesOf(s)); return power && { kind: 'choose-ruler', power }; },
  'another government': (s) => { const name = other(governmentChoicesOf(s)); return name && { kind: 'choose-government', name }; },
  'the church taken out': house(/church|temple|shrine|chapel|cathedral/i),
  'the road cut': (s) => (s.config?.tradeRouteAccess === 'isolated' ? null : { kind: 'change-place', route: 'isolated' }),
  'another size': (s) => ({ kind: 'change-place', ...(s.tier === 'village' ? { size: 'town', population: 2200 } : { size: 'village', population: 380 }) }),
  'a ground worked out': (s) => { const key = s.config?.nearbyResources?.[0]; return key && { kind: 'change-resource', key, state: 'depleted' }; },
});
/** @param {any} settlement @param {string} kind @returns {any} the settlement after the change, or null where the change is not to be made here */
export function changed(settlement, kind) {
  const change = CHANGES[kind](settlement);
  const answer = change ? applyTownChange({ id: 'save-1', settlement }, change) : null;
  return answer?.ok ? answer.town.settlement : null;
}
