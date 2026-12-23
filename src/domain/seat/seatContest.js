/**
 * domain/seat/seatContest.js: WHO HOLDS THE SEAT AT A BIRTH (GOVERNMENT TWO 3), by the ranking of the powers and by
 * legitimacy, and not always the strongest (the owner's word: "There's a correlation"; "Make it 6 out of 10"). No roll, no
 * leaning, no coup's factor: a birth is not a coup.
 *
 *   A POWER'S FIGURE IS ITS OWN STRENGTH AND NOTHING ELSE. Holding the seat adds nothing to it. The Elders and the Officials
 *   have a weight of their own too (`FOLK_WEIGHT`), and stand on the list while they hold the seat.
 *   1. WHO HELD IT BEFORE is told by the government house that stands: a lord's or royal house, the Nobility; a merchants' hall,
 *      the Merchants; a guilds' hall, the Artisans; else the Elders or the Officials. In a thorp a Lord's reeve is the Elders
 *      under a steward: there is no Nobility there.
 *   2. THE OFFICE counts in the contest and nowhere else (`OFFICE_WEIGHT`): much where a government house stands, little where
 *      none does.
 *   3. THE CONTEST: they keep the seat while (their own weight + the office) times the factor of their legitimacy band is not
 *      below the strongest other power's own weight. A tie keeps it. Else the strongest other power takes it.
 *   4. AN OCCUPIER holds the seat while the occupation stands; the contest is run all the same, for the standing seat.
 *
 * The weights are the power step's raw points, with the crisis's factors in them and nothing of a government. A movement, a
 * bloc or a crisis's council is no power and is never handed in. Pure.
 * @enforced-by tests/domain/seat/birthContest.test.js
 */
import { GOVERNMENT_HOUSES } from '../../data/governmentGrid.js';

/** @typedef {import('../../data/governmentGrid.js').GridPower} GridPower */

/** The Elders' and the Officials' own weight, by size. @type {Readonly<Record<string, number>>} */
export const FOLK_WEIGHT = Object.freeze({ thorp: 22, hamlet: 22, village: 22, town: 23, city: 24, metropolis: 26 });

/** What the office weighs in the contest: where a government house stands, and where none does. */
export const OFFICE_WEIGHT = Object.freeze({ housed: 22, bare: 6 });

/** What an occupier weighs above the Elders or the Officials of the size (and never less than the strongest other power). */
export const OCCUPIER_ABOVE_FOLK = 20;

/**
 * STRONG MAGIC MAKES THE MAGES STRONG: above `from` points of magic each further point adds `perPoint` to the Mages' own
 * weight. `perPoint` is the size's: three quarters in a city and a metropolis; in a village and a town 0.45, the step at which the
 * Mages hold the seat in about three of a hundred places that have an arcane house where magic is set high (81 to 100), and in
 * none where it is low.
 * @type {Readonly<{ from: number, perPoint: Readonly<Record<string, number>> }>}
 */
export const STRONG_MAGIC = Object.freeze({
  from: 60,
  perPoint: Object.freeze({ thorp: 0, hamlet: 0, village: 0.45, town: 0.45, city: 0.75, metropolis: 0.75 }),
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
 * WHY A POWER HOLDS THE SEAT, a key (`data/governmentWhyLines.js` has the words): `alone`; `strongest`, nobody's figure is as
 * high; `old_order` or `none_stronger`, another's is equal (held before, or taken); `good_name`, held before, another is
 * stronger, and the place still trusts them; `old_order_over`, the same without the trust; `bad_name`, taken from one that would
 * have kept it in an ordinary year; `occupied`.
 * @typedef {'alone'|'strongest'|'none_stronger'|'old_order'|'good_name'|'old_order_over'|'bad_name'|'occupied'} SeatWhyKey
 */
/**
 * @typedef {Object} SeatAnswer
 * @property {GridPower} power     who holds the seat now (the occupiers while an occupation stands)
 * @property {GridPower} standing  who holds it by the contest
 * @property {boolean} kept        the standing holder is the one who held it before
 * @property {SeatWhyKey} why          why `power` holds it
 * @property {SeatWhyKey} standingWhy
 */

/**
 * @param {{ own: Readonly<Partial<Record<GridPower, number>>>, office: number, houses: ReadonlyArray<string>, legitimacy: number, trusted?: boolean, crisis?: ReadonlyArray<string> }} from
 *   own: each power's own weight, only powers that count, the folk's among them; office: `OFFICE_WEIGHT` with the crisis's
 *   factor in it; legitimacy: the factor of the band BEFORE the cut for the ruler's place (in a crisis that is not the ruler's doing, of the band
 *   before it came); trusted: the place trusts them today; crisis: the types that stand
 * @returns {SeatAnswer}
 */
export function seatOf({ own, office, houses, legitimacy, trusted = legitimacy > 1, crisis = [] }) {
  const old = oldOrderOf(houses);
  const oldOwn = own[old] ?? 0;
  const others = CHALLENGERS.filter((p) => p !== old && p !== 'folk' && (own[p] ?? 0) > 0); // the folk challenge nobody: they stand while they hold
  const best = others.reduce((/** @type {GridPower|null} */ top, p) => (top === null || (own[p] ?? 0) > (own[top] ?? 0) ? p : top), null);
  const most = best === null ? 0 : own[best] ?? 0;
  const kept = best === null || (oldOwn + office) * legitimacy >= most;
  const standing = kept || best === null ? old : best;
  /** @type {SeatWhyKey} */ let standingWhy;
  if (best === null) standingWhy = 'alone';
  else if (kept) standingWhy = keptWhy(oldOwn, most, trusted);
  else if (oldOwn + office >= most) standingWhy = 'bad_name';
  else standingWhy = others.some((p) => p !== best && own[p] === most) || (old !== 'folk' && oldOwn === most) ? 'none_stronger' : 'strongest';
  const occupied = crisis.includes('occupied');
  return { power: occupied ? 'occupiers' : standing, standing, kept, why: occupied ? 'occupied' : standingWhy, standingWhy };
}

/** Why the one who held the seat before keeps it, where another power stands. @param {number} own @param {number} most the strongest other's figure
 * @param {boolean} trusted @returns {'strongest'|'old_order'|'good_name'|'old_order_over'} */
function keptWhy(own, most, trusted) {
  return own > most ? 'strongest' : own === most ? 'old_order' : trusted ? 'good_name' : 'old_order_over';
}

/**
 * THE REASON ASKED AGAIN ON THE FINISHED LIST (the chair, 2026-12-23): powers join the list and leave it after the contest, and their
 * figures move. The rule is the contest's own: `alone` where no other power stands, else what the figures and the trust say. An
 * occupation and a lost trust stay what they are, and so does no reason at all.
 * @template {string|null} K @param {K} why
 * @param {{ own: number, others: ReadonlyArray<number>, trusted: boolean, kept?: boolean }} list the holder's figure and each other power's as they now
 *   stand; kept: they held the seat before the contest (asked only where the figures are equal and `why` does not tell)
 * @returns {K|SeatWhyKey}
 */
export function whyOnTheList(why, { own, others, trusted, kept = true }) {
  if (why === null || why === 'bad_name' || why === 'occupied') return why;
  if (!others.length) return 'alone';
  const asked = keptWhy(own, Math.max(...others), trusted);
  return asked === 'old_order' && (why === 'none_stronger' || (why === 'strongest' && !kept)) ? 'none_stronger' : asked;
}
