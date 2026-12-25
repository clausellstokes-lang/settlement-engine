/**
 * round2ConflictPeopleTowns.js: THE SETTLEMENTS OF ROUND 2'S SWEEPS ON CONFLICTS, and what is asked of each of them. A birth takes the forge's
 * own settings (store/configSlice.js :: DEFAULT_CONFIG) with every dial left to chance, one size after another.
 */
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { goalOfQuarrelGone } from '../../../src/domain/townEdit/setQuarrel.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';

export const SIZES = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
/** How many births a size. */
export const PER_SIZE = 10;
const DIALS = Object.freeze({ tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' });

/** @param {any} v @returns {any} */
export const wire = (v) => JSON.parse(JSON.stringify(v));
/** One birth. @param {string} size @param {number} n @returns {Promise<any>} */
export async function born(size, n) {
  await loadGenerationLawPayloads();
  return wire(generateSettlementPipeline({ ...birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: size }), _seatLawVersion: 3 }, null, { seed: `round2-conflicts-${size}-${n}`, customContent: {} }));
}

/** The names of a record's powers. @param {any} s @returns {Set<string>} */
export const powersOf = (s) => new Set((s.powerStructure?.factions ?? []).map((/** @type {any} */ f) => String(f.faction)));
/** The conflicts with a party that is no power of the place, from both homes. @param {any} s @returns {string[]} */
export function staleQuarrels(s) {
  const powers = powersOf(s);
  return [...(s.conflicts ?? []), ...(s.powerStructure?.conflicts ?? [])].filter((c) => !c.parties.every((/** @type {unknown} */ name) => powers.has(String(name)))).map((c) => `${c.parties.join(' / ')}: ${c.issue}`);
}
/** The people whose want speaks of a conflict that stands no more. @param {any} s @returns {string[]} */
export const staleWants = (s) => (s.npcs ?? []).filter((/** @type {any} */ p) => goalOfQuarrelGone(p.goal, s)).map((/** @type {any} */ p) => `${p.name}: ${p.goal?.short}`);
/**
 * The door's own proof, asked of this class's ground: the differences of a step that its list does not hold, among the conflicts, what the
 * record remembers and the wants. @param {any} before @param {any} after @param {any} delta @returns {string[]}
 */
export const unlistedOfConflicts = (before, after, delta) => unlistedDifferences(before, after, delta).map((/** @type {any} */ d) => String(d.at)).filter((at) => /conflicts|townPlaces|\.goal\b/.test(at));
