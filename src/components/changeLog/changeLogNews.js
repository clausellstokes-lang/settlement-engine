/**
 * changeLog/changeLogNews.js: WHAT THE WRITER HAS JUST LAID, for the page that stands open (CHRONICLE 2). A leaf: the page is told of an entry the
 * moment it is written, and once more when what it opens to is known.
 *
 * @typedef {import('../../domain/changeLog/changeLog.js').Entry} Entry
 * @typedef {(saveId: string, entry: Entry) => void} Hears
 */
/** @type {Set<Hears>} */
const hearing = new Set();
/** @param {Hears} hears @returns {() => void} no longer told */
export function onEntry(hears) { hearing.add(hears); return () => { hearing.delete(hears); }; }
/** @param {string} saveId @param {Entry} entry @returns {void} */
export const tellEntry = (saveId, entry) => { for (const hears of [...hearing]) hears(saveId, entry); };
