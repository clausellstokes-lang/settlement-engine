/**
 * domain/seat/seatContest.js: WHO HOLDS THE SEAT AT A BIRTH (GOVERNMENT TWO 3), by the ranking of the powers and by
 * legitimacy (the owner's word: "ruling seat is determined by power ranking and legitimacy, the expression of government
 * is the only thing nudged here"). No roll, no leaning, no coup's factor: a birth is not a coup.
 *
 *   1. THE OLD ORDER is told by the government house that stands: a lord's or royal house, the Nobility; a merchants' hall,
 *      the Merchants; a guilds' hall, the Artisans; else the Elders or the Officials. In a thorp a Lord's reeve is the
 *      Elders under a steward: there is no Nobility there.
 *   2. THE OFFICE is a weight of its own (`OFFICE_WEIGHT`), lent to the old order.
 *   3. THE CONTEST: the old order keeps the seat while (its own weight + the office) times the factor of its legitimacy band
 *      is not below the strongest other power's own weight. A tie keeps it. Else the strongest takes it.
 *   4. AN OCCUPIER holds the seat while the occupation stands; the contest is run all the same, for the standing seat.
 *
 * The weights are the power step's raw points, with the crisis's factors in them and nothing of a government. A movement, a
 * bloc or a crisis's council is no power and is never handed in. Pure.
 * @enforced-by tests/domain/seat/birthContest.test.js
 */
import { GOVERNMENT_HOUSES } from '../../data/governmentGrid.js';

/** @typedef {import('../../data/governmentGrid.js').GridPower} GridPower */

/** What the office itself weighs IN THE CONTEST, by size. @type {Readonly<Record<string, number>>} */
export const OFFICE_WEIGHT = Object.freeze({ thorp: 24, hamlet: 24, village: 24, town: 25, city: 26, metropolis: 28 });

/** What the office adds to the holder's PRINTED figure, by size: a value of its own, apart from the contest's.
 * @type {Readonly<Record<string, number>>} */
export const OFFICE_PRINTED = Object.freeze({ thorp: 24, hamlet: 24, village: 24, town: 25, city: 26, metropolis: 28 });

/**
 * STRONG MAGIC MAKES THE MAGES STRONG: above `from` points of magic each further point adds `perPoint` to the Mages' own
 * weight. `perPoint` is the size's: a city's and a metropolis's three quarters, and the steeper step of villages and towns.
 * @type {Readonly<{ from: number, perPoint: Readonly<Record<string, number>> }>}
 */
export const STRONG_MAGIC = Object.freeze({
  from: 60,
  perPoint: Object.freeze({ thorp: 0, hamlet: 0, village: 0.75, town: 0.75, city: 0.75, metropolis: 0.75 }),
});

/** Between two challengers of one weight, the forge's own order. @type {ReadonlyArray<GridPower>} */
const CHALLENGERS = Object.freeze(/** @type {GridPower[]} */ (['merchants', 'nobility', 'military', 'religion', 'artisans', 'crime', 'mages', 'folk']));

/** What strong magic adds to the Mages' own weight at a size. @param {number} magic 0 to 100 @param {string} tier @returns {number} */
export const strongMagicWeight = (magic, tier) => Math.max(0, magic - STRONG_MAGIC.from) * (STRONG_MAGIC.perPoint[tier] ?? 0);

/** The power whose the seat was before the contest, by the government house that stands.
 * @param {ReadonlyArray<string>} houses the names of the houses that stand @returns {GridPower} */
export function oldOrderOf(houses) {
  const powers = houses.map((h) => (Object.hasOwn(GOVERNMENT_HOUSES, h) ? GOVERNMENT_HOUSES[h].power : 'folk'));
  return /** @type {GridPower[]} */ (['nobility', 'merchants', 'artisans']).find((p) => powers.includes(p)) ?? 'folk';
}

/**
 * @typedef {Object} SeatAnswer
 * @property {GridPower} power     who holds the seat now (the occupiers while an occupation stands)
 * @property {GridPower} standing  who holds it by the contest
 * @property {'alone'|'strongest'|'good_name'|'bad_name'|'occupied'} why    why `power` holds it, a key
 * @property {'alone'|'strongest'|'good_name'|'bad_name'} standingWhy
 */

/**
 * @param {{ own: Readonly<Partial<Record<GridPower, number>>>, office: number, houses: ReadonlyArray<string>, legitimacy: number, crisis?: ReadonlyArray<string> }} from
 *   own: each power's own weight, only powers that count; office: `OFFICE_WEIGHT` with the crisis's factor in it;
 *   legitimacy: the factor of the band the place's legitimacy stands in; crisis: the types of the crises that stand
 * @returns {SeatAnswer}
 */
export function seatOf({ own, office, houses, legitimacy, crisis = [] }) {
  const old = oldOrderOf(houses);
  const held = (own[old] ?? 0) + office;
  /** @type {GridPower | null} */ let best = null;
  for (const p of CHALLENGERS) if (p !== old && (own[p] ?? 0) > (best === null ? 0 : own[best] ?? 0)) best = p;
  const most = best === null ? 0 : own[best] ?? 0;
  const standing = best === null || held * legitimacy >= most ? old : best;
  const standingWhy = best === null ? 'alone' : standing === old ? (held < most ? 'good_name' : 'strongest') : (held >= most ? 'bad_name' : 'strongest');
  return crisis.includes('occupied') ? { power: 'occupiers', standing, why: 'occupied', standingWhy } : { power: standing, standing, why: standingWhy, standingWhy };
}
