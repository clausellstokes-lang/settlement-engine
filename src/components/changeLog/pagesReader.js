/**
 * changeLog/pagesReader.js: WHO READS THE DOSSIER'S PAGES FOR THE CHRONICLE (CHRONICLE 2). The writer is asked for by the store; the reader draws the
 * dossier itself (readPages.jsx). It is handed over here by the site's own frame (ChronicleKeeper.jsx), so that the store never leads to a page. A leaf.
 */

/** @typedef {(state: import('../../store/stoodBefore.js').State) => Promise<import('../../domain/changeLog/compareReadings.js').Reading>} ReadsPages */
/** @type {(() => Promise<{ readDossier: ReadsPages }>) | null} */
let load = null;
/** @param {() => Promise<{ readDossier: ReadsPages }>} asked @returns {void} */
export const handReader = (asked) => { load = asked; };
/** @returns {Promise<ReadsPages | null>} null where nobody has handed one: the entry waits */
export const pagesReader = async () => (load ? (await load()).readDossier : null);

/**
 * THE HOOK THAT NAMES SOMEONE OF THE TOWN is worked out on the maker's own page alone (dossier/HookNamesContext.jsx). That page hands the naming over
 * here once it stands; where it never stood, a hook is read as the record holds it.
 * @typedef {(settlement: any) => ((personId: unknown, line: unknown) => string | null)} NamesHooks
 */
/** @type {NamesHooks | null} */
let naming = null;
/** @param {NamesHooks} asked @returns {void} */
export const handHookNames = (asked) => { naming = asked; };
export const hooksNamed = () => naming !== null;
/** @param {any} settlement */
export const hookNamesFor = (settlement) => (naming ? naming(settlement) : null);
