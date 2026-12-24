/**
 * tests/helpers/forgedForPrices.js: a town forged for the price tests, and the questions they all ask of its services.
 */
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { FORTUNE_LAW_CONFIG_KEY, SIZE_RELATIVE_FORTUNE_LAW_VERSION } from '../../src/domain/fortune/fortuneLaw.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

/** @param {string} [seed] @param {Record<string, unknown>} [dials] @returns {Promise<any>} */
export async function forgedTown(seed = 'goods3-town-0', dials = {}) {
  await loadGenerationLawPayloads();
  const config = birthConfig({ settType: 'town', selectedStresses: [], selectedStressesRandom: false, ...dials });
  return JSON.parse(JSON.stringify(generateSettlementPipeline(config, null, { seed, customContent: {} })));
}

/** The same record as one of the law before, which states no price whatever its rows store. @param {any} town @returns {any} */
export function ofTheLawBefore(town) {
  const s = JSON.parse(JSON.stringify(town));
  for (const bag of [s.config, s._config]) if (bag) bag[FORTUNE_LAW_CONFIG_KEY] = SIZE_RELATIVE_FORTUNE_LAW_VERSION;
  return s;
}

/** Every stored row of the services. @param {any} town @returns {any[]} */
export const storedRows = (town) => Object.values(town.availableServices || {}).flat().filter((r) => r && typeof r === 'object');
