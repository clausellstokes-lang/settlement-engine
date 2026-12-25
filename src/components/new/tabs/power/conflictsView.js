/**
 * tabs/power/conflictsView.js: A CONFLICT'S WORD AND THE ORDER CONFLICTS ARE LISTED IN, for the Power page, the Overview and the
 * record of changes. Pure: no store, no hook, no write.
 */
import { compareNames } from '../../../../design/organic/lookOrder.js';

/** How strained a conflict is, in the words the pages print. @type {Readonly<Record<string, string>>} */
const CONFLICT_WORDS = Object.freeze({ high: 'High tension', moderate: 'Moderate tension', low: 'Low tension' });
/** @param {any} c */
export const conflictWordOf = (c) => CONFLICT_WORDS[c.intensity] || CONFLICT_WORDS.moderate;

/** The step of a conflict by the word printed: High, Moderate (also what a conflict of no known word prints), Low. */
const CONFLICT_STEP = Object.freeze({ high: 0, low: 2 });
/** @param {any} c @returns {number} */
export const conflictStepOf = (c) => CONFLICT_STEP[c.intensity] ?? 1;

/**
 * Conflicts worst first by the step of the word a page prints, then A to Z by the first party.
 * @template T
 * @param {readonly T[]} conflicts @param {(c: T) => number} [stepOf]
 * @returns {T[]}
 */
export function conflictsWorstFirst(conflicts, stepOf = conflictStepOf) {
  const first = (/** @type {any} */ c) => c.parties?.[0];
  return [...conflicts].sort((a, b) => stepOf(a) - stepOf(b) || compareNames(first(a), first(b)));
}
