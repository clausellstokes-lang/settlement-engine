/**
 * buttonBirths.js: BIRTHS AS THE FORGE BUTTON SENDS THEM where a maker touches nothing, every size, and one under each crisis a maker may
 * choose. A config with nothing but a size comes out on plains, by a road and under the same threat every time, and proves little.
 */
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig } from '../../src/domain/density/densityCreateBoundary.js';

const BUTTON = Object.freeze({
  tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', contentProfile: 'grounded', settlementAgeMode: 'auto', settlementAgeYears: 0,
  priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, _randomizePriorities: true, magicExists: true,
  nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true,
  customInstitutions: [], customResources: [], customTradeRoutes: [],
});
export const SIZES = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
export const CRISES = Object.freeze(['under_siege', 'famine', 'occupied', 'politically_fractured', 'indebted', 'recently_betrayed', 'infiltrated', 'plague_onset', 'succession_void', 'monster_pressure', 'insurgency', 'mass_migration', 'wartime', 'religious_conversion', 'slave_revolt']);

/** @param {string} prefix each seed's first part @param {number} perSize @param {(seed: string, settlement: any) => void} read the births' laws must be loaded before */
export function forgeAsTheButton(prefix, perSize, read) {
  const forge = (/** @type {string} */ seed, /** @type {Record<string, unknown>} */ asked) => read(seed, generateSettlementPipeline(birthConfig({ ...BUTTON, ...asked }), null, { seed, customContent: {} }));
  for (const settType of SIZES) for (let i = 1; i <= perSize; i += 1) forge(`${prefix}-${settType}-${i}`, { settType });
  CRISES.forEach((crisis, i) => forge(`${prefix}-${crisis}`, { settType: ['village', 'town', 'city'][i % 3], selectedStresses: [crisis], selectedStressesRandom: false }));
}
