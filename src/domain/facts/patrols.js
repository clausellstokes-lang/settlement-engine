/**
 * domain/facts/patrols.js: DOES ANYBODY WALK ROUNDS HERE (round 2 of the readings, who rules)? A garrison, a watch and a militia do, by the
 * partition that the one reader of the force counts them by (`orderForce.js`); a hired company or an adventurers' charter hall, which the guard's line names as the body on the rounds, counts too. Walls
 * and a citadel alone do not. A record that carries no institutions denies nothing.
 *
 * Read by the ties between the powers, a card's place, the lines on safety and crime, and a person's secret. Pure.
 * @enforced-by tests/domain/display/orderWordsShown.test.js
 */
import { partitionDefenseInstitutions } from '../institutions/defenseInstitutionBuckets.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';

/** @param {any} settlement @returns {boolean} */
export function somebodyPatrols(settlement) {
  if (!Array.isArray(settlement?.institutions)) return true;
  const live = liveInstitutions(settlement);
  const { garrison, watch, militia, mercenary } = partitionDefenseInstitutions(/** @type {never} */ (live));
  return [garrison, watch, militia, mercenary].some((houses) => houses?.length > 0) || live.some((/** @type {any} */ i) => /charter hall/i.test(String(i?.name ?? '')));
}
