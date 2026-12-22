/**
 * domain/seat/officeInTheContest.js: WHAT THE OFFICE COUNTS FOR WHEN THE SEAT IS CONTESTED (the chair's rule of the seat, 2026-12-22). A
 * power's figure is its own strength and holding the seat adds nothing to it; the office stands beside it in a contest alone, as a
 * constant: more where a government house stands, a little where none does. Before legitimacy's factor, on nobody's row and on no page.
 *
 * The test of a government house is the making's own (`generators/power/rulingStructure.js`: a house whose name holds the name of one),
 * over the grid's list of them, and only a house that stands counts.
 * Pure. @enforced-by tests/domain/worldPulse/coupOnTheOffice.test.js
 */
import { GOVERNMENT_HOUSES } from '../../data/governmentGrid.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';

/** Points of a hundred. */
export const OFFICE_IN_THE_CONTEST = Object.freeze({ house: 10, none: 3 });

const HOUSES = Object.freeze(Object.keys(GOVERNMENT_HOUSES).map((name) => name.toLowerCase()));

/** @param {unknown} settlement @returns {boolean} */
export function governmentHouseStands(settlement) {
  return liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (settlement))
    .some((inst) => { const name = String(/** @type {{ name?: unknown } | null} */ (inst)?.name || '').toLowerCase(); return HOUSES.some((house) => name.includes(house)); });
}

/** @param {unknown} settlement @returns {number} */
export function officeInTheContestOf(settlement) {
  return governmentHouseStands(settlement) ? OFFICE_IN_THE_CONTEST.house : OFFICE_IN_THE_CONTEST.none;
}
