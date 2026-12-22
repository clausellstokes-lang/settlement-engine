/**
 * domain/display/nameMarks.js: THE TWO APOSTROPHES, READ AS ONE BY A SEARCH (second pass, row 1243). A name is printed with the curled
 * mark or the straight one, and a phone types the curled one by itself: every search folds both sides of its match here.
 * Pure: it imports nothing.
 */

/** Either mark read as one, for a search. @param {string} text @returns {string} */
export const foldNameMarks = (text) => text.replace(/\u2019/g, "'");
