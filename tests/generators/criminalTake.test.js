/**
 * CRIME 3, STEP (ii) 2, THE TAKE (the design of AB-5 point 4 (c)): the criminal income line is what the working
 * criminal houses earn, reckoned as any working house's line is (the pool of their sizes and how far each works), and it
 * is NEVER above the opening (the shadow figure). A town with no working criminal house prints no criminal line.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { reckonIncomeShares } from '../../src/generators/economy/incomeShares.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

/** a made-up city: one lawful line, one criminal row stored at `stored`, the opening at `opening`, the houses given */
const town = (stored, opening, institutions) => ({
  tier: 'city', institutions, powerStructure: { factions: [] },
  economicState: {
    safetyProfile: { blackMarketCapture: opening },
    incomeSources: [
      { source: 'Agriculture', percentage: 100 - stored, weight: 50 },
      { source: 'Criminal Syndicate Revenue', percentage: stored, weight: stored, isCriminal: true },
    ],
  },
});
const crimRow = (t) => reckonIncomeShares(t).rows.find((r) => r.source === 'Criminal Syndicate Revenue');

describe('the take, never above the opening', () => {
  it('a row stored above the opening is laid at the opening where the criminal houses work in full', () => {
    expect(crimRow(town(58, 45, [{ name: "Thieves' guild" }]))?.percentage).toBe(45);
  });
  it('a row stored below the opening is laid at the take, not at what it was stored at', () => {
    expect(crimRow(town(20, 30, [{ name: "Thieves' guild" }]))?.percentage).toBe(30);
  });
  it('with no criminal house there is no criminal line, whatever the opening', () => {
    expect(crimRow(town(25, 25, [{ name: 'Granary' }]))).toBeUndefined();
    const rows = reckonIncomeShares(town(25, 25, [{ name: 'Granary' }])).rows;
    expect(rows.reduce((a, r) => a + r.percentage, 0)).toBe(100);
  });
  it('laid twice equals laid once', () => {
    const t = town(58, 45, [{ name: "Thieves' guild" }]);
    const once = reckonIncomeShares(t).rows;
    const t2 = { ...t, economicState: { ...t.economicState, incomeSources: t.economicState.incomeSources.map((r) => ({ ...r, percentage: once.find((o) => o.source === r.source)?.percentage ?? r.percentage })) } };
    expect(reckonIncomeShares(t2).rows).toEqual(once);
  });
});

const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
describe('made towns: the criminal line is never above the shadow figure', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  for (const [seed, tier, stress] of [['r2s-under_siege-metropolis-3', 'metropolis', 'under_siege'], ['r2r-city-19', 'city', null], ['r2s-slave_revolt-metropolis-3', 'metropolis', 'slave_revolt']]) {
    it(seed, () => {
      const extra = stress ? { selectedStresses: [stress], selectedStressesRandom: false } : {};
      const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, ...extra, settType: tier }), null, { seed, customContent: {} });
      const rows = s.economicState.incomeSources;
      const row = rows.find((r) => r.isCriminal);
      if (row) expect(row.percentage).toBeLessThanOrEqual(s.economicState.safetyProfile.blackMarketCapture);
      expect(rows.reduce((a, r) => a + r.percentage, 0)).toBe(100);
    });
  }
});

/** the same city with the config and chains given */
const townAt = (opening, institutions, config = {}, activeChains = []) => {
  const t = town(30, opening, institutions);
  return { ...t, config, economicState: { ...t.economicState, activeChains } };
};
describe('a criminal house whose chain is stopped earns nothing (step (ii) 3)', () => {
  // RE-AIMED (SIEGE 1; the owner's word of 02:36 UTC on 2026-12-22): a siege stops no smuggling house; a cut road leaves a part
  it('a smuggling house under a siege earns the opening: its line stands where it is the only criminal house', () => {
    expect(crimRow(townAt(40, [{ name: 'Smuggling network' }], { stressTypes: ['under_siege'] }))?.percentage).toBe(40);
    expect(crimRow(townAt(40, [{ name: 'Smuggling network' }]))?.percentage).toBe(40);
  });
  it('a smuggling house on a road the making reads as cut off earns half the opening', () => {
    expect(crimRow(townAt(40, [{ name: 'Smuggling network' }], { tradeRouteAccess: 'isolated' }))?.percentage).toBe(20);
  });
  it('a criminal house whose chain is impaired or broken earns nothing', () => {
    for (const status of ['impaired', 'broken']) {
      expect(crimRow(townAt(40, [{ name: 'Black market' }], {}, [{ chainId: 'x', status, processingInstitutions: ['Black market'] }]))).toBeUndefined();
    }
    expect(crimRow(townAt(40, [{ name: 'Black market' }], {}, [{ chainId: 'x', status: 'running', processingInstitutions: ['Black market'] }]))?.percentage).toBe(40);
  });
});
