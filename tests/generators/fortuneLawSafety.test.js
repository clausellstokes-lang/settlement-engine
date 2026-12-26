/**
 * fortuneLawSafety.test.js — U5s, SAFETY JUDGED AGAINST THE SIZE'S USUAL (FORTUNE-3, the chair's
 * ruling of 2026-11-20 15:58 UTC), DARK.
 *
 * ⭐ WHAT THIS FILE PROVES. Under the fortune law (version 2) ONLY, the safety term of
 * `computePublicLegitimacy` judges a label ON the calm ladder (`FORTUNE_LAW_TUNING.standing
 * .safetyCalmLadder`, lowest first) against the size's usual range (`standing.safetyUsualRange`):
 * 0 inside it; outside it, the label's own law-1 points LESS those of the nearest band of the
 * range. A label OFF the ladder (a crisis strain, the two governance labels) keeps its law-1
 * points. Under version 1, absent or garbage, every cell computes exactly as today.
 *
 * THE ARMS, in the brief's order (`docs/chair/2026-11-20/content/fortune/briefs/U5-SAFETY.md`):
 *   (a) DARK — every (safety label x size x prosperity x defence label) cell, with no fourth
 *       argument, with 1 and with garbage, is the law-1 call, byte for byte.
 *   (b) LIT — the rule on every ladder label at every size; off-ladder labels keep their points;
 *       a calm city's Unsafe is 0 and a village's is not.
 *   (c) THE LADDER — every label the leaf lists is one `generateSafetyProfile` returns, and the
 *       law-1 points rise strictly along it.
 *   (d) FS4's ARM, born forced — two births a size untouched and two with every dial random
 *       (`instruments/run.sh`'s DIALS), under law 2: the safety term is never below the label's
 *       law-1 term, the score never falls and the band is never lower.
 *       RESTATED FOR A USUAL THAT REACHES ABOVE MODERATE (the chair's tuning of 2026-12-23, by the owner's signing of
 *       2026-12-20; every assertion kept). While every size's usual ended at Moderate, which is worth nothing, the rule
 *       could only give. Safe streets are usual now, so a safe place's ruler gains nothing by them; what the law takes
 *       is never more than what the best band of the size's usual is worth, and with a usual that ends at Moderate the
 *       two sentences are one.
 *       RESTATED ON THE SCORE BEFORE THE CUT OF THE RULER'S RANK (POWER LAW; the chair's ruling of 19:34 UTC on
 *       2026-12-20, by the owner's signing of 19:28 UTC; every assertion kept): the rank rule cuts the score after
 *       the fortune law has spoken (`domain/factions/legitimacyPlace.js`), so the score that "never falls" and its band
 *       are read with the `place` row given back; and the arm adds, at every town, that the stored score is that score
 *       less the cut the place leaf asks, exactly, and that there is no cut wherever the ruler stands first.
 *       THE STORED BAND IS ASSERTED WHOLE AGAIN (the chair's call under the owner's signing, AA-20 point 10): at every
 *       town the stored band tuple is the band of the stored score; and the place row is pinned, the three towns that
 *       carry it and none at the other twenty-two.
 *   (e) the same births without the marker are byte-identical to `_fortuneLawVersion: 1`.
 *
 * Every expectation is COMPUTED from `FORTUNE_LAW_TUNING`, the law-1 safety term read through the
 * public function, and the cuts; none is quoted.
 *
 * @enforced-by this test
 */
import { beforeAll, describe, expect, it } from 'vitest';

