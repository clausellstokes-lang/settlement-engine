/**
 * crashForensics.js - which settlement a crash was about: its seed, read off the store.
 *
 * The same seed forges the same settlement, so the seed and the site's version (which
 * errorReporter.js adds itself) are what a crash is reproduced from. A crash report may name
 * no more of a settlement than its seed (the Privacy page), so nothing else is read here: no
 * settlement, no person, no save, no clock of a realm.
 *
 * The settlement that stands open comes before the last one forged. On a shared copy there is no
 * seed to give: the store then still holds a settlement of the visitor's own, which is not the one that
 * broke. A realm's own seed is none of a settlement's and is never given.
 *
 * Registered at store boot via setCrashForensics(() => buildCrashForensics(getState())).
 * Pure + total: never throws (errorReporter must never be able to fail from here).
 */
import { pagePattern } from './batchFacts.js';

/**
 * @param {any} state the store's state
 * @param {string} [page] the pattern of the page's address, this page's by default
 * @returns {{ seed: string|null }}
 */
export function buildCrashForensics(state, page = pagePattern()) {
  try {
    if (!page?.startsWith('/gallery')) {
      const seed = state?.settlement ? state.settlement._seed ?? state.lastSeed : state?.lastSeed;
      if (typeof seed === 'string') return { seed };
    }
  } catch { /* the report stands without it */ }
  return { seed: null };
}
