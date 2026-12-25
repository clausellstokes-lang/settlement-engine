/**
 * arcaneAdvisoryReadsTheSeat.test.js — TAIL-POWERS-B-2 batch 6a (the chair's READ-ALL-4 HIGH, 2026-11-15): "Magical
 * practitioners are consulted but not formally empowered" is false where an arcane power GOVERNS (the Arcane Council:
 * 9 of the 147 towns that printed it). There the practitioners outside the seat take a twin true in that state
 * (claimStanding.js :: settleClaimsToLabel); beside any other seat the line stands (KEEP).
 * RED AT THE BASE (4b0ffb515): every refused pair; KEEP pairs green before and after.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig as newBirth, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { rulingChainOf } from '../../src/domain/dossier/powerStrata.js';

/** BORN UNDER LAW 2 (the dial at 3, 2026-12-22): the towns named here were read under the law before the grid of governments. @param {any} c */
const birthConfig = (c) => ({ ...newBirth(c), _seatLawVersion: 2 });

const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
/** the census's 720 shape @param {string} seed */
function born(seed) {
  const calm = seed.match(/^r2r-(\w+)-\d+$/);
  const forced = seed.match(/^r2s-(\w+)-(thorp|hamlet|village|town|city|metropolis)-\d+$/);
  const cfg = calm ? { ...DEFAULT_CONFIG, ...DIALS, settType: calm[1] }
    : { ...DEFAULT_CONFIG, ...DIALS, settType: forced?.[2], selectedStresses: [forced?.[1]], selectedStressesRandom: false };
  return generateSettlementPipeline(birthConfig(cfg), null, { seed, customContent: {} });
}
const ADVISORY = 'Magical practitioners are consulted but not formally empowered.';
const TWIN = 'Magical practitioners outside the seat hold no office of their own; their influence is advisory and transactional.';
// RE-PICKED 2026-11-23 (THE FLIP, both birth laws lit): r2s-occupied-city-3's governing Arcane Council lit keeps its seat under the occupation, and that line takes
// the practitioners' slot; the lowest r2s-occupied-city governed by an Arcane Council whose roster draws the practitioners'
// line is city-71 (Arcane Council governs in 3 35 71 100 133 155 of 200; 71 and 155 draw the line)
// RE-PICKED 2026-12-04 (FAITH-CURE AR-13, the fifteenth chair's ruling on ACCEPT A STOP-9): in the three towns above the arcane
// power that took the twin is the power that HOLDS the seat (the Power tab's "Seat held by" row), and the holder is told
// neither line now (arcaneAdvisoryNotOnHolder.test.js); they move to HOLDER_SEAT below, held to that. The twin's own pin
// moves, by its meaning (an arcane power that does NOT hold the seat, under an arcane seat), to the first three such towns of
// the r2r census (town, city and metropolis 0-199: 8 of the 30 arcane seats): r2r-city-160, r2r-city-176, r2r-metropolis-103
// RE-KEYED 2026-12-25: r2r-metropolis-103 -> r2r-metropolis-83, the forge moved on 2026-12-24 and 2026-12-25 and in 103 the arcane power now holds the seat; the lowest metropolis where it does not
const ARCANE_SEAT = ['r2r-city-160', 'r2r-city-176', 'r2r-metropolis-83'];
const HOLDER_SEAT = ['r2r-town-1', 'r2s-under_siege-city-3', 'r2s-occupied-city-71'];
const OTHER_SEAT = ['r2r-city-1'];
/** @type {Record<string, any>} */
const births = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const seed of [...ARCANE_SEAT, ...HOLDER_SEAT, ...OTHER_SEAT]) births[seed] = born(seed);
}, 300000);
const descs = (/** @type {string} */ seed) => (births[seed].powerStructure.factions || []).map((/** @type {any} */ f) => String(f.desc || '')).join(' | ');

describe('TAIL-POWERS-B-2 batch 6a · the arcane advisory line reads the seat', () => {
  for (const seed of ARCANE_SEAT) {
    it(`${seed}: an Arcane Council governs; the practitioners are not called unempowered, and take the twin`, () => {
      const gov = births[seed].powerStructure.factions.find((/** @type {any} */ f) => f.isGoverning);
      expect(gov.category).toBe('magic');
      expectAbsentWithAnchor(descs(seed), ADVISORY, TWIN, `${seed}: the twin prints where the advisory line is refused`);
    });
  }
  for (const seed of HOLDER_SEAT) {
    it(`${seed}: an Arcane Council governs and the arcane power HOLDS the seat; its card takes neither line (AR-13)`, () => {
      const gov = births[seed].powerStructure.factions.find((/** @type {any} */ f) => f.isGoverning);
      expect(gov.category).toBe('magic');
      const chain = rulingChainOf(births[seed], { audience: 'owner' });
      expect(chain.faction?.name, `${seed}: the holder stands apart from the form`).not.toBe(chain.power?.name);
      const card = String(births[seed].powerStructure.factions.find((/** @type {any} */ f) => f.faction === chain.faction?.name)?.desc || '');
      expect(card.length, `${seed}: anti-vacuity, the holder's card speaks`).toBeGreaterThan(0);
      expect(card.includes(ADVISORY) || card.includes(TWIN), `${seed}: ${card}`).toBe(false);
    });
  }
  for (const seed of OTHER_SEAT) {
    it(`KEEP ${seed}: beside a seat that is not arcane, the advisory line still prints`, () => {
      expectAbsentWithAnchor(descs(seed), TWIN, ADVISORY, `${seed}: the advisory line prints and the twin does not`);
    });
  }
});
