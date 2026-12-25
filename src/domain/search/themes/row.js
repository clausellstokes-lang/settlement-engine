/** domain/search/themes/row.js: one row of the table of themes: what is said, what belongs to it, the words people write (searchThemes.js). */
/** @param {string} said @param {string} to @param {string} words each a run of names parted by an upright stroke */
export const row = (said, to, words) => Object.freeze({ said: Object.freeze(said.split('|')), to: Object.freeze(to.split('|')), words: Object.freeze(words.split('|').filter(Boolean)) });
