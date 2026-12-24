/**
 * serviceRolls.js: THE ROLLS OF THE SERVICES, EACH ON ITS OWN KEY.
 *
 * Whether a place offers a service is rolled on the settlement's seed, the kind of roll, the house and the entry, and on
 * nothing else. No roll is drawn from the running stream, so none waits on the ones before it: what moves one bound (a crisis,
 * a change of the settlement) moves that service and leaves every other as it was.
 *
 * The kinds: 'service' the catalogue's own roll, 'custom' an authored service, 'criminal' a criminal house's, 'demand' how far
 * the place wants it, 'upkeep' how far the place can pay for it.
 * @enforced-by tests/generators/serviceRolls.test.js
 */
import { getActiveRng } from '../../kernel/rngContext.js';
import { fnv1a32, mix32 } from '../../kernel/proseHash.js';

/** @typedef {'service' | 'custom' | 'criminal' | 'demand' | 'upkeep'} ServiceRollKind */

/**
 * One roll, 0 up to 1: FNV-1a over the key, then the finisher. It consumes no draw. Without a seed it refuses, as every roll of
 * the forge does (`kernel/rngContext.js`): the services of every such place would be the same.
 * @param {string} seed @param {ServiceRollKind} kind @param {unknown} house @param {unknown} name
 * @returns {number}
 */
export function keyedRoll(seed, kind, house, name) {
  if (!seed) throw new Error(`[serviceRolls] "${String(name ?? '')}" was rolled with no seed.`);
  return mix32(fnv1a32(`${seed}|${kind}|${String(house ?? '')}|${String(name ?? '')}`)) / 4294967296;
}

/**
 * The seed the rolls stand on: the settlement's own, else the running stream's; '' where there is neither.
 * @param {unknown} seed @returns {string}
 */
export const serviceRollSeed = (seed) => String(seed || getActiveRng()?.seed || '');
