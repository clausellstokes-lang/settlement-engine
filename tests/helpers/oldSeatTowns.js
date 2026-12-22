/**
 * Places whose government still stood on the list of powers: the save museum, the people's car, and towns forged under the seat law 2.
 */
import { readFileSync } from 'node:fs';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

export const TIERS = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
/** The crisis a seed is forged under: half of them in peace. */
const CRISES = Object.freeze([null, 'under_siege', 'occupied', 'plague_onset', 'wartime', 'succession_void', null, null, null, null]);

/** @param {string} file */
const saves = (file) => JSON.parse(readFileSync(new URL(`../fixtures/${file}`, import.meta.url), 'utf8')).filter((entry) => entry?.settlement);

/** Every stored settlement of the fixtures, by a name. */
export const storedTowns = () => ['legacy-saves/people-car-v1-2026-11-07.json', 'legacy-saves/april-2026-v1.json', 'save-museum/02-v2-draft-2026-06.json', 'save-museum/03-campaign-canon-2026-07.json']
  .flatMap((file) => saves(file).map((entry, i) => ({ name: `${file} ${i}`, settlement: entry.settlement })));

/** One town forged under law 2, as a save would hold it. @param {string} tier @param {number} i @param {number} [law] */
export function forgedTown(tier, i, law = 2) {
  const crisis = CRISES[i % CRISES.length];
  const config = { settType: tier, _seatLawVersion: law, ...(crisis ? { selectedStresses: [crisis], selectedStressesRandom: false, stressTypes: [crisis] } : {}) };
  return JSON.parse(JSON.stringify(generateSettlementPipeline(config, null, { seed: `old-seat-${i}`, customContent: {} })));
}
