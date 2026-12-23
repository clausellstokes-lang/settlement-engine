/**
 * sampleWords.js: a finished example's record with its narrated words laid on.
 *
 * `src/data/samples/<slug>.words.json` holds what was written for the example's `<slug>.json`:
 *   { words: [{ path, was, text }], thesis, notes, dailyLife }
 * `path` is the field's place in the record, dotted ('npcs.3.goal.short'); `was` is the forge's own text
 * that stands there; `text` is the new one. `thesis` is a string, `notes` is keyed by the page's tab, and
 * `dailyLife` is keyed by the hour of the day, each in the shape the narration service returns.
 *
 * What a words file MAY hold is held by tests/data/sampleWords.test.js. This module only lays it on.
 *
 * @module lib/sampleWords
 */

const isText = (/** @type {unknown} */ v) => typeof v === 'string' && v.trim().length > 0;
const anyText = (/** @type {unknown} */ o) => !!o && typeof o === 'object' && Object.values(o).some(isText);

/**
 * Whether anything is written at all: a file with no words draws no pair and no mark.
 * @param {any} words @returns {boolean}
 */
export function hasSampleWords(words) {
  return !!words && ((Array.isArray(words.words) && words.words.length > 0)
    || isText(words.thesis) || anyText(words.notes) || anyText(words.dailyLife));
}

/**
 * The string at `path`, and the record that carries it. Null where the path leads to no string.
 * @param {any} record @param {unknown} path @returns {{ holder: any, key: string, text: string } | null}
 */
export function textAt(record, path) {
  if (typeof path !== 'string' || !path) return null;
  const keys = path.split('.');
  const key = /** @type {string} */ (keys.pop());
  let holder = record;
  for (const k of keys) {
    if (!holder || typeof holder !== 'object' || !Object.hasOwn(holder, k)) return null;
    holder = holder[k];
  }
  if (!holder || typeof holder !== 'object' || !Object.hasOwn(holder, key)) return null;
  return typeof holder[key] === 'string' ? { holder, key, text: holder[key] } : null;
}

/**
 * The narrated copy: the whole record again with the texts laid on, the thesis and the page notes beside
 * them. The record itself is not touched. A text whose `was` is no longer what stands is left out, so a
 * page never shows an old text over a changed fact. Null where nothing is written.
 * @param {any} record @param {any} words @returns {any}
 */
export function narratedSample(record, words) {
  if (!record || !hasSampleWords(words)) return null;
  const copy = structuredClone(record);
  for (const entry of words.words || []) {
    const at = textAt(copy, entry?.path);
    if (at && at.text === entry.was && isText(entry.text)) at.holder[at.key] = entry.text;
  }
  if (isText(words.thesis)) copy.thesis = words.thesis;
  if (anyText(words.notes)) copy.narrativeNotes = { ...words.notes };
  return copy;
}

/** @param {any} words @returns {Record<string, string> | null} The daily life account, or null where none is written. */
export const sampleDailyLife = (words) => (anyText(words?.dailyLife) ? words.dailyLife : null);
