/**
 * domain/display/longSpanLabel.js: a long span of the realm's weeks as a reader says it: weeks up
 * to a year, then whole years ("a year", "two years"). One tick is one week, fifty-two to a year.
 */
import { tickDurationLabel, WEEKS_PER_YEAR } from './humanizeEngineTokens.js';
import { NUMBER_WORDS } from './numberWords.js';

/** @param {number} ticks @returns {string} */
export function longSpanLabel(ticks) {
  const years = Math.floor(Math.max(0, Number(ticks) || 0) / WEEKS_PER_YEAR);
  if (years < 1) return tickDurationLabel(ticks);
  return years === 1 ? 'a year' : `${NUMBER_WORDS[years] || years} years`;
}