import {
  DEFENSE_CONTRIB,
  computePublicLegitimacy,
  legitimacyBandFor,
} from '../../src/generators/factionDynamics.js';
import {
  DEFAULT_FORTUNE_LAW_VERSION,
  FORTUNE_LAW_CONFIG_KEY,
  FORTUNE_LAW_TUNING,
  SIZE_RELATIVE_FORTUNE_LAW_VERSION,
} from '../../src/domain/fortune/fortuneLaw.js';
import { LEGITIMACY_BANDS, READINESS_BANDS } from '../../src/data/bandLadders.js';
import { TIER_ORDER } from '../../src/domain/density/densityBands.js';
import { generateSafetyProfile } from '../../src/generators/safetyProfile.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { legacyConfig } from '../helpers/fortuneLegacyConfig.js';
import { legitimacyCutForPlace, rulerPlaceOf } from '../../src/domain/factions/rulerPlace.js';
import { PLACE_BREAKDOWN_KEY } from '../../src/domain/factions/legitimacyPlace.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const STANDING = /** @type {any} */ (FORTUNE_LAW_TUNING.standing);
const LIT = SIZE_RELATIVE_FORTUNE_LAW_VERSION;
/** @returns {ReadonlyArray<string>} the calm ladder, lowest first, read off the leaf */
const ladder = () => STANDING.safetyCalmLadder;
/** @param {string} tier @returns {[number, number]} the size's usual range as ladder indexes */
const usualIndexes = (tier) => STANDING.safetyUsualRange[tier].map((/** @type {string} */ band) => ladder().indexOf(band));
const PROSPERITY_LABELS = [...Object.keys(STANDING.prosperityPoints), 'Unheard-of'];
const DEFENCE_LABELS = [...new Set([...READINESS_BANDS.map((band) => band.label), ...Object.keys(DEFENSE_CONTRIB)]), 'Moated', null];
/** Labels the function is handed that are NOT on the calm ladder: crisis strains (as
 *  `safetyProfile.js` composes them), the two governance labels, and labels it does not know. */
const OFF_LADDER = [
  'Tense — Plague', 'Strained — Active Siege', 'Desperate — Active Siege', 'Critical — Famine',
  'Controlled — Occupation Curfew', 'Tense — Plague + Active Siege', 'Controlled — Authoritarian',
  'Dangerous — Criminal Governance', 'very safe', 'Unheard-of',
];
const GARBAGE = ['2', '1', NaN, 4, 0, -1, null, {}, [], true];

/** @param {string} prosperity @param {string|null} [safetyLabel] @param {string} [foodLabel] */
const economyOf = (prosperity, safetyLabel = 'Moderate', foodLabel = 'Secure') => ({
  prosperity,
  safetyProfile: { safetyLabel },
  foodSecurity: { label: foodLabel },
});

/** @param {number} n @param {number} lo @param {number} hi */
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

/** The law-1 safety term of a label (today's `safetyContrib`), read through the public function.
 *  @param {string|null} label */
const todaySafety = (label) => computePublicLegitimacy(economyOf('Moderate', label), null, 'town', DEFAULT_FORTUNE_LAW_VERSION).breakdown.safety;

/** The rule, read off the law's table: 0 inside the size's usual range; outside it, the label's
 *  law-1 points less those of the nearest band of the range; a label off the ladder keeps its
 *  law-1 points. @param {string} label @param {string} tier */
function litSafety(label, tier) {
  const index = ladder().indexOf(label);
  if (index < 0) return todaySafety(label);
  const [low, high] = usualIndexes(tier);
  const edge = clamp(index, low, high);
  return todaySafety(label) - todaySafety(ladder()[edge]);
}

// ── the leaf's two rows ───────────────────────────────────────────────────────
describe('the leaf: the calm ladder and each size\'s usual range (DRAFT rows of FORTUNE_LAW_TUNING.standing)', () => {
  it('the calm ladder is five distinct labels, frozen', () => {
    expect(Array.isArray(ladder()), 'FORTUNE_LAW_TUNING.standing.safetyCalmLadder is missing').toBe(true);
    expect(ladder()).toHaveLength(5);
    expect(new Set(ladder()).size).toBe(ladder().length);
    expect(Object.isFrozen(ladder())).toBe(true);
  });

  it('the usual range names only ladder labels, for every size, low never above high, frozen', () => {
    expect(STANDING.safetyUsualRange, 'FORTUNE_LAW_TUNING.standing.safetyUsualRange is missing').toBeTruthy();
    expect(Object.isFrozen(STANDING.safetyUsualRange)).toBe(true);
    expect(Object.keys(STANDING.safetyUsualRange).sort()).toEqual([...TIER_ORDER].sort());
    for (const tier of TIER_ORDER) {
      const range = STANDING.safetyUsualRange[tier];
      expect(range, tier).toHaveLength(2);
      expect(Object.isFrozen(range), tier).toBe(true);
      for (const band of range) expect(ladder(), `${tier}: '${band}' is not on the calm ladder`).toContain(band);
      const [low, high] = usualIndexes(tier);
      expect(low, `${tier}: the range's low is above its high`).toBeLessThanOrEqual(high);
    }
  });
});

