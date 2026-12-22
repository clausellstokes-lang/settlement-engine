/**
 * domain/display/terrainPrinted.js: THE LAND'S ONE NAME (NEW WORDS 6, row 488): the page prints the word the form offers and the
 * Gallery filters by. The stored name (data/geographyData.js) is a key and stays.
 */

/** @type {Readonly<Record<string, string>>} */
const PRINTED = Object.freeze({
  'Desert/Arid': 'Desert',
  Plains: 'Farmland',
  Hills: 'Rolling hills',
  Riverside: 'River valley',
});

/** @template T @param {T} name @returns {T | string} */
export function terrainPrinted(name) {
  return typeof name === 'string' && Object.hasOwn(PRINTED, name) ? PRINTED[name] : name;
}
