/**
 * tests/helpers/forgedForPrices.js: a town forged for the price tests, and the questions they all ask of its services.
 */
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

/** @param {string} [seed] @param {Record<string, unknown>} [dials] @returns {Promise<any>} */
export async function forgedTown(seed = 'goods3-town-0', dials = {}) {
  await loadGenerationLawPayloads();
  const config = birthConfig({ settType: 'town', selectedStresses: [], selectedStressesRandom: false, ...dials });
  return JSON.parse(JSON.stringify(generateSettlementPipeline(config, null, { seed, customContent: {} })));
}

/** Every stored row of the services. @param {any} town @returns {any[]} */
export const storedRows = (town) => Object.values(town.availableServices || {}).flat().filter((r) => r && typeof r === 'object');
