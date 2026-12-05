/**
 * tests/domain/factions/oldPowerShape.test.js — THE OLD SAVE SHAPE OF THE POWERS IS ONE PREDICATE'S (the fifteenth chair's
 * ruling of 2026-12-05; one predicate for the players' page and the owner's load path). A roster in which every row's `power`
 * is a word is the old shape (an open item, not a design); one number among words, numbers alone, or no rows is not.
 */
import { describe, expect, test } from 'vitest';
import { isOldPowerShape } from '../../../src/domain/factions/powerBands.js';

const roster = (...powers) => powers.map((power, i) => ({ faction: `P${i}`, power }));

describe('the old save shape of the powers', () => {
  test('every power a word: the old shape', () => {
    expect(isOldPowerShape(roster('dominant', 'rising'))).toBe(true);
    expect(isOldPowerShape(roster('dominant'))).toBe(true);
  });
  test('one number among words, numbers alone (whole or not), no rows, no roster: not the old shape', () => {
    expect(isOldPowerShape(roster('dominant', 30))).toBe(false);
    expect(isOldPowerShape(roster(60, 40))).toBe(false);
    expect(isOldPowerShape(roster(60.5, 39.5))).toBe(false);
    expect(isOldPowerShape([])).toBe(false);
    expect(isOldPowerShape(undefined)).toBe(false);
    expect(isOldPowerShape([null, { power: 'dominant' }])).toBe(false);
  });
});
