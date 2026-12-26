/**
 * domain/display/hiredAtWork.js: DO THE HIRED COMPANIES AND THE CHARTERED ADVENTURERS WORK HERE, OR DID THE CRISIS STOP THEM? (R1 CRISIS, class 1.)
 *
 * A house stands on the roster whatever the crisis does to its trade. Services marks what it sells ("Stopped by the occupiers.") by the one
 * reader of a crisis on a row, `crisisStoppedRow.js :: rowStoppedBy`; the lines on the defence ask the same reader here, by the work itself, so
 * that a company whose hire is stopped is not told as doing the job it was paid for.
 *
 * Pure: reads the record, writes nothing.
 * @enforced-by tests/domain/coherence/round1CrisisForces.test.js
 */
import { crisisOfMarkKind, rowStoppedBy } from './crisisStoppedRow.js';

/** What each sort of house hires out, by the name Services gives it. */
const WORK = Object.freeze({ company: 'Mercenary hire', charter: 'Monster bounties' });
/** The crises whose mark says that the work has stopped, not that there is less of it. */
const STOPS = Object.freeze(['under_siege', 'occupied']);

/**
 * The crisis that stopped the work of a hired company, or of a chartered hall, in this place; null where the work goes on.
 * @param {unknown} settlement @param {keyof typeof WORK} sort @returns {string | null}
 */
export function hireStoppedBy(settlement, sort) {
  if (!settlement || typeof settlement !== 'object') return null;
  const by = rowStoppedBy(/** @type {any} */ (settlement), 'service', { name: WORK[sort] });
  return by && STOPS.includes(by) ? crisisOfMarkKind(by) : null;
}
