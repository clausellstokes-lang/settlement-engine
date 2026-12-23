/**
 * changeLog/cardMaker.js: WHO DRAWS A DELETED CARD FOR THE LOG (CHRONICLE 1). The dossier alone has the pages that print a settlement's cards, so the
 * dossier hands the way to keptCards.jsx (dossier/dossierLazyTabs.js), and the writer, which any page's change may ask for, holds no road to them.
 *
 * @typedef {import('../../domain/changeLog/changeLog.js').KeptCard} KeptCard
 * @typedef {(settlement: any, edits: any, cards: ReadonlyArray<{ of: any, key: string }>) => Promise<KeptCard[]>} Draw
 * @typedef {() => Promise<{ keptCardsOf: Draw }>} Load
 */

/** @type {Load | null} */
let held = null;
/** @param {Load} load */
export const handCardMaker = (load) => { held = load; };
/** The maker of cards, or null where no dossier has been opened. @returns {Load | null} */
export const cardMaker = () => held;
