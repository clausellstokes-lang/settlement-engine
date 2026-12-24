/**
 * domain/institutions/crisisMoves.js: WHAT EVERY HOUSE DECIDED IN THE CRISES THAT STAND, as it is written on the record and read by the pages
 * (the owner, 2026-12-23: in a crisis "some or all of the institutions, or the relevant institutions, take their contributions from someplace
 * else and give it to the military"). The forge asks the houses (`crisisAnswers.js`) and writes their answers; every reader takes them from
 * here, and nothing is worked out on a page. With the crisis they are gone.
 *
 * Pure: read off the record, nothing written.
 */
import { CRISIS_MOVES, FLOOR_OF_A_RISE, POWERS_OF_CRISIS } from '../../data/crisisMoves.js';
import { bornNameOf } from '../../data/basePowerNames.js';
import { nameOf } from '../rulingPower.js';

/**
 * @typedef {Object} HouseMove
 * @property {string} crisis   the crisis's type
 * @property {string} to       the kind of power it moves to, or `own`: the power the crisis raised
 * @property {string | null} from  the one kind it is taken from, or null: all in proportion
 * @property {number} part     the part of what may move that does, 0 to .5; 0: it would have moved but for its bonds
 * @property {number} [call]   how often its crisis had to call again until the power it calls for had its floor (`crisisAnswers.js`)
 * @property {boolean} [less]  its bonds made it give less, or nothing
 */
/** @typedef {{ house: string, crisis: string, to: string, part: number, call?: number, from?: string }} WrittenMove */

/** The part of a house that never moves. */
export const KEPT_KIND = 'criminal';
/** Whoever rules, as a kind: the part a house owes the seat. */
export const RULER_KIND = 'government';

/** The crises that stand on a record or in a list. @param {unknown} stress @returns {Array<{ type: string }>} */
export function standingCrises(stress) {
  return (Array.isArray(stress) ? stress : stress ? [stress] : []).filter((e) => e && typeof e.type === 'string');
}

/**
 * The row of the power a crisis raised of its own, by the name it was born with (a maker's new name is read through); undefined where none stands.
 * @template {{ faction?: string, name?: string }} F
 * @param {ReadonlyArray<F>} factions @param {string} type @returns {F | undefined}
 */
export function powerOfCrisis(factions, type) {
  const names = POWERS_OF_CRISIS[type];
  if (!names) return undefined;
  return factions.find((f) => {
    const former = /** @type {{ formerNames?: unknown }} */ (f).formerNames;
    return [nameOf(/** @type {never} */ (f)), ...(Array.isArray(former) ? former : [])].some((n) => names.includes(String(bornNameOf(n))) || names.includes(String(n)));
  });
}

/**
 * THE POWER A CRISIS CALLS FOR, by its kind (`own`: the one it raised): the houses' first side where that power stands, else every other side's. Nobody
 * rises where an occupier holds the place, where everybody pulls their own way, and where people leave.
 * @param {string} type @param {boolean} raised the crisis's own power stands @returns {string[]}
 */
export function risingKinds(type, raised) {
  if (type === 'occupied') return [];
  const sides = (CRISIS_MOVES[type] || []).filter((s) => s.to !== 'any' && s.close.length > 0);
  return raised && sides.some((s) => s.to === 'own') ? ['own'] : [...new Set(sides.filter((s) => s.to !== 'own').map((s) => s.to))];
}

/**
 * THE FLOOR OF A RISE (R131, R132; the owner, 2026-12-23: "within the top three powers ... at least as strong as to throw political weight in the
 * crises but that's the floor"): one of the three strongest, and at least half as strong as whoever rules.
 * @param {number} power @param {number} ruler the ruler's strength @param {ReadonlyArray<number>} others every other power's, the ruler's among them @returns {boolean}
 */
export const hasItsFloor = (power, ruler, others) => power >= FLOOR_OF_A_RISE.ofTheRuler * ruler && others.filter((o) => o > power).length < FLOOR_OF_A_RISE.place;

/** What a house may give to a side: its shares but Organized Crime's and the side's own. @param {Readonly<Record<string, number>>} shares @param {string} to @param {string | null} from */
export function freeOf(shares, to, from) {
  return Object.entries(shares).reduce((sum, [kind, v]) => sum + (kind === KEPT_KIND || kind === to || (from !== null && kind !== from) ? 0 : v), 0);
}

/**
 * The answers as they are written: what moved, beside the powers' figures (`powerStructure.crisisMoves`), and the houses that hold back for
 * their bonds, on the record itself (`crisisHolds`): the maker's own.
 * @param {ReadonlyMap<string, HouseMove>} moves @returns {{ crisisMoves: WrittenMove[], crisisHolds: Array<{ house: string, crisis: string, to: string }> }}
 */
export function writtenMoves(moves) {
  const rows = [...moves].map(([house, { from, less, ...move }]) => ({ less, row: { house, ...move, ...(from ? { from } : {}) } }));
  return { crisisMoves: rows.filter(({ row }) => row.part > 0).map(({ row }) => row), crisisHolds: rows.filter(({ less }) => less).map(({ row: { house, crisis, to } }) => ({ house, crisis, to })) };
}

/** The answers written on a record, by the house's name; those that move nothing left out. @param {unknown} powerStructure @returns {Map<string, HouseMove>} */
export function writtenMovesOf(powerStructure) {
  const written = /** @type {{ crisisMoves?: WrittenMove[] } | null | undefined} */ (powerStructure)?.crisisMoves;
  return new Map((Array.isArray(written) ? written : []).filter((m) => m && m.house).map((m) => [m.house, { ...m, from: m.from ?? null }]));
}

/**
 * A house's split with its move laid on it: what moves leaves every kind it may leave in proportion.
 * @param {Readonly<Record<string, number>>} shares summing to one @param {HouseMove} move
 * @returns {{ shares: Readonly<Record<string, number>>, given: number }} the shares left, and the part of the whole house given to `move.to`
 */
export function sharesAfterMove(shares, move) {
  const free = freeOf(shares, move.to, move.from);
  if (!(free > 0)) return { shares, given: 0 };
  return {
    shares: Object.freeze(Object.fromEntries(Object.entries(shares).map(([kind, v]) => [kind, kind === KEPT_KIND || kind === move.to || (move.from !== null && kind !== move.from) ? v : v * (1 - move.part)]))),
    given: free * move.part,
  };
}
