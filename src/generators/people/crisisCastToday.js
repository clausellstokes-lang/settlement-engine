/**
 * generators/people/crisisCastToday.js: WHO A CRISIS TOUCHES, READ ON THE SETTLEMENT AS IT STANDS.
 *
 * `castsToday` casts every crisis of a record by the one function a forging casts them with (`domain/crisis/crisisCast.js`), the gravest
 * first, with no roll; nobody new is made. `withItsOwn` adds whoever the crisis itself brought (`voice`): the first of the power it
 * raised, as they stand today, else the people it made, while they are here.
 *
 * AT A BIRTH (`settleCastsToRecord`, under the grid's law): the step that casts the crises runs before the houses give their last answer
 * and before the last figures, so the cast is read once more on the finished record. Its hooks, its page and what its people want are all
 * read off the cast, and none of them is written before this.
 * AFTER A CHANGE the door asks the same (`domain/townEdit/crisisCastsAnew.js`).
 * @enforced-by tests/domain/townEdit/crisisCastsAnew.test.js
 */
import { deriveCrisisCast, raisedVoiceOf } from '../../domain/crisis/crisisCast.js';
import { ruledByTheGrid } from '../../domain/seat/seatLaw.js';
import { STRESS_SEVERITY_WEIGHT } from '../stressGenerator.js';

/** @typedef {Record<string, any>} Rec */

const list = (/** @type {unknown} */ v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
/** The part of one the crisis itself brought. */
const BROUGHT = 'voice';

/** The crises of a record: none, one, or a list. @param {Rec | null | undefined} s @returns {Rec[]} */
export const crisesStanding = (s) => list([s?.stress].flat());

/** Each crisis of the record cast as at its forging on the settlement as it stands, by its type. @param {Rec} settlement @returns {Map<string, Rec>} */
export function castsToday(settlement) {
  const weightOf = (/** @type {Rec} */ e) => /** @type {Record<string, number>} */ (STRESS_SEVERITY_WEIGHT)[String(e.type)] || 0;
  const ranked = crisesStanding(settlement).map((e, at) => ({ e, at })).sort((a, b) => weightOf(b.e) - weightOf(a.e) || a.at - b.at).map(({ e }) => e);
  return /** @type {Map<string, Rec>} */ (deriveCrisisCast(/** @type {never} */ (settlement), /** @type {never} */ (ranked), String(settlement._seed ?? settlement.id), {}));
}

/** A cast of today with whoever the crisis itself brought, from the one it takes the place of. @param {Rec} settlement @param {string} type @param {Rec} fresh @param {Rec} stood @returns {Rec} */
export function withItsOwn(settlement, type, fresh, stood) {
  const first = raisedVoiceOf(/** @type {never} */ (settlement), type);
  const here = new Set(list(settlement.npcs).map((p) => String(p.id)));
  const own = first ? [{ ...first }] : list(stood?.roles).filter((r) => r.role === BROUGHT && (r.kind !== 'npc' || here.has(String(r.id))));
  return { ...fresh, roles: [...list(fresh.roles), ...own] };
}

/** The record with these casts on its crises, both homes of them. @template {Rec} T @param {T} settlement @param {ReadonlyMap<string, Rec>} casts @returns {T} */
export function withCasts(settlement, casts) {
  const recast = (/** @type {any} */ e) => (e && casts.has(String(e.type)) ? { ...e, cast: casts.get(String(e.type)) } : e);
  const box = (/** @type {any} */ v) => (Array.isArray(v) ? v.map(recast) : recast(v));
  const stress = box(settlement.stress);
  return { ...settlement, stress, ...(Object.hasOwn(settlement, 'stressors') ? { stressors: settlement.stressors === settlement.stress ? stress : box(settlement.stressors) } : {}) };
}

/** At a birth: every crisis cast on the finished record, in place. @param {Rec | null | undefined} settlement @returns {void} */
export function settleCastsToRecord(settlement) {
  const cast = crisesStanding(settlement).filter((e) => e.cast);
  if (!settlement || !cast.length || !ruledByTheGrid(settlement)) return;
  const today = castsToday(settlement);
  const casts = new Map(cast.flatMap((e) => { const fresh = today.get(String(e.type)); return fresh ? [[String(e.type), withItsOwn(settlement, String(e.type), fresh, e.cast)]] : []; }));
  const { stress, stressors } = withCasts(settlement, /** @type {Map<string, Rec>} */ (casts));
  settlement.stress = stress;
  if (Object.hasOwn(settlement, 'stressors')) settlement.stressors = stressors;
}
