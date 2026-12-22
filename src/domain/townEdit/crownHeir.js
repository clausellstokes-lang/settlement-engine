/**
 * domain/townEdit/crownHeir.js: WHO FOLLOWS A RULER WHO IS REMOVED (REMOVING 1, (d); the owner's word of 2026-12-22, of a ruler born to
 * the title: "At least until a user removes them through edit."). The seat never moves to another power.
 *
 * UNDER A CROWN it goes to the person of the settlement who holds a tie of the kind `family` with the one removed: an inseparable tie
 * before a close one before a distant one, then A to Z by name. That person becomes the first of the power in the seat, at no share of
 * their own where they were no member, as a change of ruler seats its first (rulerChoose.js); the others keep their order after them.
 * A regent wears no crown, so a regent's place passes as every other. With no such person, and under every other way of ruling, the
 * power's next first follows by rule R-7 of removePerson.js.
 *
 * THE GOVERNMENT'S NAME AND TITLE take the form of the new ruler where the grid has two (a queen after a king): `governmentOfNewRuler`.
 * Draws nothing. Each changes the record it is handed in place.
 * @enforced-by tests/domain/townEdit/removalKeepsTheSeat.test.js
 */
import { isOfficeStandIn } from '../dossier/seatHolder.js';
import { seatPowerOf } from '../seat/governmentRecord.js';
import { seatOfficeOf } from '../seat/seatOffice.js';
import { RELATIONSHIP_STRENGTHS } from '../../generators/people/ties.js';
import { boxOfSeat, governmentNameFollows, layBox, openBoxesOf, rulerSexOf } from './governmentChoose.js';

/** @typedef {Record<string, any>} Rec */

const membershipOf = (/** @type {Rec} */ p, /** @type {string} */ power) => (Array.isArray(p.memberships) ? p.memberships : []).find((/** @type {Rec} */ m) => m?.power === power);
/** The family's strengths, the nearest first. @type {ReadonlyArray<string>} */
const NEAREST = [...RELATIONSHIP_STRENGTHS.family].reverse();
const nearness = (/** @type {unknown} */ strength) => { const at = NEAREST.indexOf(String(strength)); return at < 0 ? NEAREST.length : at; };

/**
 * The heir of a crown, read while the ties of the one who leaves still stand; null where no kin of theirs lives here, or no crown is worn.
 * @param {Rec} settlement the record, its people already without the one who leaves @param {string} goneId @returns {Rec | null}
 */
export function heirOf(settlement, goneId) {
  if (!seatOfficeOf(settlement.powerStructure)?.crown) return null;
  /** @type {Map<string, number>} */
  const kin = new Map();
  for (const t of Array.isArray(settlement.relationships) ? settlement.relationships : []) {
    if (t?.type !== 'family' || (t.from !== goneId && t.to !== goneId)) continue;
    const other = String(t.from === goneId ? t.to : t.from);
    kin.set(other, Math.min(kin.get(other) ?? NEAREST.length, nearness(t.strength)));
  }
  const name = (/** @type {Rec} */ p) => String(p.name ?? '');
  return (Array.isArray(settlement.npcs) ? settlement.npcs : []).filter((/** @type {Rec} */ p) => kin.has(String(p?.id)) && !p.ousted && !isOfficeStandIn(p))
    .sort((/** @type {Rec} */ a, /** @type {Rec} */ b) => Number(kin.get(String(a.id))) - Number(kin.get(String(b.id))) || (name(a) < name(b) ? -1 : 1))[0] ?? null;
}

/**
 * The crown passes to the heir. @param {Rec} settlement @param {string} goneId
 * @returns {Array<[string, string]>} each person whose place in the power moved, with the cause
 */
export function crownPasses(settlement, goneId) {
  const heir = heirOf(settlement, goneId);
  if (!heir) return [];
  const power = seatPowerOf(settlement);
  if (!membershipOf(heir, power)) heir.memberships = [...(Array.isArray(heir.memberships) ? heir.memberships : []), { power, rank: null, share: 0, veiled: false }];
  const rankOf = (/** @type {Rec} */ p) => membershipOf(p, power).rank ?? Infinity;
  const members = settlement.npcs.filter((/** @type {Rec} */ p) => membershipOf(p, power));
  const line = [heir, ...members.filter((/** @type {Rec} */ p) => p !== heir).sort((/** @type {Rec} */ a, /** @type {Rec} */ b) => (rankOf(a) === rankOf(b) ? 0 : rankOf(a) - rankOf(b)))];
  /** @type {Array<[string, string]>} */
  const moved = [];
  line.forEach((p, i) => {
    const rank = i < 3 ? i + 1 : null;
    if (membershipOf(p, power).rank === rank) return;
    p.memberships = p.memberships.map((/** @type {Rec} */ m) => (m.power === power ? { ...m, rank } : m));
    moved.push([String(p.id), p === heir ? 'crown_passed' : 'rank_closed']);
  });
  return moved;
}

/**
 * The government's name and title in the form of the one who now sits in the seat, where the grid has two forms and the name is still the
 * grid's own (a maker's name is never touched). @param {Rec} settlement @returns {boolean} did it change?
 */
export function governmentOfNewRuler(settlement) {
  const seat = settlement.powerStructure?.seat;
  const box = seat ? boxOfSeat(seat, openBoxesOf(settlement)) : null;
  const sex = seat?.sex ? rulerSexOf(settlement) : null;
  if (!box || !sex || sex === seat.sex || ![box.name, box.femaleName].includes(seat.name)) return false;
  layBox(settlement, box, seat, seat.why ?? null);
  governmentNameFollows(settlement, String(seat.name || ''), settlement.powerStructure.seat.name);
  return true;
}
