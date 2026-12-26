/**
 * domain/facts/patrols.js: DOES ANYBODY WALK ROUNDS HERE (round 2 of the readings, who rules)? The one reader of the force answers for a garrison, a watch and a
 * militia (`orderForce.js`); a hired company or an adventurers' charter hall, which the guard's line names as the body on the rounds, counts too. Walls
 * and a citadel alone do not. A record that carries no institutions denies nothing.
 *
 * Read by the ties between the powers, a card's place, the lines on safety and crime, and a person's secret. Pure.
 * @enforced-by tests/domain/display/orderWordsShown.test.js
 */
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { orderForceOf } from './orderForce.js';

/** @param {any} settlement @returns {boolean} */
export function somebodyPatrols(settlement) {
  if (!Array.isArray(settlement?.institutions)) return true;
  const force = orderForceOf(settlement);
  return force.kept || force.count.mercenary > 0 || liveInstitutions(settlement).some((/** @type {any} */ i) => /charter hall/i.test(String(i?.name ?? '')));
}
