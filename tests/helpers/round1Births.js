/**
 * round1Births.js: births as the forge's button sends them, for the sweeps of round 1: every size, every people, land, road, threat and age the
 * button draws, a crisis where one is asked for. One seed each, so a sweep reads the same settlements every time.
 */
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';

export const SIZES = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
const BUTTON = Object.freeze({
  tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', contentProfile: 'grounded',
  settlementAgeMode: 'auto', settlementAgeYears: 0, priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50,
  priorityCriminal: 50, _randomizePriorities: true, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null,
  nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true,
  customInstitutions: [], customResources: [], customTradeRoutes: [],
});

/** One birth. @param {string} settType @param {string} seed @param {Record<string, unknown>} [more] @returns {Record<string, any>} */
export const bornAs = (settType, seed, more = {}) => generateSettlementPipeline(birthConfig({ settType, ...structuredClone(BUTTON), ...more }), null, { seed, customContent: {} });
/** The same under a crisis the maker chose. @param {string} settType @param {string} seed @param {string} crisis @param {Record<string, unknown>} [more] */
export const bornUnder = (settType, seed, crisis, more = {}) => bornAs(settType, seed, { selectedStresses: [crisis], selectedStressesRandom: false, ...more });

/** `each` births of every size, their seeds numbered from 1. @param {number} each @param {string} [name] @param {Record<string, unknown>} [more] @returns {Promise<Array<Record<string, any>>>} */
export async function birthsOfEverySize(each, name = 'v', more = {}) {
  await loadGenerationLawPayloads();
  return Array.from({ length: each }, (_, i) => SIZES.map((size) => bornAs(size, `${name}-${size}-${i + 1}`, more))).flat();
}
export { loadGenerationLawPayloads };
