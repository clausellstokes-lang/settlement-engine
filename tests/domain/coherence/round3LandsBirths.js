/**
 * round3LandsBirths.js: the births the two sweeps of round 3's lands read (docs/chair/2026-12-26/round-3/lands.md), each as the Forge button sends it with
 * one or two settings chosen: a desert, a high mountain, a coast without a harbour, a crossroads in the hills, a place no road reaches, no magic and
 * much of it, one priority at its end. One seed each, all six sizes.
 */
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';

export const SIZES = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
const BUTTON = Object.freeze({
  settType: 'town', tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', contentProfile: 'grounded', settlementAgeMode: 'auto', settlementAgeYears: 0,
  priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, _randomizePriorities: true, magicExists: true,
  nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true,
  customInstitutions: [], customResources: [], customTradeRoutes: [],
});
const one = (/** @type {Record<string, unknown>} */ setting) => ({ _randomizePriorities: false, ...setting });
/** @type {Readonly<Record<string, Record<string, unknown>>>} */
export const FIELDS = Object.freeze({
  desertCutOff: { terrainOverride: 'desert', tradeRouteAccess: 'isolated' }, desertRoad: { terrainOverride: 'desert', tradeRouteAccess: 'road' },
  mountainCutOff: { terrainOverride: 'mountain', tradeRouteAccess: 'isolated' }, pass: { terrainOverride: 'mountain', tradeRouteAccess: 'mountain_pass' },
  coastByRoad: { terrainOverride: 'coastal', tradeRouteAccess: 'road' }, port: { terrainOverride: 'coastal', tradeRouteAccess: 'port' },
  hillCrossroads: { terrainOverride: 'hills', tradeRouteAccess: 'crossroads' }, forestCutOff: { terrainOverride: 'forest', tradeRouteAccess: 'isolated' },
  noMagic: { magicExists: false, priorityMagic: 0 }, muchMagic: one({ priorityMagic: 95 }), poor: one({ priorityEconomy: 5 }), crooked: one({ priorityCriminal: 95 }),
});

/**
 * One birth of each field at each size. @param {string} word a word of the seed, so that two sweeps read other settlements
 * @param {ReadonlyArray<string>} [fields] @returns {Promise<Array<{ key: string, field: string, s: any }>>}
 */
export async function landBirths(word, fields = Object.keys(FIELDS)) {
  await loadGenerationLawPayloads();
  return fields.flatMap((field) => SIZES.map((settType) => {
    const key = `r3l-${word}-${field}-${settType}`;
    const s = /** @type {any} */ (generateSettlementPipeline(birthConfig({ ...BUTTON, settType, ...FIELDS[field] }), null, { seed: key, customContent: {} }));
    return { key, field, s: { ...s, id: key } };
  }));
}
