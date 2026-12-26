/**
 * tests/generators/tailTiesBatch1.test.js — TAIL-TIES batch 1 (the chair's rulings (T1), (T2), (T5) of 2026-11-14,
 * vetoable by the owner), collected on births:
 *   (T1/T5) A LINE ABOUT THE COUNCIL NEEDS A BODY OF MORE THAN ONE: every STRESS_ECONOMIC_EFFECTS line that names the
 *     council declares `needs: ['ruling body']` (`domain/facts/rulingBody.js`); under a lone headman, a priest-king, a
 *     lord or a mayor the tie keeps its archetype and its index resolves within its own pool (no tie re-drawn).
 *   (T2) ONE STATE FOR THE PAIR: old_debt's desc[4] has the coin "repaid in small amounts ever since"; its tension
 *     (the one-index draw's second beat) said the repaying had only "started". The second beat is the sibling now.
 * NOT pairs: each printed at f663a2699 (the 720 census, by record); each names what prints instead.
 * KEEP pairs: a true print at the base that still prints.
 *
 * @enforced-by npx vitest run tests/generators/tailTiesBatch1.test.js
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { rulingBodyOf } from '../../src/domain/facts/rulingBody.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
// RE-PICKED 2026-12-23 (every major power for every settlement, 81215189b0): r2r-hamlet-4 -> r2r-hamlet-78, found by a plant that lets every line about a council or a vote through: the town where the real gate turns that very tie from the line; the lowest seed of the same family that prints the line: r2r-town-1 -> r2r-town-3, r2r-city-3 -> r2r-city-6, r2r-village-0 -> r2r-village-45, r2r-city-8 -> r2r-city-9, r2r-village-3 -> r2r-village-0
// RE-PICKED 2026-12-22 (the grid of governments, the names by people, the crime road): the lowest seed of the same family that holds the row's own rule: r2r-hamlet-38 -> r2r-hamlet-4, r2r-hamlet-47 -> r2r-hamlet-6, r2r-town-40 -> r2r-town-2, r2r-town-40 -> r2r-town-7, r2r-town-5 -> r2r-town-8, r2s-famine-town-2 -> r2s-famine-town-1, r2r-town-15 -> r2r-town-1, r2r-city-1 -> r2r-city-3, r2r-village-50 -> r2r-village-0, r2r-city-0 -> r2r-city-7, r2r-city-1 -> r2r-city-8, r2r-village-21 -> r2r-village-3

const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
/** The reader's births (`births.mjs :: cfgFor`), verbatim. @param {string} seed @returns {any} */
const born = (seed) => {
  const r2r = /^r2r-(\w+)-\d+$/.exec(seed);
  if (r2r) return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: r2r[1] }), null, { seed, customContent: {} });
  const r2s = /^r2s-(\w+)-(thorp|hamlet|village|town|city|metropolis)-\d+$/.exec(seed); // the census's r2s arm (seedcfg.mjs), verbatim
  if (r2s) return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [r2s[1]], selectedStressesRandom: false, settType: r2s[2] }), null, { seed, customContent: {} });
  const m = /** @type {RegExpExecArray} */ (/^rr3-(thorp|hamlet|village|town|city|metropolis)-([a-z_+]+)-([a-z_]+)-\d+$/.exec(seed));
  const route = m[3] === 'rand' ? {} : { tradeRouteAccess: m[3] };
  return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...route, settType: m[1], selectedStressesRandom: false, selectedStresses: m[2] === 'calm' ? [] : m[2].split('+'), _randomizePriorities: true }), null, { seed, customContent: {} });
};

/** @param {any} s @returns {Array<any>} */
const ties = (s) => s.relationships || [];
const text = (/** @type {any} */ t) => `${t.description} ${t.tension}`;

