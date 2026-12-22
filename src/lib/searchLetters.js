/**
 * lib/searchLetters.js: WHAT A TYPED WORD AND A PRINTED NAME ARE COMPARED BY (R92): capitals not counted, and a marked letter read as its
 * plain one, by the site's one table (`domain/display/plainLetters.js`), so "bjorn" finds Björn; the German sharp s is read as "ss".
 * For finding alone: the length may change, so no place in the text is taken from it.
 *
 * Pure. @enforced-by tests/lib/searchLetters.test.js
 */
import { oneLetter, plainLetters } from '../domain/display/plainLetters.js';

/** @param {unknown} text @returns {string} */
export const searchLetters = (text) => plainLetters(oneLetter(String(text ?? ''))).toLowerCase().replace(/ß/g, 'ss');
