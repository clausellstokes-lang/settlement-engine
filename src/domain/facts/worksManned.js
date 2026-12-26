/**
 * domain/facts/worksManned.js: COULD THE PEOPLE HERE MAN THE WORKS (ROUND 2, force, classes 6 and 13, 2026-12-25;
 * docs/chair/2026-12-25/round-2/force.md). The defence scores count which houses stand and never how many people there are, so a city made
 * a village kept its Fortress. No score moves; what a page prints of them asks this one question first.
 *
 * THE MEASURE. The catalogue builds each work, and each house of soldiers, for a size: town walls for a town, a city's walls and a garrison
 * for a city, layered walls and several garrisons for a metropolis. A place with fewer than half the people of the smallest place of that
 * size cannot man it. No birth comes near the line; a place made smaller, or one given works far above its size, does. A palisade, a
 * militia, a levy and a watch are of any place's own size and are never asked.
 *
 * WHAT IT CHANGES IN PRINT (`defenceAsManned`): the badge reads "Lightly defended" at most, and the marks for creatures and for war read Weak
 * at most, each as a famine holds the mark for hunger (`display/threatAssessment.js :: disasterReadinessScore`). The record is not written.
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/coherence/round2Force.test.js
 */
import { POPULATION_RANGES } from '../../data/constants.js';
import { READINESS_CUTS, readinessBandOf } from '../../data/bandLadders.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { SCORE_BAND_CUTS } from './scoreBandCuts.js';

/** The size each work is built for, by its stored name: the smallest size the catalogue offers it at. @type {Readonly<Record<string, 'town' | 'city' | 'metropolis'>>} */
const WALLS_FOR = Object.freeze({ 'Town walls': 'town', Citadel: 'town', 'City walls and gates': 'city', 'Massive walls and fortifications': 'metropolis' });
/** The same for the houses of soldiers. @type {Readonly<Record<string, 'town' | 'city' | 'metropolis'>>} */
const SOLDIERS_FOR = Object.freeze({ Barracks: 'town', Garrison: 'city', 'Multiple garrisons': 'metropolis' });

/** The top of the Weak mark, and of the badge's "Lightly defended". */
const WEAK_TOP = SCORE_BAND_CUTS.adequate - 1;
const LIGHT_TOP = READINESS_CUTS.defensible - 1;

/**
 * Which works are too great for the people there are. A record that holds no number of people is not judged.
 * `citadel` is a citadel alone: a stronghold too great for them, and no long wall beside it that is.
 * @param {unknown} record a settlement @returns {Readonly<{ walls: boolean, citadel: boolean, soldiers: boolean, any: boolean }>}
 */
export function tooFewHands(record) {
  const people = Number(/** @type {{ population?: unknown } | null | undefined} */ (record)?.population);
  const names = people > 0 ? liveInstitutions(/** @type {never} */ (record)).map((h) => String(/** @type {{ name?: unknown } | null} */ (h)?.name ?? '')) : [];
  const over = (/** @type {Readonly<Record<string, 'town' | 'city' | 'metropolis'>>} */ table) => names.some((n) => Object.hasOwn(table, n) && people < POPULATION_RANGES[table[n]].min / 2);
  const walls = over(WALLS_FOR), soldiers = over(SOLDIERS_FOR);
  return Object.freeze({ walls, citadel: walls && !names.some((n) => n !== 'Citadel' && Object.hasOwn(WALLS_FOR, n)), soldiers, any: walls || soldiers });
}

/**
 * The defence profile as the page prints it: the same object where the people there are could man the works.
 * @param {any} record a settlement @returns {any} its `defenseProfile`, or a copy with the badge and the two marks held
 */
export function defenceAsManned(record) {
  const dp = record?.defenseProfile;
  if (!dp || typeof dp !== 'object' || !tooFewHands(record).any) return dp;
  const held = (/** @type {unknown} */ n) => (typeof n === 'number' && Number.isFinite(n) ? Math.min(n, WEAK_TOP) : n);
  const scores = dp.scores && typeof dp.scores === 'object' ? { ...dp.scores, ...('military' in dp.scores ? { military: held(dp.scores.military) } : {}), ...('monster' in dp.scores ? { monster: held(dp.scores.monster) } : {}) } : dp.scores;
  const stored = dp.readiness?.score;
  const readiness = typeof stored === 'number' && stored > LIGHT_TOP ? { ...dp.readiness, ...readinessBandOf(LIGHT_TOP, true), score: LIGHT_TOP } : dp.readiness;
  return { ...dp, scores, readiness };
}
