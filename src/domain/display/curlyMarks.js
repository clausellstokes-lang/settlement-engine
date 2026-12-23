/**
 * curlyMarks.js: the typewriter's apostrophe and quotation marks, printed as a book prints
 * them (row 1462). Where a sentence is PRINTED into a file; a stored or matched word is
 * never passed through it.
 *
 * An opening mark stands at the head of the text or after a space, a bracket, a dash or
 * another opening mark; every other mark closes, and an apostrophe is the closing one. A
 * clipped year or word ('48, 'tis) keeps the apostrophe.
 */
const OPENS_BEFORE = '(^|[\\s([{\\u2010-\\u2015/\\u2018\\u201c-])';
const CLIPPED = /(^|[\s([{])'(?=\d\d|(?:tis|twas|twixt|til|em|cause|s)\b)/gi; // "'s" too: it follows a name printed on its own
const OPEN_SINGLE = new RegExp(`${OPENS_BEFORE}'(?=\\S)`, 'g');
const OPEN_DOUBLE = new RegExp(`${OPENS_BEFORE}"(?=\\S)`, 'g');

/** @param {string} text @returns {string} */
export function curlyMarks(text) {
  if (typeof text !== 'string' || !/['"]/.test(text)) return text;
  return text
    .replace(CLIPPED, '$1\u2019')
    .replace(OPEN_DOUBLE, '$1\u201c')
    .replace(/"/g, '\u201d')
    .replace(OPEN_SINGLE, '$1\u2018')
    .replace(/'/g, '\u2019');
}
