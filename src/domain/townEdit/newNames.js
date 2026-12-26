/**
 * townEdit/newNames.js: THE NAMES A SETTLEMENT'S POWERS GO BY NOW. A leaf of its own, so that who left with an institution (`houseKept.js`) and the conflicts a
 * crisis gives back (`crisisQuarrels.js`) read one answer, and no two files of this folder wait for each other.
 *
 * Pure: no draw, no write.
 * @enforced-by tests/domain/townEdit/crisisQuarrels.test.js
 */
import { nameOf } from '../rulingPower.js';

/** @typedef {Record<string, any>} Rec */
const list = (/** @type {unknown} */ v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);

/** What a maker has renamed and has no power under its old name today: each former name, and the name it goes by now. @param {Rec} s @returns {Map<string, string>} */
export function newNamesOf(s) {
  const here = new Set(list(s?.powerStructure?.factions).map((f) => String(nameOf(f))));
  const out = new Map();
  for (const row of [...list(s.powerStructure?.factions), ...list(s.townPlaces?.powers).map((m) => m.row)]) for (const was of Array.isArray(row.formerNames) ? row.formerNames : []) if (!here.has(was) && !out.has(was)) out.set(was, String(nameOf(row)));
  return out;
}
