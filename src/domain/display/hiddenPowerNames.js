/**
 * domain/display/hiddenPowerNames.js: THE NAMES OF THE POWERS A RECORD HIDES, the order they are read in, and the mask of a text. A leaf:
 * the reader's face and the ids' rule read it and do not draw the public copy after it. `publicSafe.js` hands every name on, so whoever
 * reads one there reads this one.
 */
import { factionDisplayNameOf } from '../factionRefs.js'; // SERVER-VEIL 2: a power's name, the estate's one reader
import { foldCase } from './caseFold.js';
import { oneLetter } from './plainLetters.js'; // 258: a name with accents and its plain letters compare as one

/** What stands in a text for a hidden power's name; the server's phrase, letter for letter. */
export const HIDDEN_POWER_MASK = 'an unseen interest';

/** @param {unknown} v @returns {unknown[]} */
const arrayOf = (v) => (Array.isArray(v) ? v : []);

/**
 * The names of the record's hidden powers (each row's name by `factionRefs.js :: factionDisplayNameOf`), from its own stamp.
 * @param {Record<string, unknown>} settlement @returns {string[]}
 */
export function hiddenPowerNamesOf(settlement) {
  const ps = settlement.powerStructure;
  const rows = ps && typeof ps === 'object' ? arrayOf(/** @type {Record<string, unknown>} */ (ps).factions) : [];
  const names = new Set();
  for (const row of rows) {
    if (!row || typeof row !== 'object' || Array.isArray(row)) continue;
    const power = /** @type {Record<string, unknown>} */ (row);
    if (power.hidden !== true) continue;
    // SERVER-VEIL 2 (unit 4, the chair's ruling (b)): a row's name is what the estate's one reader answers (its `faction`
    // trimmed, else its `name` trimmed: the old save shape; a number's text), and an empty answer masks nothing. The trim
    // strips the blank class the mask's forms use (NON_BLANK_NAME). 217 :: _gallery_power_name states the same rule.
    const name = factionDisplayNameOf(power);
    if (name) names.add(name);
    // 217 (13; SERVER-VEIL 18, FORMER): a name a hidden power carried before its maker renamed it is hidden with it, each
    // entry of the row's earlier names read as a name is (powerRefName's rule); 217 :: _gallery_hidden_power_names alike
    for (const earlier of arrayOf(power.formerNames)) { const n = powerRefName(earlier); if (n) names.add(n); }
  }
  return [...names];
}

/**
 * A REFERENCE TO A POWER read as a name is (SERVER-VEIL 3, B0): a conflict's party, a stake's `factionId`, an event's target,
 * by the estate's one reader of a power's name, so a reference compares with a name read the same way (217 reads it by
 * `_gallery_power_name` alike).
 * @param {unknown} ref @returns {string}
 */
export const powerRefName = (ref) => factionDisplayNameOf({ faction: ref });

/**
 * THE NAMES AS THE MASK READS THEM (217 (19b) twin: `_gallery_door_spelt_names`; SERVER-VEIL 29): the names, then each name
 * with '_' written as ' ' (events/mutateHelpers.js :: labelFromTarget's spelling) where that differs and is no name already,
 * once each, in the names' order. ONE list, handed to the record's mask, the cards' mask and the ids' decision alike; never
 * to a row's drop by name, never to the log's mask.
 * @param {string[]} names @returns {string[]}
 */
export function doorSpeltNames(names) {
  const out = [...names];
  for (const n of names) { const d = n.replaceAll('_', ' '); if (!out.includes(d)) out.push(d); }
  return out;
}

/** A text with each name masked IN ANY LETTER CASE, WITH OR WITHOUT ITS ACCENTS (217 and 258 twin: `_gallery_mask_text`): the names longest first, then by code point, each replaced by
 * the phrase wherever the folded text holds the folded name (left to right, never overlapping), a letter and its mark one sign in both. An empty name masks nothing; a text that holds
 * none of the names is handed back as it came. @param {string} text @param {string[]} names @returns {string} */
export function maskText(text, names) {
  const read = oneLetter(text);
  const out = names.filter((n) => typeof n === 'string' && n !== '').map(oneLetter).sort(longestFirst).reduce((t, name) => maskAnyCase(t, name), read);
  return out === read ? text : out;
}

/** @param {string} text @param {string} name @returns {string} */
function maskAnyCase(text, name) {
  const [hay, needle] = [foldCase(text), foldCase(name)];
  let at = hay.indexOf(needle);
  if (at < 0) return text;
  let out = '';
  let from = 0;
  while (at >= 0) { out += text.slice(from, at) + HIDDEN_POWER_MASK; from = at + needle.length; at = hay.indexOf(needle, from); }
  return out + text.slice(from);
}

/** @param {string} a @param {string} b @returns {number} longest first, then by code point (216's order) */
export const longestFirst = (/** @type {string} */ a, /** @type {string} */ b) => {
  const [x, y] = [[...a], [...b]];
  if (x.length !== y.length) return y.length - x.length;
  for (let i = 0; i < x.length; i += 1) {
    const d = /** @type {number} */ (x[i].codePointAt(0)) - /** @type {number} */ (y[i].codePointAt(0));
    if (d) return d;
  }
  return 0;
};
