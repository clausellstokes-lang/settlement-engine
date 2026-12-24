/**
 * domain/display/townText.js: HOW A SETTLEMENT'S OWN WORDS ARE PRINTED (NEW WORDS 6). A pure leaf with no import: each function
 * takes the words as they are stored and gives them as a page prints them; the record, its names and every match read the
 * stored words, so each of these is called after a match and never before one.
 */

/** What a mark stands before without opening a quotation: a word cut at the front, and the "'s" that follows a name printed as a link, where the text begins anew. */
const CUT_AT_FRONT = /^(?:tis|twas|til|em|s)\b/i;

/**
 * THE CURLY MARK (rows 468, 471, 534): the typewriter's apostrophe as the site's own sentences print it. A mark that opens a
 * word turns to the opening one; every other is an apostrophe or the closing one.
 * @param {string} text
 * @returns {string}
 */
export function curly(text) {
  if (typeof text !== 'string' || !/['"]/.test(text)) return text;
  const said = text.replace(/"/g, (_mark, /** @type {number} */ at, /** @type {string} */ all) => ((at === 0 || /[\s([\u2018\u2014']/.test(all[at - 1])) && /[^\s.,;:!?)\]]/.test(all[at + 1] || '') ? '\u201C' : '\u201D'));
  return said.replace(/'/g, (_mark, /** @type {number} */ at, /** @type {string} */ all) => {
    const before = at === 0 ? ' ' : all[at - 1];
    const opens = /[\s([\u201C\u2014"]/.test(before) && /[A-Za-z0-9]/.test(all[at + 1] || '') && !CUT_AT_FRONT.test(all.slice(at + 1));
    return opens ? '\u2018' : '\u2019';
  });
}

/**
 * THE FULL STOP (row 495): a sentence that was stored without its end is printed with one. A text that already ends in a stop, a
 * question, a call or three dots, inside a closing quotation mark or not, is printed as it is.
 * @param {string} text
 * @returns {string}
 */
export function withStop(text) {
  if (typeof text !== 'string') return text;
  const words = text.trimEnd();
  return words === '' || /[.!?\u2026:;,][)"'\u201D\u2019]*$/.test(words) ? text : `${words}.`;
}

/** THE FOOD WORD (row 496): the band's stored name is a key the settlement's sentences are found by; the page prints the mark. */
const FAMINE_STORED = 'Deficit \u2014 Active Famine';

/** @template T @param {T} label the food band's stored name @returns {T | string} */
export function foodWordPrinted(label) {
  return label === FAMINE_STORED ? 'Active famine' : label;
}

/** THE LOWEST SCORE MARK (row 484): the inside word stays CRITICAL; the page prints it plainly. @param {string} band */
export function scoreWordPrinted(band) {
  if (band === 'CRITICAL') return 'Very weak';
  return typeof band === 'string' && band ? band[0].toUpperCase() + band.slice(1).toLowerCase() : band;
}
