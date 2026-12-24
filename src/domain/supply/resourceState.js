/**
 * domain/supply/resourceState.js: THE ONE READER OF A RESOURCE'S STATE, for the account of goods and for the pages.
 *
 *   depleted    the record's own depletion list holds it (`resourceSemantics.js :: nativeResourceConditionRecords`);
 *   abundant    else, the maker's own word: the Create page's state map (`nearbyResourcesState`) or a later change
 *               (`resourceEdits.abundant`) says so;
 *   available   else.
 *
 * It reads the config as it stands after every change. Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/supply/resourceState.test.js
 */
import { nativeResourceConditionRecords } from '../resourceSemantics.js';

/** @typedef {'depleted' | 'abundant' | 'available'} ResourceState */

/** @param {any} config @param {string} key @returns {boolean} */
const saidAbundant = (config, key) => config?.nearbyResourcesState?.[key] === 'abundant'
  || (Array.isArray(config?.resourceEdits?.abundant) && config.resourceEdits.abundant.includes(key));

/** The resources that lie near the settlement, in the record's order. @param {any} config @returns {string[]} */
export const resourceKeysOf = (config) => nativeResourceConditionRecords(config).map((r) => r.key);

/** The state of one resource. @param {any} config @param {string} key @returns {ResourceState} */
export function resourceStateOf(config, key) {
  const row = nativeResourceConditionRecords(config).find((r) => r.key === key);
  if (row?.condition === 'depleted') return 'depleted';
  return saidAbundant(config, key) ? 'abundant' : 'available';
}