// ── (a) DARK ──────────────────────────────────────────────────────────────────
describe('(a) DARK: under law 1 every cell computes exactly as today', () => {
  it('every (safety label x size x prosperity x defence label) cell: no fourth argument, 1 and garbage are the law-1 call', () => {
    let cells = 0;
    const SAFETY_LABELS = [...ladder(), ...OFF_LADDER, null];
    for (const tier of TIER_ORDER) {
      for (const safety of SAFETY_LABELS) {
        for (const prosperity of PROSPERITY_LABELS) {
          for (const defence of DEFENCE_LABELS) {
            const economy = economyOf(prosperity, safety);
            const today = computePublicLegitimacy(economy, /** @type {any} */ (defence), tier, DEFAULT_FORTUNE_LAW_VERSION);
            // the law-1 safety term reads the label alone: the size, the purse and the walls do not move it
            expect(today.breakdown.safety, `${tier} / ${safety}`).toBe(todaySafety(safety));
            const bytes = JSON.stringify(today);
            expect(JSON.stringify(computePublicLegitimacy(economy, /** @type {any} */ (defence), tier)), `${tier} / ${safety} / ${prosperity} / ${defence} / no law`).toBe(bytes);
            for (const law of [undefined, ...GARBAGE]) {
              expect(JSON.stringify(computePublicLegitimacy(economy, /** @type {any} */ (defence), tier, /** @type {any} */ (law))), `${tier} / ${safety} / ${prosperity} / ${defence} / law ${String(law)}`).toBe(bytes);
            }
            cells += 1;
          }
        }
      }
    }
    expect(cells).toBe(TIER_ORDER.length * SAFETY_LABELS.length * PROSPERITY_LABELS.length * DEFENCE_LABELS.length);
  });
});

// ── (b) LIT ───────────────────────────────────────────────────────────────────
describe('(b) LIT: under law 2 safety is judged against the size\'s usual range', () => {
  it('inside the usual range the term is 0; below it, less the bottom band\'s points; above it, less the top band\'s', () => {
    let below = 0;
    let above = 0;
    for (const tier of TIER_ORDER) {
      const [low, high] = usualIndexes(tier);
      ladder().forEach((label, index) => {
        const term = computePublicLegitimacy(economyOf('Moderate', label), null, tier, LIT).breakdown.safety;
        if (index >= low && index <= high) {
          expect(term, `${tier} at ${label}: inside the usual range`).toBe(0);
        } else if (index < low) {
          expect(term, `${tier} at ${label}: below the range`).toBe(todaySafety(label) - todaySafety(ladder()[low]));
          below += 1;
        } else {
          expect(term, `${tier} at ${label}: above the range`).toBe(todaySafety(label) - todaySafety(ladder()[high]));
          above += 1;
        }
      });
    }
    expect(below, 'no size has a band below its range: the lower arm is unproven').toBeGreaterThan(0);
    expect(above, 'no size has a band above its range: the upper arm is unproven').toBeGreaterThan(0);
  });

  it('a label off the ladder keeps its law-1 points at every size', () => {
    for (const tier of TIER_ORDER) {
      for (const label of OFF_LADDER) {
        expect(computePublicLegitimacy(economyOf('Moderate', label), null, tier, LIT).breakdown.safety, `${tier} at ${label}`).toBe(todaySafety(label));
      }
    }
    expect(OFF_LADDER.filter((label) => todaySafety(label) !== 0).length, 'every off-ladder label is worth 0 today: the arm is vacuous').toBeGreaterThan(0);
  });

  it('every cell is the rule; only the safety term moves; the score is 50 plus the breakdown and the band is the cuts\'', () => {
    for (const tier of TIER_ORDER) {
      for (const safety of [...ladder(), ...OFF_LADDER]) {
        for (const prosperity of PROSPERITY_LABELS) {
          for (const defence of DEFENCE_LABELS) {
            const lit = computePublicLegitimacy(economyOf(prosperity, safety), /** @type {any} */ (defence), tier, LIT);
            const calm = computePublicLegitimacy(economyOf(prosperity, ladder()[usualIndexes(tier)[0]]), /** @type {any} */ (defence), tier, LIT);
            expect(lit.breakdown.safety, `${tier} / ${safety}`).toBe(litSafety(safety, tier));
            expect({ ...lit.breakdown, safety: 0 }).toEqual({ ...calm.breakdown, safety: 0 });
            const { prosperity: p, safety: s, defense: d, food: f } = lit.breakdown;
            expect(lit.score).toBe(clamp(50 + p + s + d + f, 0, 100));
            expect(lit.label).toBe(legitimacyBandFor(lit.score).label);
            expect(Object.keys(lit)).toEqual(Object.keys(calm));
          }
        }
      }
    }
  });

  it('a calm city\'s Unsafe streets are 0 under the law, and a village\'s are not', () => {
    const term = (/** @type {string} */ tier, /** @type {string} */ label, /** @type {unknown} */ law) => computePublicLegitimacy(economyOf('Moderate', label), null, tier, /** @type {any} */ (law)).breakdown.safety;
    expect(term('city', 'Unsafe', LIT)).toBe(0);
    expect(term('city', 'Unsafe', DEFAULT_FORTUNE_LAW_VERSION)).toBeLessThan(0);
    expect(term('village', 'Unsafe', LIT)).toBeLessThan(0);
    expect(term('village', 'Unsafe', LIT)).toBe(litSafety('Unsafe', 'village'));
  });

  it('a size off the table reads the town\'s range', () => {
    for (const label of [...ladder(), ...OFF_LADDER]) {
      expect(computePublicLegitimacy(economyOf('Moderate', label), null, 'Unheard-of', LIT).breakdown.safety, label).toBe(litSafety(label, 'town'));
    }
  });
});

