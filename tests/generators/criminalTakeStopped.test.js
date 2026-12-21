/**
 * CRIME 3, STEP (ii) 3 (the design of AB-5 point 4 (c), (f)): A CRIMINAL HOUSE WHOSE CHAIN IS STOPPED EARNS NOTHING.
 * A smuggling house under a siege or on a road the making reads as cut off earns nothing (the design's own case: a siege
 * that stops the smugglers prints a high shadow figure and a small take); a criminal house whose chain is impaired or
 * broken earns nothing. Read on the take (`criminalTakeOf`), which the road reads.
 */
import { describe, expect, it } from 'vitest';
import { criminalTakeOf } from '../../src/generators/economy/incomeShares.js';

const town = (opening, institutions, config = {}, activeChains = []) => ({
  tier: 'city', institutions, config, powerStructure: { factions: [] },
  economicState: { safetyProfile: { blackMarketCapture: opening }, incomeSources: [], activeChains },
});

describe('a stopped criminal house earns nothing', () => {
  it('a working criminal house earns the opening', () => {
    expect(criminalTakeOf(town(40, [{ name: 'Smuggling network' }]))).toBe(40);
  });
  it('a smuggling house under a siege earns nothing', () => {
    expect(criminalTakeOf(town(40, [{ name: 'Smuggling network' }], { stressTypes: ['under_siege'] }))).toBe(0);
  });
  it('a smuggling house on a road cut off earns nothing', () => {
    expect(criminalTakeOf(town(40, [{ name: 'Smuggling network' }], { tradeRouteAccess: 'isolated' }))).toBe(0);
  });
  it('a siege does not stop a house that is not a smuggler', () => {
    expect(criminalTakeOf(town(40, [{ name: "Thieves' guild" }], { stressTypes: ['under_siege'] }))).toBe(40);
  });
  it('a criminal house whose chain is impaired or broken earns nothing; a running chain stops nothing', () => {
    for (const status of ['impaired', 'broken']) {
      expect(criminalTakeOf(town(40, [{ name: 'Black market' }], {}, [{ chainId: 'x', status, processingInstitutions: ['Black market'] }]))).toBe(0);
    }
    expect(criminalTakeOf(town(40, [{ name: 'Black market' }], {}, [{ chainId: 'x', status: 'running', processingInstitutions: ['Black market'] }]))).toBe(40);
  });
});
