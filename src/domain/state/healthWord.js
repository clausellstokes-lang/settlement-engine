/**
 * domain/state/healthWord.js: THE ONE WORD FOR A SETTLEMENT'S HEALTH, worked out from its state by one formula (the
 * owner's order of 2026-12-24). The Library prints it beside every settlement, sorts by it and filters by it; the four
 * words are `state/bands.js`'s, and so are their meanings.
 *
 * WHAT IT READS: only what the settlement's own pages already say, so the word can never argue with them.
 *   FIVE PARTS, each 0 (failing) to 100 (sound), each with the same weight:
 *     crime       the printed Safety word (half), the criminals' share of the trade (a quarter), their hold on the ruling
 *                 seat (a quarter);
 *     prosperity  the prosperity word;
 *     legitimacy  how far the people accept who rules;
 *     defence     the settlement's readiness, before its region's danger is taken off, against what a place of its size
 *                 usually has, asked for more of in a dangerous region and for less in a safe one;
 *     food        the share of the food that is missing, softened by how long the stores last against it.
 *   THE SCORE is three quarters the mean of the parts and one quarter the weakest of them: one failing thing drags a
 *   settlement down, and four sound ones cannot hide it.
 *   A CRISIS takes points off, and it bites deeper where what it strikes is already weak: a siege takes more from a place
 *   with little defence and little food than from a well-walled, well-stocked one.
 * THE WORD: Stable, Strained, Vulnerable, Critical by the cuts below. In a crisis it is never better than Strained.
 *
 * A PART THE RECORD DOES NOT HOLD is left out and the others carry the word; a record that holds none of them has no word.
 * A settlement that no longer stands is the caller's business (`SettlementCard`, `LibraryToolbar` ask the saved row).
 *
 * The living world keeps `deriveSystemState`'s four measures for its own sums; this word is what a person reads.
 *
 * Pure: no store, no React, no randomness, no clock, no write.
 */
import { DEFENCE_TUNING } from '../../data/defenceWeights.js';
import { normalizeMonsterThreat } from '../../data/monsterThreat.js';
import { safetyBandOf } from '../display/labelBands.js';
import { SAFETY_RUNG } from '../display/safetyShown.js';
import { activeCrisisTypes, crisisKindOf } from '../facts/crisisKind.js';
import { prosperityLabelOf, prosperityRank01 } from '../prosperityRank.js';

/** @typedef {'crime' | 'prosperity' | 'legitimacy' | 'defence' | 'food'} HealthPart */
/** @typedef {'Stable' | 'Strained' | 'Vulnerable' | 'Critical'} HealthWord */
/** @typedef {{ gapPct?: unknown, deficitPct?: unknown, storageMonths?: unknown }} FoodRecord */
/**
 * What the formula reads of a settlement's record.
 * @typedef {{
 *   tier?: string,
 *   config?: { monsterThreat?: string },
 *   economicState?: { prosperity?: string, safetyProfile?: { safetyLabel?: unknown, blackMarketCapture?: unknown }, foodSecurity?: FoodRecord & { foodRecord?: FoodRecord } },
 *   powerStructure?: { publicLegitimacy?: { score?: unknown }, criminalCaptureState?: unknown },
 *   defenseProfile?: { readiness?: { score?: unknown } },
 * }} HealthRecord
 */

/** The five parts, in the order they are named above. @type {ReadonlyArray<HealthPart>} */
export const HEALTH_PARTS = Object.freeze(['crime', 'prosperity', 'legitimacy', 'defence', 'food']);

/** The least score of each word; anything lower is Critical. */
export const HEALTH_CUTS = Object.freeze({ Stable: 70, Strained: 50, Vulnerable: 25 });

/** How much of the score is the weakest part alone; the rest is the mean of the parts. */
const WEAKEST_SHARE = 0.25;

