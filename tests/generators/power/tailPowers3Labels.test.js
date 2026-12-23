/**
 * TAIL-POWERS-3 · batch 1 (the chair's rulings P3 and P16 of 2026-11-14/15, each vetoable by the owner).
 *
 * (P3) A power named in a sentence takes its prose form from the one leaf (domain/display/powerSentenceName.js): the
 * governance account's powerNameInProse read the roster label raw: "The Military/Guard no longer takes the hall's orders.",
 * "The Military/Guard is at odds with it." (62 towns of the census's 720 at 288be89f4), and its plural test read the
 * label too, so "The Third Bloc will back whichever side meets its price." (3) now reads "The Neutrals ... their price.".
 * (P16, RECORD-MEASURE-2's G2, G3, G5) the stability label (power/governanceNarrative.js; rulingStructure.js) said
 * "Stable" beside a Legitimacy Crisis (9 towns: now "Tense (the seat has lost the people's trust)"), a theocracy's word
 * under no religious seat and no religious power of weight (8: the next rung of the ladder prints), and "strong military
 * presence" where no garrison stands (3). A DECLARED MOVE: `powerStructure.stability` in those 20 towns, nothing else.
 * Births as the census's 720 (each pair red at the base); KEEP: each word where the record bears it.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig as newBirth, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { governanceAccountOf } from '../../../src/domain/display/governanceAccount.js';
import { expectAbsentWithAnchor } from '../../helpers/anchoredNegatives.js';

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

describe('TAIL-POWERS-3 · batch 1: the account names a power by its prose form; the stability word reads the record', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  /** seed -> [the account's sentence that must NOT print, the sentence that prints instead] */
  const ACCOUNT = /** @type {Record<string, [string, string]>} */ ({
    // RE-PICKED 2026-11-23 (THE FLIP, both birth laws lit): r2r-hamlet-10's account lit says the Guard is at odds with the hall, and r2r-hamlet-18's names no
    // Guard; the lowest r2r-hamlet whose account says the Guard no longer takes the hall's orders is hamlet-128 (alone of 200), and
    // the lowest that says it is at odds with the hall is hamlet-10 (10 27 of 200), each row's own pair restored
    'r2r-hamlet-128': ["The Military/Guard no longer takes the hall's orders.", "The Military no longer takes the hall's orders."],
    'r2r-hamlet-10': ['The Military/Guard is at odds with it.', 'The Military is at odds with it.'],
    'r2s-politically_fractured-town-3': ['The Third Bloc will back whichever side meets its price.', 'The Neutrals will back whichever side meets their price.'],
  });
  for (const [seed, [was, now]] of Object.entries(ACCOUNT)) {
    it(`${seed}: the account prints "${now}", not "${was}"`, () => {
      const account = governanceAccountOf(born(seed))?.text || '';
      expectAbsentWithAnchor(account, was, now, seed);
      expect(account, seed).toContain(now);
    }, 120_000);
  }

  /** seed -> [the stability that must NOT be written, the stability written instead] */
  const STABILITY = /** @type {Record<string, [string, string]>} */ ({
    // G2: a Legitimacy Crisis (thorp and town, the smallest and largest it reaches)
    // RE-PICKED 2026-11-23 (THE FLIP, both birth laws lit) (A JUDGEMENT, AT ANOTHER SIZE): r2r-town-44 lit is not in a Legitimacy Crisis ("Stable" is true there), and
    // no r2r-town of 0..399, r2r-village or r2r-city of 0..199, or r2s village, town or city of 0..11 of any crisis writes the
    // twin lit; the largest it reaches is the hamlet, r2r-hamlet-43 (alone of 0..199)
    'r2r-thorp-23': ['Stable', "Tense (the seat has lost the people's trust)"],
    'r2r-hamlet-43': ['Stable', "Tense (the seat has lost the people's trust)"],
    // G3: no religious seat, no religious power of weight
    'r2r-city-18': ['Rigid (militant theocracy)', 'Ordered (strong military presence)'],
    'r2r-metropolis-42': ['Rigid (militant theocracy)', 'Stable'],
    'r2r-metropolis-24': ['Stable (theocratic governance)', 'Stable'],
    // G5: no garrison stands
    'r2r-village-49': ['Ordered (strong military presence)', 'Stable'],
  });
  for (const [seed, [was, now]] of Object.entries(STABILITY)) {
    it(`${seed}: the stability reads "${now}", not "${was}"`, () => {
      const s = born(seed);
      expect(s.powerStructure.stability, seed).not.toBe(was);
      expect(s.powerStructure.stability, seed).toBe(now);
    }, 120_000);
  }

  /** KEEP: each word where the record bears it. seed -> the stability that still prints */
  const KEEP = /** @type {Record<string, string>} */ ({
    'r2r-thorp-0': 'Stable', // no Legitimacy Crisis
    'r2r-metropolis-11': 'Stable (theocratic governance)', // a High Theocratic Council governs
    // RE-AIMED 2026-12-23 (DIAL 5): r2r-town-54 -> r2r-metropolis-40 (a Ducal Governorship governs, Religion Strong beside it; no r2r-town of 200 under a
    // seat of no faith writes the word), r2r-town-9 -> r2r-town-25 (its Barracks stand); what stands where (3d53e4737e) and the safety word (d2c40b09df) moved both
    'r2r-metropolis-40': 'Stable (theocratic governance)', // a religious power of weight stands
    'r2r-town-25': 'Ordered (strong military presence)', // a garrison stands
  });
  for (const [seed, keep] of Object.entries(KEEP)) {
    it(`KEEP ${seed}: "${keep}" still prints where the record bears it`, () => {
      expect(born(seed).powerStructure.stability, seed).toBe(keep);
    }, 120_000);
  }
});
