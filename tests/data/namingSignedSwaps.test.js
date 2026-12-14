/**
 * tests/data/namingSignedSwaps.test.js: THE SIGNED LISTS, BUILT (N-124 point 5, the nineteenth chair, 2026-12-14).
 *
 * Three lists of `src/data/namingData.js` were read twice and signed, cell by cell, and never built: LISTS CHECK 1's
 * `docs/chair/2026-12-13/nineteenth/lists-check/FOR-THE-BUILDER.md` (on `lane/lists-check-2026-12-13` at `f91673f4037f`),
 * with the chair's moves of N-41 point 7 and N-43 point 10. EACH CELL LEAVES IN PLACE, BY A SWAP AT ITS OWN INDEX, THE
 * LIST'S LENGTH KEPT, so no other cell's index moves and only the people (or towns) who drew that index change. This pins
 * every signed cell after its swap: the swap at its index, the old name gone from the list, the length kept, no name twice.
 */
import { describe, expect, it } from 'vitest';
import { NAMING_DATA } from '../../src/data/namingData.js';

/** @typedef {[number, string, string]} Cell index, the name that left, its swap */

/**
 * @param {string} culture @param {string} key @param {number} length @param {Cell[]} cells
 */
function pinned(culture, key, length, cells) {
  const list = /** @type {string[]} */ (/** @type {any} */ (NAMING_DATA)[culture][key]);
  it(`${culture}.${key}: ${cells.length} cells swapped in place, the length ${length} kept`, () => {
    expect(list.length, 'the length kept').toBe(length);
    expect(cells.filter(([i, , swap]) => list[i] !== swap).map(([i, old, swap]) => `${i}: ${old} -> ${swap}, found ${list[i]}`), 'each swap at its index').toEqual([]);
    expect(cells.filter(([, old]) => list.includes(old)).map(([i, old]) => `${i}: ${old}`), 'each old name gone from the list').toEqual([]);
    expect(list.filter((x, i) => list.indexOf(x) !== i), 'no name twice').toEqual([]);
  });
}

describe('the signed lists, built (N-124 point 5)', () => {
  // N-38's entry and N-41 point 7 (f): fifteen cells signed, 26 "vasaka" and 14 "vati" signed as thin.
  pinned('south_asian', 'settlementSuffixes', 30, [[0, 'pur', 'kheta'], [3, 'nagar', 'nagara'], [6, 'ghat', 'ghatta'], [9, 'garh', 'kuta'], [10, 'kot', 'kataka'], [11, 'halli', 'kudi'], [13, 'wadi', 'vataka'], [14, 'bagh', 'vati'], [20, 'ganj', 'hatta'], [21, 'peth', 'samudra'], [23, 'mandal', 'mangalam'], [24, 'peta', 'pattana'], [26, 'abad', 'vasaka'], [27, 'grad', 'parvata'], [29, 'gram', 'grama']]);
});
