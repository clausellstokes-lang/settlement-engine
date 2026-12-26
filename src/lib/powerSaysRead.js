/**
 * lib/powerSaysRead.js: WHAT THE POWERS OF A RECORD SAY, the choosing (`domain/display/powerSays.js`) and the lines (`data/powerSays/`)
 * together. The pages reach it late, through `lib/powerSays.js`; the print's caller, itself reached late, imports it as it
 * imports the quotes' plan. Nothing of the first paint may (tests/build/powerSaysLazy.test.js).
 */
import { powerSaysOf } from '../domain/display/powerSays.js';
import { POWER_LINES } from '../data/powerSays/index.js';
import { derivePowerStrata } from '../domain/dossier/powerStrata.js';
import { rosterShownOf } from '../components/new/tabs/powerView.js';
import { stabilityShown } from '../domain/display/stabilityWords.js';

/** @typedef {import('../domain/display/powerSays.js').SaidRow} SaidRow */
/** @typedef {(settlement: any) => Map<string, SaidRow[]>} SaysOf the rows of every power of a record, by its name */

/** The powers' names as the page lists them. @param {any} settlement @returns {string[]} */
export const pageOrderOf = (settlement) => rosterShownOf(derivePowerStrata(settlement).roster, settlement).map((x) => /** @type {any} */ (x.row).name);

/** @type {WeakMap<object, Map<string, SaidRow[]>>} one reading a record: every row of the page asks for the same */
const held = new WeakMap();

/** The record with the word on order that its pages print, by which a power sees the place (`stabilityWords.js :: stabilityShown`). @param {any} settlement */
function asPrinted(settlement) {
  const said = stabilityShown(settlement);
  return said === settlement.powerStructure?.stability ? settlement : { ...settlement, powerStructure: { ...settlement.powerStructure, stability: said } };
}

/** The rows of every power of a record, by its name. @type {SaysOf} */
export function saysOf(settlement) {
  if (!settlement || typeof settlement !== 'object') return new Map();
  const says = held.get(settlement) || powerSaysOf(asPrinted(settlement), POWER_LINES, { order: pageOrderOf(settlement) });
  held.set(settlement, says);
  return says;
}
