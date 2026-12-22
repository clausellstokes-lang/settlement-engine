/**
 * domain/editKit/ownWords.js: THE MAKER'S WORDS IN PLACE OF THE FORGED WORDS (row 1223), pure, in one place:
 *   - `openOwnWords`, the readers' page's door: a served field that holds the maker's words opens with ONE MARK (migration 248:
 *     U+E000 to U+E017, the look the words are set in; the maker's markup follows; the mark alone where the maker took the words
 *     out). The door gives the record in plain words, no mark left in it, and beside it the marked words by part and field.
 *   - `withOwnWords`, for a surface that prints the maker's own record: a copy with each edit laid at its own field in plain words.
 * The page draws an edit where the part stands (editKit/PartMarks.jsx :: FieldWords). `ownWordsText` is the twin of 248's
 * `_own_words_text`; tests/security/makersOwnWords.pglite.test.js holds the two equal.
 */
import { readEdits } from './editEntry.js';
import { cardPartAddress, partAt, partFields, PART_KINDS } from './partFields.js';
import { oneLetter } from '../display/plainLetters.js';

const NOT_SEEN = new RegExp('[\\u200b-\\u200f\\u2060\\ufeff\\u00ad\\uffff\\ue000-\\ue0ff]', 'g');
const TURNED = new RegExp('[\\u202a-\\u202e\\u2066-\\u2069]');
const REFERENCE = new RegExp('\\u27e6(?:entity|pronoun):[^|]+\\|([^\\u27e7]+)\\u27e7', 'g');
const FENCES = new RegExp('[\\u27e6\\u27e7]', 'g');
const NAMED = Object.freeze({ '&nbsp;': ' ', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'" });

/** @param {number} n @returns {string|null} one written code, or null where it writes no letter */
const letter = (n) => (n < 32 || n > 1114111 || (n >= 55296 && n <= 57343) ? null : (n === 38 ? '&amp;' : String.fromCodePoint(n)));

/**
 * An edit's words as plain words: the markup read off them, a paragraph and a list's line each on a line of its own, a letter and
 * its mark one sign. Empty where the maker took the words out; null where they cannot be read for sure.
 * @param {unknown} html @returns {string|null}
 */
export function ownWordsText(html) {
  let sure = true;
  const code = (/** @type {string} */ all, /** @type {number} */ n) => { const c = letter(n); if (c === null) sure = false; return c ?? all; };
  let t = (typeof html === 'string' ? html : '').replace(NOT_SEEN, '').replace(REFERENCE, '$1').replace(FENCES, '')
    .replace(/<\/?(p|ul|ol|li|h3|h4)>|<br ?\/?>/gi, '\n').replace(/<[^>]*>/g, '')
    .replace(/&#([0-9]{1,7});/g, (all, n) => code(all, Number(n)))
    .replace(/&#[xX]([0-9a-fA-F]{1,6});/g, (all, n) => code(all, parseInt(n, 16)))
    .replace(/&(nbsp|lt|gt|quot|apos);/g, (all) => NAMED[/** @type {keyof typeof NAMED} */ (all)]);
  if (!sure || /&[A-Za-z#][A-Za-z0-9]*;/.test(t.replace(/&amp;/g, ''))) return null;
  t = t.replace(/&amp;/g, '&').replace(NOT_SEEN, '');
  if (TURNED.test(t)) return null;
  return oneLetter(t.replace(/[<>]/g, '').replace(/[ \t\r\f\v\u00a0]+/g, ' ').replace(/ ?\n[ \n]*/g, '\n').replace(/^[ \n]+|[ \n]+$/g, ''));
}

const FIRST = 0xe000;
const SIZES = Object.freeze(['small', 'body', 'large']);
const INKS = Object.freeze(['ink', 'sepia', 'red', 'slate']);

/** @typedef {{ part: string, field: Array<string|number>, html: string, font: string, size: string, ink: string }} OwnWords */

/** A marked string's words and look; null where the string bears no mark. @param {unknown} v */
function marked(v) {
  const n = typeof v === 'string' && v ? v.charCodeAt(0) - FIRST : -1;
  if (n < 0 || n > 23) return null;
  return { html: /** @type {string} */ (v).slice(1), font: n >= 12 ? 'nunito' : 'lora', size: SIZES[(n % 12) >> 2], ink: INKS[n & 3] };
}

/** Every marked string turned to its plain words, wherever it stands; what holds no mark comes back as it was. @param {any} v @returns {any} */
function unmarked(v) {
  if (typeof v === 'string') { const m = marked(v); return m ? (ownWordsText(m.html) ?? '') : v; }
  if (Array.isArray(v)) { const out = v.map(unmarked); return out.some((x, i) => x !== v[i]) ? out : v; }
  if (!v || typeof v !== 'object') return v;
  /** @type {Record<string, unknown>|null} */
  let out = null;
  for (const k of Object.keys(v)) { const x = unmarked(v[k]); if (x !== v[k]) (out ??= { ...v })[k] = x; }
  return out ?? v;
}

/** @param {any} o @param {string[]} path */
const at = (o, path) => path.reduce((x, k) => (x != null && typeof x === 'object' ? x[k] : undefined), o);

/**
 * THE DOOR: a served record in plain words, and the maker's words in it by part and field, for the page alone.
 * @template T
 * @param {T} settlement @returns {{ settlement: T, ownWords: OwnWords[] }}
 */
export function openOwnWords(settlement) {
  const plain = unmarked(settlement);
  /** @type {OwnWords[]} */
  const ownWords = [];
  if (plain === settlement) return { settlement, ownWords };
  const take = (/** @type {any} */ part, /** @type {string|null|undefined} */ address, /** @type {Array<[string, string|null]>} */ fields) => {
    if (!part || typeof part !== 'object' || !address) return;
    for (const [key] of fields) {
      const v = part[key];
      const one = marked(v);
      if (one) ownWords.push({ part: address, field: [key], ...one });
      else if (Array.isArray(v)) v.forEach((x, j) => { const line = marked(x); if (line) ownWords.push({ part: address, field: [key, j], ...line }); });
    }
  };
  for (const k of Object.values(PART_KINDS)) {
    if (k.address) { take(at(settlement, /** @type {string[]} */ (k.home)), k.address, k.fields); continue; }
    for (const list of k.lists || []) {
      const items = at(settlement, list);
      // a card is addressed as the page addresses it: by the record in plain words
      const drawn = at(plain, list);
      if (Array.isArray(items)) items.forEach((item, i) => take(item, cardPartAddress(/** @type {string} */ (k.card), drawn[i]), k.fields));
    }
  }
  return { settlement: plain, ownWords };
}

/**
 * The record with each edit laid at its own field; a field whose words the maker took out is left out, a list's line with its
 * place. A tie whose words are the maker's own no longer lends its forged line to the banner above the ties.
 * @template T
 * @param {T} record @param {unknown} edits the row's `dossier_edits` @returns {T}
 */
export function withOwnWords(record, edits) {
  const list = readEdits(edits);
  if (!list.length || !record || typeof record !== 'object') return record;
  const out = structuredClone(record);
  /** @type {{ lines: unknown[], at: number }[]} */
  const gone = [];
  /** @type {Set<string>} */
  const lines = new Set();
  // each part is found before any words are laid: an event may be named by the name its maker changes
  const found = list.map((e) => {
    const stands = partFields(out, e.part).find((f) => f.field.length === e.field.length && f.field.every((x, i) => String(x) === String(e.field[i])));
    return stands ? { e, forged: stands.words, part: /** @type {Record<string, unknown>} */ (partAt(out, e.part)?.part) } : null;
  });
  for (const f of found) {
    const words = f && ownWordsText(f.e.html);
    if (!f || words === null) continue;
    const [key, line] = f.e.field;
    if (f.e.part.startsWith('card:relationship:')) lines.add(f.forged.trim());
    if (f.e.field.length === 2) {
      const all = /** @type {unknown[]} */ (f.part[key]);
      if (words) all[Number(line)] = words; else gone.push({ lines: all, at: Number(line) });
    } else if (key === 'name') {
      const address = cardPartAddress('event', f.part);
      if (address && !(typeof f.part.id === 'string' && f.part.id)) f.part.id = address.slice('card:event:'.length);
      f.part.name = words;
    } else if (words) f.part[key] = words;
    else delete f.part[key];
  }
  for (const g of gone.sort((a, b) => b.at - a.at)) g.lines.splice(g.at, 1);
  // the banner prints the first of these that holds words (pdf/lib/format.js :: prominentProse)
  const banner = /** @type {any} */ (out).prominentRelationship;
  const KEYS = ['phrasing', 'full', 'tension'];
  const printed = banner && typeof banner === 'object' ? KEYS.map((k) => banner[k]).find((v) => typeof v === 'string' && v.trim()) : null;
  if (printed && lines.has(printed.trim())) for (const k of KEYS) delete banner[k];
  return out;
}
