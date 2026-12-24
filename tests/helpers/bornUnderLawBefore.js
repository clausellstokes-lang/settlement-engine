/**
 * tests/helpers/bornUnderLawBefore.js: a birth under the law that stood before the account of goods (law 2, 2026-12-24).
 *
 * A case that shows a line of the page on a settlement picked by its seed (a workshop short of wool, a village that sells nothing) loses its
 * example when the law of new settlements moves what that seed sells, lacks or earns. Settlements of the law before stand in many libraries, and
 * the page still has to tell them so: the seeds a file NAMES are born as they were. Every other seed of the file is born as a new settlement is.
 */
import { birthConfig } from '../../src/domain/density/densityCreateBoundary.js';
import { FORTUNE_LAW_CONFIG_KEY, SIZE_RELATIVE_FORTUNE_LAW_VERSION } from '../../src/domain/fortune/fortuneLaw.js';

/** @param {ReadonlyArray<string>} seeds of the file whose example is one of the law before @returns {(config: any, seed: string) => any} the birth's config */
export function birthConfigWith(seeds) {
  const before = new Set(seeds);
  return (config, seed) => ({ ...birthConfig(config), ...(before.has(seed) ? { [FORTUNE_LAW_CONFIG_KEY]: SIZE_RELATIVE_FORTUNE_LAW_VERSION } : {}) });
}

/** The config of a birth under the law before, for a file that tests a reading only its settlements have. @param {any} config @returns {any} */
export const birthConfigBefore = (config) => ({ ...birthConfig(config), [FORTUNE_LAW_CONFIG_KEY]: SIZE_RELATIVE_FORTUNE_LAW_VERSION });