// ── (c) THE LADDER ────────────────────────────────────────────────────────────
describe('(c) THE LADDER: the leaf\'s labels are the safety profile\'s, and their points rise', () => {
  it('every label the leaf lists is one generateSafetyProfile returns (a grid of sizes and dials)', () => {
    const returned = new Set();
    for (const tier of TIER_ORDER) {
      for (let military = 0; military <= 100; military += 10) {
        for (let criminal = 0; criminal <= 100; criminal += 10) {
          returned.add(generateSafetyProfile({ priorityMilitary: military, priorityCriminal: criminal }, tier, []).safetyLabel);
        }
      }
    }
    for (const label of ladder()) expect([...returned], `'${label}' is never returned by generateSafetyProfile`).toContain(label);
  });

  it('the law-1 points rise strictly along the ladder, lowest first', () => {
    for (let i = 1; i < ladder().length; i += 1) {
      expect(todaySafety(ladder()[i]), `${ladder()[i]} above ${ladder()[i - 1]}`).toBeGreaterThan(todaySafety(ladder()[i - 1]));
    }
  });
});

// ── (d) and (e): born, forced ─────────────────────────────────────────────────
/** The DIALS of `docs/chair/2026-11-20/content/fortune/instruments/run.sh`: every dial random. */
const DIALS = {
  tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat',
  nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true,
  magicExists: true, contentProfile: 'grounded',
};
const ARM = TIER_ORDER.flatMap((tier) => [0, 1].flatMap((k) => [
  { tier, seed: `u5s-${tier}-${k}`, dials: {} },
  { tier, seed: `u5s-dials-${tier}-${k}`, dials: DIALS },
]));
/** THE WITNESS: a calm city born on Unsafe streets, the one cell where the rule gives, so the arm
 *  below is not proven only on terms that stand still. Its label is asserted, not assumed.
 *  ANOTHER SEED since 2026-12-23: seed 2 of the set hxd is Moderate now, and so are the streets of
 *  most cities at untouched settings; the first calm Unsafe city of the set with every dial random
 *  whose ruler stands first is seed 13. */
const WITNESS = { tier: 'city', seed: 'hxd-city-13', dials: DIALS };
const SEEDS = [...ARM, WITNESS];
/** @param {string} tier @param {string} seed @param {Record<string, unknown>} dials @param {Record<string, unknown>} [law]
 *  the marker forced AFTER birthConfig; absent, the town is born from a LEGACY config (the law's key deleted, whatever the dial) */
