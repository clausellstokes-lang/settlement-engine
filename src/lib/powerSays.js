/**
 * lib/powerSays.js: WHAT THE POWERS SAY, LOADED LATE. The pages' one door to them (`lib/powerSaysRead.js`): the rows on the
 * page Power, the dossier's search and the Chronicle's reader ask here. The first who asks fetches the choosing and the lines
 * together; nothing of either is in the first paint (tests/build/powerSaysLazy.test.js). A fetch that fails is forgotten, so the
 * next who asks tries again.
 *
 * THE MAKER'S PAGE ALONE: whoever calls this has asked first whose page it is (`VoicesAudienceContext`, whose default is a reader).
 */
import { derivePowerStrata } from '../domain/dossier/powerStrata.js';
import { houseNameShownOf, rosterShownOf } from '../components/new/tabs/powerView.js';

/** @typedef {import('../domain/display/powerSays.js').SaidRow} SaidRow */
/** @typedef {(settlement: any) => Map<string, SaidRow[]>} SaysOf the rows of every power of a record, by its name */

/** @type {SaysOf | null} */ let ready = null;
/** @type {Promise<SaysOf> | null} */ let pending = null;

/** The powers' names as the page lists them. @param {any} settlement @returns {string[]} */
export const pageOrderOf = (settlement) => rosterShownOf(derivePowerStrata(settlement).roster, settlement).map((x) => /** @type {any} */ (x.row).name);

/** The rows, if the lines are here already. @returns {SaysOf | null} */
export const powerSaysReady = () => ready;

/** @returns {Promise<SaysOf>} */
export function loadPowerSays() {
  if (!pending) pending = import('./powerSaysRead.js').then(({ saysOf }) => { ready = saysOf; return saysOf; }).catch((error) => { pending = null; throw error; });
  return pending;
}

/** Whom a row is about, as a page prints it: itself, the settlement by the word for its size, or the power by its printed name.
 * @param {{ about: string, of: string }} row @param {(name: string) => string} nameShown @returns {string} */
export const saysLabelOf = (row, nameShown) => (row.about === 'self' ? SAYS_SELF : row.about === 'place' ? `The ${row.of}` : nameShown(row.of));
/** The label of the line a power says of itself. */
export const SAYS_SELF = 'Their own place';

/** The rows as plain strings for the print, by the power's name. @param {any} settlement @param {Map<string, SaidRow[]>} says @returns {Record<string, Array<{ label: string, text: string }>>} */
export const printedSaysOf = (settlement, says) => Object.fromEntries([...says].filter(([, rows]) => rows.length)
  .map(([name, rows]) => [name, rows.map((row) => ({ label: saysLabelOf(row, (of) => houseNameShownOf(of, settlement)), text: row.text }))]));
