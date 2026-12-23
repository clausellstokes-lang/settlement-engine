/**
 * tests/security/readersFaceTwoPages.test.js: THE READER'S FACE, TWO WHOLE PAGES. One place forged twice under the law of the
 * governments, alike but for the power in the seat (`readersFacePair.js`); the two readers' pages are compared whole, word for word.
 *
 * The seeds are those whose other rolls (the people's names, a quarrel's cause) do not hang on that power's name.
 *
 * RE-KEYED 2026-12-23 (3d53e4737e, what stands where; 3d544685b9, how a place is ruled), three villages, each to the lowest pair-# not already
 * here: pair-0 to pair-3 and pair-30 to pair-10 (the folk hold neither seat now), pair-24 to pair-4 (its people's roll hangs on the holder's name).
 */
import { describe, expect, it } from 'vitest';
import { pairOf } from './readersFacePair.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';

const CRIME = { holder: 'Organized Crime', kind: 'criminal', category: 'criminal' };
const FAITH = { holder: 'Religion', kind: 'religious', category: 'religious' };
/** @type {ReadonlyArray<readonly [number, string, typeof CRIME]>} the seed, the size, the other holder */
const PAIRS = [[3, 'village', CRIME], [1, 'town', CRIME], [3, 'hamlet', CRIME], [5, 'thorp', CRIME], [7, 'town', CRIME], [21, 'hamlet', CRIME], [23, 'thorp', CRIME], [4, 'village', CRIME],
  [10, 'village', CRIME], [33, 'hamlet', CRIME], [37, 'town', CRIME], [47, 'thorp', CRIME], [60, 'village', CRIME], [65, 'thorp', CRIME], [5, 'thorp', FAITH], [15, 'hamlet', FAITH], [21, 'hamlet', FAITH]];
const page = (/** @type {any} */ s) => JSON.parse(JSON.stringify(toPublicSafe(s)));

describe('the reader\'s face, two whole pages', () => {
  it('two places forged alike but for the power in the seat: their readers\' pages are one, word for word', () => {
    let second = 0;
    for (const [n, settType, by] of PAIRS) {
      const pair = pairOf(`pair-${n}`, settType, by);
      if (!pair) throw new Error(`pair-${n}: the folk do not hold this seat, so there is no pair`);
      const { honest, held } = pair;
      expect(JSON.stringify(held.powerStructure).split(by.holder).length, `pair-${n}: the holder is in the record's sentences`).toBeGreaterThan(2);
      if (!honest.powerStructure.factions[0].isGoverning) second += 1;
      expect(page(held), `pair-${n}, ${settType}`).toEqual(page(honest));
    }
    expect(second, 'the seat stands second in some').toBeGreaterThan(3);
  }, 120_000);
});
