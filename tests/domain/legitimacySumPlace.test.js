/**
 * tests/domain/legitimacySumPlace.test.js: THE SUM INVARIANT MODELS THE PRODUCER (POWER LAW, the chair's ruling of
 * 15:34 UTC on 2026-12-20, point 2). The legitimacy producer clamps the neutral base plus the fares; the pass of the
 * ruler's place cuts AFTER that clamp and carries the cut taken as the breakdown's `place` row, never under nought. So
 * V-LEGIT-SUM clamps the base and every row but `place`, then lays `place`. A breakdown with no such row reads exactly as
 * before. No tolerance widens: the reading still forgives the one rounding step it always forgave, and no more.
 */
import { describe, expect, test } from 'vitest';
import { recordInvariants } from '../../src/domain/edit/recordInvariants.js';
import { legitimacyBandAt } from '../../src/domain/factions/legitimacyPlace.js';

/** A record holding only a legitimacy card, whole by its own band. */
const recordOf = (score, breakdown) => ({
  powerStructure: { publicLegitimacy: { score, ...legitimacyBandAt(score), breakdown } },
});
const sumFails = (record) => recordInvariants(record).some((v) => v.id === 'V-LEGIT-SUM');

// fares above the ceiling: 50 + 60 = 110, clamped to 100
const RICH = { prosperity: 20, safety: 15, defense: 15, food: 10 };

describe('V-LEGIT-SUM with the ruler\'s place row', () => {
  test('a record whose fares pass the ceiling, with its ruler third (cut 6), reads true', () => {
    expect(sumFails(recordOf(94, { ...RICH, place: -6 }))).toBe(false);
  });

  test('the same record with its place row off beyond the one rounding step reads false', () => {
    expect(sumFails(recordOf(94, { ...RICH, place: -8 }))).toBe(true);
    expect(sumFails(recordOf(94, { ...RICH, place: -4 }))).toBe(true);
  });

  test('a record with no place row reads exactly as today: the clamped sum, one step forgiven', () => {
    expect(sumFails(recordOf(100, { ...RICH }))).toBe(false);
    expect(sumFails(recordOf(97, { ...RICH }))).toBe(true);
    expect(sumFails(recordOf(60, { prosperity: 10 }))).toBe(false);
    expect(sumFails(recordOf(62, { prosperity: 10 }))).toBe(true);
    expect(sumFails(recordOf(0, { prosperity: -60 }))).toBe(false);
  });

  test('at the floor: the cut taken is the score down to nought, and reads true', () => {
    expect(sumFails(recordOf(0, { prosperity: -48, place: -2 }))).toBe(false);
  });
});
