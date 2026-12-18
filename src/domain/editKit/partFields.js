/**
 * domain/editKit/partFields.js: ONE PART'S FIELDS, FROM THE RECORD ALONE (EDIT KIT 1, (K0) and unit K3; Z-5: the editing page
 * will draw one part from this list, each field with its fixed lead and its words). Pure: no tab's drawing is read.
 *
 * A FIELD is one string in the saved record: its `path` (as 225 names an edit's part: keys and list places from the record's
 * root), its `lead` (the page's own one-word descriptor before it, never editable, Y-10; null where the field has none) and its
 * `words` (the generated words as stored). Only the town's own words are listed: names, descriptions and the words after each
 * lead. A part of the Compendium's foundations (Y-11) has no entry here, so it has no fields and takes no quill.
 *
 * REACH TODAY: the History tab's parts (the founding, each event, each tension). Every other tab is listed in STATE with the
 * homes it would add here; a line a tab composes when it draws has no path in the record, so it has no field.
 */

/** @typedef {{ home: string[], list: boolean, fields: Array<[string, string|null]> }} PartKind */

/** Where each kind of part lives in the record, and its fields in the order the page prints them: [key, lead]. */
/** @type {Readonly<Record<string, PartKind>>} */
export const PART_KINDS = Object.freeze({
  founding: { home: ['history', 'founding'], list: false,
    fields: [['reason', 'Origin'], ['foundedBy', 'Founded by'], ['initialChallenge', 'Early trial'], ['overcoming', 'How survived'], ['stressNote', null]] },
  event: { home: ['history', 'historicalEvents'], list: true,
    fields: [['name', null], ['description', null], ['lastingEffects', 'Lasting Effects']] },
  tension: { home: ['history', 'currentTensions'], list: true,
    fields: [['description', null]] },
});

/** @param {unknown} record @param {Array<string|number>} path @returns {unknown} */
const at = (record, path) => path.reduce((/** @type {any} */ o, k) => (o != null && typeof o === 'object' ? o[k] : undefined), record);

/**
 * @param {unknown} record  the saved record (the settlement)
 * @param {string} kind  a key of PART_KINDS
 * @param {number} [index]  the part's place in its list, for a kind that lives in a list
 * @returns {{ path: Array<string|number>, lead: string|null, words: string }[]}
 */
export function partFields(record, kind, index) {
  const k = PART_KINDS[kind];
  if (!k || !record || typeof record !== 'object') return [];
  if (k.list && !Number.isInteger(index)) return [];
  /** @type {Array<string|number>} */
  const base = k.list ? [...k.home, /** @type {number} */ (index)] : k.home;
  const part = /** @type {any} */ (at(record, base));
  // a list item that is itself a string is one field with no lead
  if (typeof part === 'string') return part.trim() ? [{ path: base, lead: null, words: part }] : [];
  if (!part || typeof part !== 'object') return [];
  /** @type {{ path: Array<string|number>, lead: string|null, words: string }[]} */
  const out = [];
  for (const [key, lead] of k.fields) {
    const v = part[key];
    if (typeof v === 'string' && v.trim()) out.push({ path: [...base, key], lead, words: v });
    else if (Array.isArray(v)) v.forEach((/** @type {unknown} */ x, /** @type {number} */ j) => { if (typeof x === 'string' && x.trim()) out.push({ path: [...base, key, j], lead, words: x }); });
  }
  return out;
}

/**
 * The path of a part's home, for the gold quill's "any field under it holds an edit".
 * @param {string} kind @param {number} [index] @returns {Array<string|number>|null}
 */
export function partPath(kind, index) {
  const k = PART_KINDS[kind];
  if (!k) return null;
  return k.list ? [...k.home, /** @type {number} */ (index)] : [...k.home];
}