const birth = (tier, seed, dials, law) => generateSettlementPipeline(
  law ? { ...birthConfig({ ...DEFAULT_CONFIG, settType: tier, ...dials }), ...law } : legacyConfig({ ...DEFAULT_CONFIG, settType: tier, ...dials }),
  null,
  { seed, customContent: {} },
);
/** The bytes of a born town with the law's own key dropped wherever the config is echoed. */
const bytesWithoutMarker = (/** @type {unknown} */ town) => JSON.stringify(town, (key, value) => (key === FORTUNE_LAW_CONFIG_KEY ? undefined : value));
/** A band's rank, highest first (`LEGITIMACY_BANDS`): a LOWER rank is a HIGHER band. @param {string} label */
const rankOf = (label) => LEGITIMACY_BANDS.findIndex((band) => band.label === label);
/** The score before the cut of the ruler's rank: the stored score with its `place` row given back. @param {any} legitimacy */
const beforeCutOf = (legitimacy) => legitimacy.score - (legitimacy.breakdown?.[PLACE_BREAKDOWN_KEY] ?? 0);
/** The cut the place leaf asks at the town's settled place, never past the score before it. @param {any} town */
const cutOf = (town) => Math.min(legitimacyCutForPlace(rulerPlaceOf(town)), Math.max(0, beforeCutOf(town.powerStructure.publicLegitimacy)));
/** The band tuple of a legitimacy object (everything but the score and its terms). @param {any} legitimacy */
const tupleOf = (legitimacy) => {
  const { score: _s, breakdown: _b, ...rest } = legitimacy;
  return rest;
};
/** THE PLACE ROW, PINNED (the chair's call, AA-20 point 10): the towns of the arm that carry a `place` row under law 2, the
 *  ruler lower than first (the cut of that place). Every other town of the arm carries none. RE-PINNED 2026-12-22 (the grid of
 *  governments: who holds the seat is decided by the powers' strength and the office): eight towns, the ruler second, third or fourth
 *  (was three, each second). */
// MEASURED AGAIN 2026-12-23 (every major power for every settlement, 81215189b0): village-0 and village-1 out (their rulers lead), thorp-1 and dials-hamlet-0 in
// AND AGAIN THAT DAY (the tuning: which houses stand): seven towns; the two towns with random dials out (their rulers lead), dials-hamlet-1 in
// RE-MEASURED 2026-12-26 (JOIN 7, the births of the joined lanes): six towns of the 25 carry it
const PLACE_ROWS = Object.freeze({ 'u5s-thorp-1': -3, 'u5s-dials-hamlet-0': -3, 'u5s-dials-city-0': -6, 'u5s-dials-city-1': -6, 'u5s-dials-metropolis-0': -3, 'hxd-city-13': -3 });
/** Where each of those rulers stands among the powers. */
const PLACES = Object.freeze({ 'u5s-thorp-1': 2, 'u5s-dials-hamlet-0': 2, 'u5s-dials-city-0': 3, 'u5s-dials-city-1': 3, 'u5s-dials-metropolis-0': 2, 'hxd-city-13': 2 });

/** @type {Record<string, { lit: any, one: any, none: any }>} */
const births = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const { tier, seed, dials } of SEEDS) {
    births[seed] = {
      lit: birth(tier, seed, dials, { [FORTUNE_LAW_CONFIG_KEY]: LIT }),
      one: birth(tier, seed, dials, { [FORTUNE_LAW_CONFIG_KEY]: DEFAULT_FORTUNE_LAW_VERSION }),
      none: birth(tier, seed, dials),
    };
  }
}, 600_000);

/** The most the law may take at a size: what the best band of its usual range is worth. @param {string} tier */
const usualWorth = (tier) => Math.max(0, todaySafety(ladder()[usualIndexes(tier)[1]]));

