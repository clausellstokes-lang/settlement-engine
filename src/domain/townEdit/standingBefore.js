/**
 * domain/townEdit/standingBefore.js: WHAT A PLACE WAS BEFORE A CRISIS IS WHAT ITS RECORD SAID THEN (round 2, class 7). The page says "Poor before the
 * raids"; the word before was read off the stored standing, which a change of size, road or threat moves otherwise than the word the page prints while
 * all is calm. The door asks this once at the end of a step that lays a crisis: the word the page printed just before stands, or where a crisis already
 * stood, the standing the record held under it. No other change is asked: it moves the word as it
 * always did. The settlement handed in is not written.
 * @enforced-by tests/domain/coherence/round2AfterFigures.test.js
 */
import { standingLabelOf } from '../facts/keep.js';

/** @template {Record<string, any>} T @param {Record<string, any>} before @param {T} after @param {string} word the step's @returns {T} */
export function standingBefore(before, after, word) {
  if (word !== 'add-crisis') return after;
  const calm = ![before?.stress].flat().some(Boolean);
  const was = calm ? before?.economicState?.prosperity : standingLabelOf(before?.economicState);
  if (typeof was !== 'string' || after?.economicState?.prosperityStanding === undefined || after.economicState.prosperityStanding === was) return after;
  return { ...after, economicState: { ...after.economicState, prosperityStanding: was } };
}