/** (seed, the base line's fragment, the archetype that printed it) — a lone ruler, so the line must not print */
const COUNCIL_NOT = [
  ['r2r-hamlet-78', 'before the next council session', 'peer_rivalry'], ['r2r-hamlet-4', 'before the next council session', 'peer_rivalry'] /* 2026-12-25: a body rules r2r-hamlet-6 now; the lowest r2r-hamlet one person rules with such a rivalry */,
  ['r2r-town-39', 'before the next council session', 'peer_rivalry'], ['r2r-town-2', 'before the next council session', 'peer_rivalry'],
  ['r2r-town-7', 'to audit each other\'s accounts', 'genuine_respect'], ['r2r-town-8', 'to audit each other\'s accounts', 'genuine_respect'],
  ['r2s-famine-town-1', 'to audit each other\'s accounts', 'genuine_respect'],
];
/** a body rules: the line still prints */
const COUNCIL_KEEP = [
  // RE-KEYED 2026-12-25: town-14 and town-10 -> town-26 and town-50, why: who speaks in a council is one with a seat there (the ties lane and slips/people together)
  ['r2r-town-26', 'before the next council session'], ['r2r-town-50', 'before the next council session'], // RE-KEYED 2026-12-25 (the towns had moved before the pass over every sentence): was r2r-town-3; the lowest r2r-town that prints it
  ['r2r-city-0', 'to audit each other\'s accounts'], ['r2r-city-6', 'to audit each other\'s accounts'],
  // RE-KEYED BY IDENTITY (TAIL-TIES-7, 2026-11-15): r2r-village-50 was a NOT pair under "Headman's Authority". The declared
  // move d6880513 (TAIL-POWERS-2 DA, P7 + P8: "Headman's Authority" is said only where the roster holds a headman's house),
  // brought by the join (JOIN-6 · 8, 00e8ba474), makes its governing power the "Elder Council": a body rules, and the line prints.
  ['r2r-village-4', 'to audit each other\'s accounts'], // RE-KEYED 2026-12-25: was r2r-village-45; the lowest r2r-village that prints it
];
// RE-KEYED 2026-12-25 (the towns had moved before the pass over every sentence): r2r-city-7 -> r2r-city-1 and r2r-village-0 -> r2r-village-24, the lowest of each family with such a debt
const DEBT_SEEDS = ['r2r-city-1', 'r2r-city-3', 'r2r-village-24']; // r2r-city-9 -> r2r-city-3, the next r2r-city with such a debt: the ties are asked whether the two people can bear them (slips/people)

describe('TAIL-TIES batch 1: the council lines need a ruling body (T1/T5); one state for the debt (T2)', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  it('NOT: under one ruler no tie names the council; the tie keeps its archetype with a line of its own pool', () => {
    const failures = collectSeedFailures(COUNCIL_NOT, ([seed, frag, key]) => {
      const s = born(seed);
      expect(rulingBodyOf(s), seed).toBe(false);
      expect(ties(s).filter((t) => text(t).includes(frag)).map(text), `${seed}: ${frag}`).toEqual([]);
      expect(ties(s).some((t) => t.archetypeKey === key), `${seed}: a ${key} tie still stands`).toBe(true);
      expect(ties(s).filter((t) => /\bcouncil/i.test(text(t))).map(text), seed).toEqual([]);
    });
    expectNoSeedFailures(failures, 'under one ruler no tie names the council, and the tie keeps its archetype');
  });

  it('KEEP: where a body rules, the council line still prints', () => {
    const failures = collectSeedFailures(COUNCIL_KEEP, ([seed, frag]) => {
      const s = born(seed);
      expect(rulingBodyOf(s), seed).toBe(true);
      expect(ties(s).some((t) => text(t).includes(frag)), `${seed}: ${frag}`).toBe(true);
    });
    expectNoSeedFailures(failures, 'where a body rules, the council line still prints');
  });

  it('NOT (T2): "repaid in small amounts ever since" never sits beside "has started repaying"; KEEP: the debt line prints with its sibling', () => {
    const failures = collectSeedFailures(DEBT_SEEDS, (seed) => {
      const debt = ties(born(seed)).filter((t) => /repaid in small amounts ever since/.test(t.description));
      expect(debt.length, `${seed}: the desc[4] debt tie still prints`).toBeGreaterThan(0);
      for (const t of debt) {
        expectAbsentWithAnchor(t.tension, 'has started repaying the debt in coin', 'has offered to clear what is left of the debt in one payment', seed);
        expect(t.tension, seed).toMatch(/has offered to clear what is left of the debt in one payment/);
      }
    });
    expectNoSeedFailures(failures, 'the desc[4] debt tie prints with its sibling second beat, never the started repaying');
  });
});
