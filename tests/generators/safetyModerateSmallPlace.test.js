/**
 * tests/generators/safetyModerateSmallPlace.test.js — UPKEEP-14, the chair's ruling (f) (the bar's #166 and #218): the
 * Moderate safety line "A mix of safer and more exposed areas. ... Residents know which corners to avoid." printed in
 * thorps and hamlets (79 of the 972). Areas, main paths and corners belong to a village or larger: a thorp or a hamlet
 * gets the small-place line; a village keeps its own.
 */
import { describe, expect, it } from 'vitest';
import { generateSafetyProfile } from '../../src/generators/safetyProfile.js';

const ROSTER = [{ name: 'Dwellings (1-8)', category: 'Infrastructure' }, { name: 'Subsistence farming', category: 'Economy' }];

// RE-KEYED 2026-12-23 (RUN 16; the forge's figures set for the opening): the same clean small place reads Safe at the form's middle settings
// now, so the house is forced by the form's own setting (the military priority at 40), which reads Moderate at all three sizes
const SET = Object.freeze({ priorityMilitary: 40 });

describe('(f) the Moderate line is not printed in a thorp or a hamlet', () => {
  for (const tier of ['thorp', 'hamlet']) {
    it(`${tier}: the small-place line, no areas or corners`, () => {
      const p = generateSafetyProfile(SET, tier, ROSTER);
      expect(p.safetyLabel, 'fixture premise: a clean small place reads Moderate').toBe('Moderate');
      expect(p.safetyDesc).toBe('The neighbours keep an eye on one another, and what trouble there is, everyone soon hears of.');
    });
  }
  it('village: the line written for its size is kept', () => {
    const p = generateSafetyProfile(SET, 'village', ROSTER);
    expect(p.safetyLabel).toBe('Moderate');
    expect(p.safetyDesc).toMatch(/^A mix of safer and more exposed areas\. /);
  });
});
