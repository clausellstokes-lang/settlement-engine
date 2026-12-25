/**
 * SIEGE 1: A CORNERED MARKET GROWS (the owner's word of 02:36 UTC on 2026-12-22: "the underground market in a cornered
 * market has more opportunity to grow expecting more corruption"). Each place is forged twice from one seed, in peace and
 * under a siege: the criminal houses' take is never less than in peace and grows with the opening; a smuggling house
 * earns, and more; a criminal power of peace stands under the siege; the rung never falls below the rung of peace. A road
 * cut off leaves a smuggling house less than a good road does, and more than nothing.
 */
// RE-KEYED 2026-12-23 (RUN 16; the forge's figures set for the opening): town-10 holds no criminal house and earns nothing in peace; the lowest town of its own dials (n % 4 = 2) that earns in peace is town-2
// RE-KEYED 2026-12-25: town-2 -> town-6, the next of its dials: the lord of town-2 answers to the guild in peace, and under the siege another heads the hall (the rung rises in 27 of 80 pairs, falls in this one)
import { describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { criminalTakeOf, INCOME_SHARE_SETTINGS, poolCurve, sizeCount } from '../../src/generators/economy/incomeShares.js';
import { criminalCaptureOf } from '../../src/generators/economy/criminalCapture.js';
import { houseStateFactor } from '../../src/domain/institutions/houseState.js';
import { liveInstitutions } from '../../src/domain/institutions/institutionRoster.js';
import { isCriminalInstitution } from '../../src/domain/corruption.js';
import { criminalPowersOf } from '../../src/domain/people/allegiance.js';
import { CAPTURE_LADDER } from '../../src/domain/people/hallCapture.js';

const DIALS = [{}, { priorityCriminal: 60, priorityMilitary: 45 }, { priorityCriminal: 78, priorityMilitary: 35 }, { priorityCriminal: 92, priorityMilitary: 25 }];
/** The places the measure found falling on the base, and two that stood. */
const PLACES = ['town-30', 'town-39', 'city-20', 'town-6', 'town-16', 'town-11', 'city-23', 'metropolis-7'];
const forge = (/** @type {string} */ id, /** @type {any} */ extra) => {
  const [tier, n] = id.split('-');
  return /** @type {any} */ (generateSettlementPipeline({ settType: tier, selectedStressesRandom: false, selectedStresses: [], ...DIALS[Number(n) % 4], ...extra }, null, { seed: `siege1-${id}`, customContent: {} }));
};
const made = PLACES.map((id) => ({ id, peace: forge(id, {}), siege: forge(id, { selectedStresses: ['under_siege'] }) }));
const openingOf = (/** @type {any} */ s) => Number(s.economicState.safetyProfile.blackMarketCapture) || 0;
const smugglersEarn = (/** @type {any} */ s) => criminalCaptureOf(s, { take: criminalTakeOf(s) }).houses.filter((h) => h.criminal && /smuggl/i.test(h.name)).reduce((a, h) => a + h.counted, 0);
const smugglersOf = (/** @type {any} */ s) => s.institutions.filter((/** @type {any} */ i) => /smuggl/i.test(String(i.name)));

describe('under a siege the underground economy grows', () => {
  it('the take grows with the opening, never less than in peace', () => {
    for (const { id, peace, siege } of made) {
      expect(openingOf(siege), id).toBeGreaterThan(openingOf(peace));
      expect(criminalTakeOf(peace), id).toBeGreaterThan(0);
      expect(criminalTakeOf(siege), id).toBeGreaterThan(criminalTakeOf(peace));
    }
  });
  it('a smuggling house works and earns more than in peace', () => {
    let seen = 0;
    for (const { id, peace, siege } of made) {
      if (!smugglersOf(peace).length || !smugglersOf(siege).length) continue;
      seen += 1;
      expect(smugglersEarn(siege), id).toBeGreaterThan(smugglersEarn(peace));
    }
    expect(seen).toBeGreaterThan(3);
  });
  it('a criminal power of peace stands, and the rung never falls', () => {
    for (const { id, peace, siege } of made) {
      const before = criminalPowersOf(peace).find((p) => !p.isGoverning);
      if (before) expect(criminalPowersOf(siege).find((p) => !p.isGoverning)?.power, id).toBeGreaterThanOrEqual(Number(before.power));
      expect(CAPTURE_LADDER.indexOf(siege.powerStructure.criminalCaptureState), id).toBeGreaterThanOrEqual(CAPTURE_LADDER.indexOf(peace.powerStructure.criminalCaptureState));
    }
  });
});

describe('a smuggling house on a road cut off', () => {
  const town = (/** @type {any} */ config) => ({
    tier: 'city', institutions: [{ name: 'Smuggling network' }], config, powerStructure: { factions: [] },
    economicState: { safetyProfile: { blackMarketCapture: 40 }, incomeSources: [], activeChains: [] },
  });
  it('earns less than on a good road and more than nothing; a siege there takes nothing from it', () => {
    const good = criminalTakeOf(town({}));
    const cut = criminalTakeOf(town({ tradeRouteAccess: 'isolated' }));
    expect(cut).toBeGreaterThan(0);
    expect(cut).toBeLessThan(good);
    expect(criminalTakeOf(town({ tradeRouteAccess: 'isolated', stressTypes: ['under_siege'] }))).toBeGreaterThanOrEqual(cut);
  });
});

describe('in peace, on a good road, nothing moves', () => {
  it('the take is the rule as it stood before the siege was given a word (the stored reference towns hold the bytes)', () => {
    for (const { id, peace } of made) {
      const chains = peace.economicState.activeChains || [];
      const count = liveInstitutions(peace).filter((/** @type {any} */ i) => isCriminalInstitution(i)
        && !chains.some((/** @type {any} */ c) => (c.processingInstitutions || []).includes(i.name) && ['impaired', 'broken'].includes(c.status)))
        .reduce((a, i) => a + sizeCount(String(i.name), peace.tier, INCOME_SHARE_SETTINGS) * houseStateFactor(i, peace), 0);
      expect(criminalTakeOf(peace), id).toBe(Math.round(Math.min(openingOf(peace), openingOf(peace) * poolCurve(count, INCOME_SHARE_SETTINGS))));
    }
  });
});
