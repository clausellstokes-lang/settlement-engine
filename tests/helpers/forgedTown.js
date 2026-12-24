/** tests/helpers/forgedTown.js: A SETTLEMENT AS THE SITE FORGES ONE NOW (CHRONICLE 2's cases). */
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

/** @param {string} settType @param {string} seed @param {string[]} [crises] */
export async function forged(settType, seed, crises = []) {
  await loadGenerationLawPayloads();
  return JSON.parse(JSON.stringify(generateSettlementPipeline({ ...birthConfig({ settType, selectedStressesRandom: false, selectedStresses: crises }), _seatLawVersion: 3 }, null, { seed, customContent: {} })));
}