/** What the printed Safety word is worth, by `SAFETY_RUNG` (0 Dangerous .. 4 Very Safe). */
const SAFETY_WORTH = Object.freeze([5, 35, 62, 85, 100]);
/** What each hundredth of the trade in criminal hands takes off. */
const PER_CRIMINAL_SHARE = 2.3;
/** What the criminals' hold on the ruling seat leaves of it (`people/hallCapture.js :: CAPTURE_LADDER`). */
const SEAT_WORTH = Object.freeze(/** @type {Record<string, number>} */ ({
  none: 100, adversarial: 85, equilibrium: 55, corrupted: 25, capture: 0,
}));

/** What each prosperity word is worth. Total over `prosperityRank.js :: PROSPERITY_LABELS`; an older word takes its rank. */
export const PROSPERITY_WORTH = Object.freeze(/** @type {Record<string, number>} */ ({
  Struggling: 10, Poor: 38, Moderate: 65, Comfortable: 80, Prosperous: 92, Wealthy: 100,
}));

/** Legitimacy: the score at or under which nothing is left, and the points from there to the full mark. */
const LEGITIMACY_FLOOR = 15;
const LEGITIMACY_SPAN = 60;

/** The readiness a place of each size usually has, before its region's danger is taken off; and what that is worth. */
export const USUAL_DEFENCE = Object.freeze(/** @type {Record<string, number>} */ ({
  thorp: 27, hamlet: 30, village: 35, town: 46, city: 72, metropolis: 76,
}));
const USUAL_WORTH = 70;
/** How much of it each region asks for. */
const REGION_ASKS = Object.freeze(/** @type {Record<string, number>} */ ({ heartland: 0.7, frontier: 1, plagued: 1.3 }));

/** Food: what each missing hundredth takes off, and the months of stores that halve it. */
const PER_MISSING_FOOD = 2.5;
const STORES_THAT_HALVE = 24;

/** What each crisis takes off, and the parts it strikes. Total over `facts/crisisKind.js :: CRISIS_KINDS`. */
export const CRISIS_TOLL = Object.freeze(/** @type {Record<string, { points: number, strikes: ReadonlyArray<HealthPart> }>} */ ({
  under_siege: { points: 12, strikes: ['defence', 'food'] },
  famine: { points: 12, strikes: ['food', 'crime'] },
  occupied: { points: 12, strikes: ['legitimacy'] },
  slave_revolt: { points: 10, strikes: ['crime', 'legitimacy'] },
  plague_onset: { points: 8, strikes: ['prosperity', 'food'] },
  monster_pressure: { points: 8, strikes: ['defence'] },
  insurgency: { points: 8, strikes: ['legitimacy', 'crime'] },
  politically_fractured: { points: 8, strikes: ['legitimacy'] },
  wartime: { points: 8, strikes: ['defence', 'prosperity'] },
  succession_void: { points: 6, strikes: ['legitimacy'] },
  recently_betrayed: { points: 6, strikes: ['legitimacy'] },
  infiltrated: { points: 6, strikes: ['legitimacy', 'defence'] },
  indebted: { points: 6, strikes: ['prosperity', 'legitimacy'] },
  mass_migration: { points: 6, strikes: ['food', 'crime'] },
  religious_conversion: { points: 5, strikes: ['legitimacy'] },
}));
/** A crisis of the maker's own takes this much, by how sound the settlement is as a whole. */
const OWN_CRISIS_POINTS = 8;
/** A crisis takes half its points from a part that is sound and one and a half times them from one that has failed. */
const TOLL_AT_WORST = 1.5;

/** @param {number} v */
const held = (v) => Math.max(0, Math.min(100, v));
/** @param {ReadonlyArray<number>} list */
const mean = (list) => list.reduce((a, v) => a + v, 0) / list.length;
/** @param {unknown} v @returns {number | null} */
const numberOf = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/**
 * The parts the record holds, 0 to 100 each.
 * @param {HealthRecord | null | undefined} settlement
 * @returns {Partial<Record<HealthPart, number>>}
 */
