/**
 * CRIME 3, STEP (ii), THE OPENING (the design of AB-5 point 4 (c) and (f)): the shadow economy's figure is read from
 * crime BEFORE any crisis multiplier, plus the shadow figure's own lifts, so a crisis reaches it by one table alone.
 */
import { describe, expect, it } from 'vitest';
import { generateSafetyProfile } from '../../src/generators/safetyProfile.js';
import { getInstFlags } from '../../src/generators/priorityHelpers.js';

const pre = (config, inst) => Math.round(Math.max(0, (Math.min(100, Math.max(0, getInstFlags(config, inst).criminalPreStress)) - 25) / 3));

describe('the opening is read before any crisis multiplier', () => {
  const inst = [{ name: "Thieves' guild" }, { name: 'Black market' }];
  it('a siege lifts the opening by its own lift alone (20 in a city), not also by the multiplier inside crime', () => {
    const config = { priorityCriminal: 80, stressTypes: ['under_siege'] };
    // RE-AIMED (CRIME 5, step (v), the chair's ruling (B); the owner's words of 06:59 and 07:02 UTC): no multiplier inside crime.
    expect(getInstFlags(config, inst).criminalEffective).toBe(Math.max(2, Math.min(100, getInstFlags(config, inst).criminalPreStress)));
    expect(generateSafetyProfile(config, 'city', inst).blackMarketCapture).toBe(Math.min(80, pre(config, inst) + 20));
  });
  it('an occupation (which cuts crime by its multiplier) lifts it by its own lift alone (7 in a town)', () => {
    const config = { priorityCriminal: 80, stressTypes: ['occupied'] };
    expect(generateSafetyProfile(config, 'town', inst).blackMarketCapture).toBe(Math.min(80, pre(config, inst) + 7));
  });
  it('with no crisis the opening is as it was', () => {
    const config = { priorityCriminal: 80 };
    expect(generateSafetyProfile(config, 'city', inst).blackMarketCapture).toBe(pre(config, inst));
  });
});
