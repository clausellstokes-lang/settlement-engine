/** round2PersonsBirths.js: births as the Forge button sends them, for the sweeps of round 2, persons (`round2Persons.js` says what cannot stand together). */
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig } from '../../src/domain/density/densityCreateBoundary.js';

/** What the Forge button sends where a maker touches nothing. */
const BUTTON = Object.freeze({
  tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', contentProfile: 'grounded', settlementAgeMode: 'auto', settlementAgeYears: 0,
  priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, _randomizePriorities: true, magicExists: true,
  nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true,
  customInstitutions: [], customResources: [], customTradeRoutes: [],
});
export const SIZES = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
/** @param {string} seed @param {string} settType @param {string | null} [crisis] */
export const bornAsTheButtonDoes = (seed, settType, crisis = null) => generateSettlementPipeline(
  birthConfig({ ...BUTTON, settType, ...(crisis ? { selectedStresses: [crisis], selectedStressesRandom: false } : {}) }), null, { seed, customContent: {} });
