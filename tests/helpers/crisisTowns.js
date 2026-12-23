/**
 * tests/helpers/crisisTowns.js: settlements forged in a crisis on the real road, for the cases of the reader's face that read what the houses
 * gave in it (`powerStructure.crisisMoves`) and which of them hold back (`crisisHolds`).
 */
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';

export { loadGenerationLawPayloads };
const clone = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));

/** @param {string|string[]} crisis one, or several at once @param {string} settType @param {string|number} seed @returns {any} */
export const crisisTown = (crisis, settType = 'town', seed = 0) => clone(generateSettlementPipeline(
  { ...birthConfig({ settType, selectedStresses: [crisis].flat(), selectedStressesRandom: false }), _seatLawVersion: 3 }, null, { seed: `crisis-reader-${settType}-${seed}`, customContent: {} }));

/** The first of the seeds whose settlement holds what is asked. @param {string|string[]} crisis @param {(s: any) => boolean} asked @param {string} [settType] @returns {any} */
export function crisisTownWith(crisis, asked, settType = 'town') {
  for (let n = 0; n < 24; n += 1) {
    const s = crisisTown(crisis, settType, n);
    if (asked(s)) return s;
  }
  throw new Error(`no settlement in ${crisis} holds what is asked`);
}

export const movesOf = (/** @type {any} */ s) => s.powerStructure?.crisisMoves ?? [];
