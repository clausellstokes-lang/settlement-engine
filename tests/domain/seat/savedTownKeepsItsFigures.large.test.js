/**
 * THE LAW OF PLAN 1.7 for a city and a metropolis (`savedTownKeepsItsFigures.test.js`): a file of its own, so that the two run beside
 * each other.
 */
import { describe, expect, it } from 'vitest';
import { TIERS, forgedTown } from '../../helpers/oldSeatTowns.js';
import { movedFigures } from '../../helpers/savedTownFigures.js';

describe('opening a saved town moves no figure', () => {
  it.each(TIERS.slice(4))('forty places forged as a %s', (tier) => {
    expect(movedFigures(Array.from({ length: 40 }, (_each, i) => ({ name: `${tier} ${i}`, settlement: forgedTown(tier, i) })))).toEqual([]);
  }, 120_000);
});
