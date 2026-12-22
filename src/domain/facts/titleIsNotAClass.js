/**
 * domain/facts/titleIsNotAClass.js: A CROWN'S TITLE SAYS NOTHING OF WHAT ITS HOLDER DOES (the owner, 2026-12-22: "Change magic king to
 * wizard king. It's a title not necessarily tied to a class"). A maker or an old text may hold the words in a person's name, role or
 * title; a reader that asks a text whether it names a trade takes them out first. "Archmage", "High Priest" and every office's own
 * word stand: they do name one.
 *
 * A leaf: no imports. Pure.
 * @enforced-by tests/domain/titleIsNotAClassInTheRealm.test.js
 */

/** The crowns of the powers: the first word is whose crown it is, never what its holder is. */
export const CROWN_TITLES = /\b(?:wizard|merchant|priest|warrior)\s+(?:king|queen|lord|lady)\b/gi;

/** @param {unknown} text @returns {string} the text without the crowns' titles */
export function withoutCrownTitles(text) {
  return String(text ?? '').replace(CROWN_TITLES, ' ');
}
