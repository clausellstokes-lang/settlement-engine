/**
 * hallDecidesUnderOccupation.test.js — NO HALL LINE SAYS THE HALL DECIDES FOR ITSELF (POWERS-15; REVIEW-POWERS-5 step 1
 * row D1, MEDIUM, 38 prints; the chair's ruling of 2026-11-14: UNDER AN OCCUPATION NO LINE SAYS THE HALL DECIDES FOR
 * ITSELF, and the two lines read one fact of who shapes the decisions).
 *
 * The hall's none rung (data/people/dmPowerLines.js :: CAPTURE_LINES.none, read by domain/people/patronage.js :: hallOf)
 * clears the ruling three of the criminals. Its second line said "The head, the second and the third of <ruler> make
 * their own decisions; none of them takes orders from the criminals." and its third "<ruler> rules in its own name": under
 * an occupation the same page prints "In the occupation, the occupier's orders come through ...", and under an
 * infiltration the Overview's head reads "Vulnerable (decisions shaped from outside)". The hall line's fact is the
 * criminals' standing against the hall, so the two lines now claim that and only that, in every town.
 *
 * Measured at 0ea65f574 (POWERS-15 probes hallv.mjs; the 720 and the reader's 996): the second line 307 towns (28
 * occupied, 10 shaped from outside, 269 others); the third line 0.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { dmPowerViewOf } from '../../../src/domain/people/patronage.js';
import { CAPTURE_LINES } from '../../../src/data/people/dmPowerLines.js';
import { factsOf } from '../../../src/domain/facts/factsOf.js';

const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true,
  selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
const cfgFor = (/** @type {string} */ seed) => {
  const m = seed.match(/^r2s-(\w+)-(thorp|hamlet|village|town|city|metropolis)-\d+$/);
  return m
    ? birthConfig({ ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [m[1]], selectedStressesRandom: false, settType: m[2] })
    : birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: seed.split('-')[1] });
};
/** the hall decides for itself, in any of the words the rung's lines have used */
const SELF_RULE = /make their own decisions|rules in its own name|decides? for (?:it|them)sel/;
/** the hall's fact: the ruling three take no orders from the criminals */
const CLEARED = /takes orders from the criminals|gives [^.]* its orders/;
/** the none rung's first line, the one the rung prints where no syndicate stands (hallLineReadsCrime.test.js's DENIES) */
const FIRST = /^Nobody at the head of .+ answers to a criminal house, and no criminal power here is strong enough to push it\.$/;
/** seed -> [what the page says beside the hall line at 0ea65f574, the town's crime structure (factsOf(record).crime)] */
const OUTSIDE = {
  // RE-AIMED 2026-12-22 (the grid's law): were the reader's r2s-occupied-town-1 and -city-1 (the guard r2r-city-0 below likewise)
  // RE-KEYED 2026-12-23 (RUN 20; the forge's figures set for the opening): was town-0, whose hall stands at the adversarial rung (the guard
  // r2r-town-3 below likewise, a corrupted hall now); each is the lowest of its family at none beside a syndicate
  // RE-KEYED 2026-12-25: town-6 -> town-224, city-3 -> city-28, the guard r2r-town-16 -> -17: each the lowest of its family at none beside a syndicate; the forge was changed on purpose since and the towns moved
  'r2s-occupied-town-224': ['occupied', 'organized'], // the smallest size the second line reaches under an occupation
  // RE-AIMED 2026-12-23 (81215189b0, R126: Organized Crime stands with a share wherever something supports it, so more halls read "adversarial"):
  // were city-0 and metropolis-0 (the guard r2r-town-44 below likewise); each is the first of its family whose hall stands at none beside a syndicate
  'r2s-occupied-city-28': ['occupied', 'organized'],
  'r2s-occupied-metropolis-10': ['occupied', 'organized'], // the largest
  // TAIL-POWERS-B-5, RE-KEYED BY IDENTITY: a DECLARED MOVE of the defence display (82e8fab6e W2-C-LEAVES-3, 0044e4f84
  // W2-C-LEAVES-11: the roster's "Multiple criminal factions" with no criminal seat and no thieves' guild is rival rings,
  // "semi-organized") took this town's structure from organized; it stands no criminal power (a smuggling network, an
  // underground network, "Multiple criminal factions"), so the none rung prints its first line, true beside rival rings
  // (POWERS-14), and the case still reads that no line under an infiltration says the hall decides for itself
  // RE-PICKED 2026-11-23 (THE FLIP, both birth laws lit): r2s-infiltrated-metropolis-3's hall lit stands at the adversarial
  // rung; the lowest r2s-infiltrated-metropolis shaped from outside whose hall stands at none, beside rival rings
  // (semi-organized), is metropolis-6 (6 9 10 13 19 of 200; 15 holds a syndicate)
  // RE-AIMED 2026-12-24 (RANKS B: whoever has the most behind them leads): metropolis-6's hall stands at the equilibrium rung now; the lowest of its family that
  // shows the case is metropolis-3
  'r2s-infiltrated-metropolis-3': ['Vulnerable (decisions shaped from outside)', 'semi-organized'],
};
const GUARD = ['r2r-city-1', 'r2r-town-17']; // calm syndicate towns: the line still clears the three

/** @type {Record<string, any>} */
const births = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const seed of [...Object.keys(OUTSIDE), ...GUARD]) births[seed] = generateSettlementPipeline(cfgFor(seed), null, { seed, customContent: {} });
}, 240000);

describe('the hall\'s none rung claims the criminals\' standing only, never that the hall decides for itself', () => {
  for (const [seed, [why, crime]] of Object.entries(OUTSIDE)) {
    test(`${seed} (${why}): the hall line clears the three of the criminals and does not say they decide for themselves`, () => {
      const s = births[seed];
      if (why === 'occupied') expect(s.config.stressTypes ?? [s.config.stressType], 'anchored: occupied').toContain('occupied');
      else expect(String(s.powerStructure.stability), 'anchored: the head reads it').toContain(why);
      const hall = dmPowerViewOf(s)?.hall;
      expect(hall?.rung, 'anchored: the none rung').toBe('none');
      expect(factsOf(s).crime, 'anchored: the crime structure the hall line reads').toBe(crime);
      if (crime === 'organized') {
        expect(hall.line, 'anchored: the syndicate line that names the three').toMatch(/^None of the head, the second and the third of /);
        expect(hall.line).toMatch(CLEARED);
      } else expect(hall.line, 'anchored: the first line, no syndicate standing').toMatch(FIRST);
      // anchored: the CLEARED match directly above shows the hall line prints
      expect(hall.line).not.toMatch(SELF_RULE);
    });
  }
  for (const seed of GUARD) {
    test(`${seed} (guard, calm): the hall line still clears the head, the second and the third`, () => {
      const hall = dmPowerViewOf(births[seed])?.hall;
      expect(hall?.rung).toBe('none');
      expect(hall.line).toMatch(CLEARED);
      expect(hall.line).toMatch(/the head, the second and the third of /i);
    });
  }
  test('no line of the none rung says the hall decides for itself (the third prints in no birth measured: read here)', () => {
    const f = { ruler: 'Guild Council', agents: [], rulerCriminal: false, underworld: "Thieves' Guild" };
    const lines = CAPTURE_LINES.none.map((line) => line(/** @type {any} */ (f)));
    expect(lines.length).toBe(3);
    expect(lines.filter((l) => SELF_RULE.test(l))).toEqual([]);
    expect(lines.slice(1).every((l) => CLEARED.test(l)), 'the two syndicate lines claim the criminals\' standing').toBe(true);
  });
});
