/**
 * domain/display/thorpePrinted.js: THE SMALLEST SIZE'S WORD AS PRINTED (row 1463). The program's own word is "thorp":
 * the stored size, a stored line, every key and every comparison keep it. A line a person reads says "thorpe", as the
 * site's size labels do (config/tierFacts.js :: SIZE_LABEL). A PRINT STEP: call it last, on the words about to print.
 *
 * Pure: no import, no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/display/thorpePrinted.test.js
 */

/**
 * A text with the lower-case word "thorp" ("thorps") spelled as the site spells it; any other value as given.
 * @template T @param {T} text @returns {T}
 */
export const thorpePrinted = (text) => /** @type {T} */ (typeof text === 'string' ? text.replace(/\bthorp(s?)\b/g, 'thorpe$1') : text);
