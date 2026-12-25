/**
 * lib/powerSaysRead.js: WHAT THE POWERS OF A RECORD SAY, the choosing (`domain/display/powerSays.js`) and the lines (`data/powerSays/`)
 * together. The pages reach it late, through `lib/powerSays.js`; the print's caller, itself reached late, imports it as it
 * imports the quotes' plan. Nothing of the first paint may (tests/build/powerSaysLazy.test.js).
 */
import { powerSaysOf } from '../domain/display/powerSays.js';
import { POWER_LINES } from '../data/powerSays/index.js';
import { pageOrderOf } from './powerSays.js';

/** @type {WeakMap<object, Map<string, import('../domain/display/powerSays.js').SaidRow[]>>} one reading a record: every row of the page asks for the same */
const held = new WeakMap();

/** The rows of every power of a record, by its name. @type {import('./powerSays.js').SaysOf} */
export function saysOf(settlement) {
  if (!settlement || typeof settlement !== 'object') return new Map();
  const says = held.get(settlement) || powerSaysOf(settlement, POWER_LINES, { order: pageOrderOf(settlement) });
  held.set(settlement, says);
  return says;
}