describe('(d) FS4\'s ARM, born forced: under law 2 no score before the cut of the ruler\'s rank falls by more than the size\'s usual is worth', () => {
  it('two births a size untouched and two with every dial random', () => {
    for (const tier of TIER_ORDER) expect(ARM.filter((s) => s.tier === tier)).toHaveLength(4);
  });

  it('the witness moves: a calm city on Unsafe streets, whose safety term rises under the law', () => {
    const town = births[WITNESS.seed].lit;
    const label = town.economicState.safetyProfile.safetyLabel;
    expect(ladder(), `${WITNESS.seed}: the witness is no longer on the calm ladder ('${label}')`).toContain(label);
    expect(town.powerStructure.publicLegitimacy.breakdown.safety, `${WITNESS.seed} at ${label}: the term did not move`).toBeGreaterThan(todaySafety(label));
  });

  for (const { tier, seed } of SEEDS) {
    it(`${seed}: the safety term is the rule on the town's own label, never below its law-1 term less what the size's usual is worth; nor the score before the cut of the ruler's rank`, () => {
      const town = births[seed].lit;
      const legitimacy = town.powerStructure.publicLegitimacy;
      const label = town.economicState?.safetyProfile?.safetyLabel;
      expect(typeof label, `${seed}: a born town carries its safety label`).toBe('string');
      expect(legitimacy.breakdown.safety, `${seed} at ${label}`).toBe(litSafety(label, tier));
      expect(legitimacy.breakdown.safety, `${seed} at ${label}: below its law-1 term less the usual's worth`).toBeGreaterThanOrEqual(todaySafety(label) - usualWorth(tier));
      const { prosperity, safety, defense, food, merits = 0 } = legitimacy.breakdown; // FORTUNE U5a: the merits of rule, added after the sum's clamp
      const score = beforeCutOf(legitimacy); // the score before the cut of the ruler's rank
      expect(score - merits).toBe(clamp(50 + prosperity + safety + defense + food, 0, 100));
      // `before` is the same town's score before THIS UNIT (the safety term judged by size), not before the cut of the ruler's
      // rank: the score before the cut less this unit's term plus the law-1 term (no `place` row and no merits in it)
      const before = clamp(50 + prosperity + todaySafety(label) - usualWorth(tier) + defense + food, 0, 100);
      expect(score, `${seed}: the score before the cut of the ruler's rank fell`).toBeGreaterThanOrEqual(before);
      expect(rankOf(legitimacyBandFor(score).label), `${seed}: the band before the cut of the ruler's rank fell`).toBeLessThanOrEqual(rankOf(legitimacyBandFor(before).label));
    });

    it(`${seed}: the stored score is the score before the cut of the ruler's rank less the cut, exactly; no cut where the ruler stands first`, () => {
      const town = births[seed].lit;
      const legitimacy = town.powerStructure.publicLegitimacy;
      expect(legitimacy.score, `${seed}: the stored score is not the score before the cut less the cut`).toBe(beforeCutOf(legitimacy) - cutOf(town));
      if (rulerPlaceOf(town) === 1) {
        expect(cutOf(town), `${seed}: the ruler stands first`).toBe(0);
        expect(Object.hasOwn(legitimacy.breakdown, PLACE_BREAKDOWN_KEY), `${seed}: a cut row where the ruler stands first`).toBe(false);
      }
    });

    it(`${seed}: the stored band is the band of the stored score, whole`, () => {
      const legitimacy = births[seed].lit.powerStructure.publicLegitimacy;
      expect(tupleOf(legitimacy), seed).toEqual(tupleOf({ ...legitimacyBandFor(legitimacy.score) }));
    });
  }

  it('the place row, pinned: the six towns of the arm that carry it, and none at the other nineteen', () => {
    expect(SEEDS).toHaveLength(25);
    const rows = Object.fromEntries(SEEDS.map(({ seed }) => [seed, births[seed].lit.powerStructure.publicLegitimacy.breakdown[PLACE_BREAKDOWN_KEY]]).filter(([, row]) => row !== undefined));
    expect(rows).toEqual(PLACE_ROWS);
    expect(Object.fromEntries(Object.keys(PLACE_ROWS).map((seed) => [seed, rulerPlaceOf(births[seed].lit)]))).toEqual(PLACES);
  });
});

// "without the marker" means a LEGACY config (the law's key deleted), not a bare birthConfig that mints the dial
describe('(e) without the marker every birth is byte-identical to _fortuneLawVersion: 1', () => {
  for (const { seed } of SEEDS) {
    it(`${seed}`, () => {
      const { none, one } = births[seed];
      expect(bytesWithoutMarker(none)).toBe(JSON.stringify(none));
      expect(bytesWithoutMarker(one)).toBe(bytesWithoutMarker(none));
    });
  }
});
