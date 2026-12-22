/**
 * domain/display/stabilityWords.js: THE WORDS AFTER "STABILITY" AS THEY ARE PRINTED (row 1100 of sheet 10, approved by the
 * owner's word of 2026-12-22). A made settlement stores nine of them with their reason after a long dash, and one with a second
 * capital; every other stands with its reason in brackets. Here each is printed the one way. Nothing stored moves: readers of
 * the stored word go by its start (governanceNarrative.js). Pure.
 * @enforced-by tests/domain/display/stabilityWords.test.js
 */

const DASHED = /^([^\u2014();]+?) \u2014 ([^\u2014();]+)(;.*)?$/;

/**
 * @template T @param {T} stored the record's word @returns {T | string} the word as printed; anything but text as it is
 */
export function stabilityPrinted(stored) {
  if (typeof stored !== 'string') return stored;
  return stored.replace(DASHED, (_whole, word, reason, rest = '') => `${word} (${reason})${rest}`).replace(/^Enforced Order\b/, 'Enforced order');
}
