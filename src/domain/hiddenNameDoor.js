/**
 * domain/hiddenNameDoor.js: WHERE THE STORE ASKS WHETHER A NAME READS AS A POWER THE SETTLEMENT KEEPS HIDDEN.
 *
 * The reading (`powerNameHidden.js`) carries the whole table of capital and small letters, so it does not stand on the site's first page: it
 * lays itself here as it loads, with the page that offers the powers to choose from (`InstitutionsTab.jsx`) or a change of names. Until then
 * every name is answered as hidden, so a line that names powers is refused, never written unread.
 *
 * @enforced-by tests/security/storeBacksLineHidden.test.js
 */

/** @typedef {(settlement: any, own: unknown, asked: unknown) => boolean} HiddenNameReading */

/** @type {HiddenNameReading | null} */
let reading = null;

/** The reading comes in with its file. @param {HiddenNameReading} read */
export const layHiddenNameReading = (read) => { reading = read; };
/** Whether any of the names reads as a hidden power's, or none can be read yet. @param {any} settlement @param {unknown[]} names */
export const namesReadHidden = (settlement, names) => names.some((name) => !reading || reading(settlement, '', name));