export function healthPartsOf(settlement) {
  /** @type {Partial<Record<HealthPart, number>>} */
  const parts = {};
  const economy = settlement?.economicState;
  const powers = settlement?.powerStructure;

  const safety = economy?.safetyProfile;
  const word = safetyBandOf(typeof safety?.safetyLabel === 'string' ? safety.safetyLabel : null);
  if (word && Object.hasOwn(SAFETY_RUNG, word)) {
    const seat = typeof powers?.criminalCaptureState === 'string' && Object.hasOwn(SEAT_WORTH, powers.criminalCaptureState)
      ? SEAT_WORTH[powers.criminalCaptureState] : SEAT_WORTH.none;
    parts.crime = SAFETY_WORTH[SAFETY_RUNG[word]] / 2
      + held(100 - PER_CRIMINAL_SHARE * (numberOf(safety?.blackMarketCapture) ?? 0)) / 4 + seat / 4;
  }

  const prosperity = prosperityLabelOf(economy?.prosperity);
  if (prosperity) {
    parts.prosperity = Object.hasOwn(PROSPERITY_WORTH, prosperity) ? PROSPERITY_WORTH[prosperity] : held(100 * prosperityRank01(prosperity));
  }

  const standing = numberOf(powers?.publicLegitimacy?.score);
  if (standing != null) parts.legitimacy = held((100 * (standing - LEGITIMACY_FLOOR)) / LEGITIMACY_SPAN);

  const readiness = numberOf(settlement?.defenseProfile?.readiness?.score);
  const size = settlement?.tier ?? '';
  const usual = Object.hasOwn(USUAL_DEFENCE, size) ? USUAL_DEFENCE[size] : null;
  if (readiness != null && usual != null) {
    const region = normalizeMonsterThreat(settlement?.config?.monsterThreat);
    /** @type {Record<string, number>} */
    const taken = DEFENCE_TUNING.threat.penalty;
    const own = readiness + (Object.hasOwn(taken, region) ? taken[region] : 0);
    parts.defence = held((USUAL_WORTH * own) / (usual * (Object.hasOwn(REGION_ASKS, region) ? REGION_ASKS[region] : 1)));
  }

  const record = economy?.foodSecurity?.foodRecord ?? economy?.foodSecurity;
  const missing = numberOf(record?.gapPct) ?? numberOf(record?.deficitPct);
  if (missing != null) {
    const lasts = missing > 0 ? (numberOf(record?.storageMonths) ?? 0) / (missing / 100) : 0;
    parts.food = missing > 0 ? held(100 - PER_MISSING_FOOD * missing * (1 - Math.min(1, lasts / STORES_THAT_HALVE) / 2)) : 100;
  }
  return parts;
}

/**
 * The settlement's health: its word, the score behind it (0 to 100) and its parts. Null where the record holds no part.
 * @param {HealthRecord | null | undefined} settlement
 * @returns {{ word: HealthWord, score: number, parts: Partial<Record<HealthPart, number>> } | null}
 */
export function healthOf(settlement) {
  const parts = healthPartsOf(settlement);
  const known = HEALTH_PARTS.filter((p) => parts[p] != null).map((p) => /** @type {number} */ (parts[p]));
  if (known.length === 0) return null;
  const crises = activeCrisisTypes(settlement);
  const toll = crises.reduce((sum, type) => {
    const kind = crisisKindOf(type);
    const of = kind && Object.hasOwn(CRISIS_TOLL, kind) ? CRISIS_TOLL[kind] : null;
    const struck = of ? of.strikes.filter((p) => parts[p] != null).map((p) => /** @type {number} */ (parts[p])) : [];
    return sum + (of ? of.points : OWN_CRISIS_POINTS) * (TOLL_AT_WORST - mean(struck.length ? struck : known) / 100);
  }, 0);
  const score = held((1 - WEAKEST_SHARE) * mean(known) + WEAKEST_SHARE * Math.min(...known) - toll);
  /** @type {HealthWord} */
  const word = score >= HEALTH_CUTS.Stable ? (crises.length ? 'Strained' : 'Stable')
    : score >= HEALTH_CUTS.Strained ? 'Strained'
      : score >= HEALTH_CUTS.Vulnerable ? 'Vulnerable' : 'Critical';
  return { word, score, parts };
}
