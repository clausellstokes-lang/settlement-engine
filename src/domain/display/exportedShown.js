/**
 * domain/display/exportedShown.js: WHETHER SOMETHING OF A CHAIN OR A SERVICE IS SOLD ABROAD, asked of the export list the page prints. The catalogue says what could be
 * sold; the word "Export" on a card means that the list names it. A ware is the same by its good (`goodsCatalog.js :: exactGoodId`), else by its words, one inside the other.
 * Pure. @enforced-by tests/domain/coherence/round1EconomyMusts.test.js
 */
import { exactGoodId } from '../region/goodsCatalog.js';

const words = (/** @type {unknown} */ x) => String(x ?? '').toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim();
const within = (/** @type {string} */ a, /** @type {string} */ b) => a.length >= 4 && ` ${b} `.includes(` ${a} `);

/** @param {ReadonlyArray<unknown>} outputs what the card yields @param {ReadonlyArray<unknown>} exports the lines of the export list as printed @returns {boolean} */
export function soldAbroad(outputs, exports) {
  const lines = exports.map((line) => ({ id: exactGoodId(line), text: words(line) }));
  return outputs.some((output) => { const id = exactGoodId(output), text = words(output); return lines.some((line) => (id !== null && line.id === id) || within(text, line.text) || within(line.text, text)); });
}
