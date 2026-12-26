/**
 * domain/editKit/ownWords.js: THE MAKER'S WORDS IN PLACE OF THE FORGED WORDS (row 1223), pure, in one place:
 *   - `openOwnWords`, the readers' page's door: a served field that holds the maker's words opens with ONE MARK (migration 248:
 *     U+E000 to U+E017, the look the words are set in; the maker's markup follows; the mark alone where the maker took the words
 *     out). The door gives the record in plain words, no mark left in it, and beside it the marked words by part and field.
 *   - `withOwnWords`, for a surface that prints the maker's own record: a copy with each edit laid at its own field in plain words.
 *     A hook's line that stands in more than one place takes the maker's words in each. The record says which lines are the maker's
 *     (display/makersWords.js), so nothing checks, varies or tells them again.
 * The page draws an edit where the part stands (editKit/PartMarks.jsx :: FieldWords). `ownWordsText` is the twin of 248's
 * `_own_words_text`; tests/security/makersOwnWords.pglite.test.js holds the two equal.
 */
import { readEdits, sameField } from './editEntry.js';
import { listedPartAddress, partAt, partFields, ITEM_LINE, PART_KINDS } from './partFields.js';
import { hookSlots, HOOK_FIELDS } from './hookSlots.js';
import { MAKERS_WORDS } from '../display/makersWords.js';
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

/** The maker's words among a served record's strings, in plain words. @param {any} v @param {Set<string>} into */
function wordsMarked(v, into) {
  if (typeof v === 'string') { const m = marked(v); const words = m ? ownWordsText(m.html) : null; if (words) into.add(words); return into; }
  if (v && typeof v === 'object') for (const x of Object.values(v)) wordsMarked(x, into);
  return into;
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
    if (typeof part === 'string') { const one = marked(part); if (one && address) ownWords.push({ part: address, field: [ITEM_LINE], ...one }); return; }
    if (!part || typeof part !== 'object' || !address) return;
    for (const [key] of fields) {
      const v = part[key];
      const one = marked(v);
      if (one) ownWords.push({ part: address, field: [key], ...one });
      else if (Array.isArray(v)) v.forEach((x, j) => { const line = marked(x); if (line) ownWords.push({ part: address, field: [key, j], ...line }); });
    }
  };
  for (const [kind, k] of Object.entries(PART_KINDS)) {
    if (k.address) { take(at(settlement, /** @type {string[]} */ (k.home)), k.address, k.fields); continue; }
    for (const list of k.item ? [k.item] : k.lists || []) {
      const items = at(settlement, list);
      // a card or an item is addressed as the page addresses it: by the record in plain words
      const drawn = at(plain, list);
      if (Array.isArray(items)) items.forEach((item, i) => take(item, listedPartAddress(kind, drawn[i]), k.fields));
    }
  }
  // the record says which of its lines are the maker's, as the maker's own page does: nothing checks, varies or tells them again
  const words = [...wordsMarked(settlement, new Set())];
  return { settlement: words.length && plain && typeof plain === 'object' ? /** @type {any} */ ({ ...plain, [MAKERS_WORDS]: words }) : plain, ownWords };
}

/** The fields a card's id is made of where it has none of its own: a rewritten one keeps the id its forged words gave it. */
const NAMING = new Set(['name', 'issue']);
/** The fields a quarrel's composed account (`desc`) is made of. */
const NAMING_OR_AT_STAKE = new Set(['issue', 'stakes']);

/** Whether a line of the Overview says a tie's words again: letter for letter, or after an opening sentence. @param {unknown} line @param {unknown} tie @returns {boolean} */
export const saysAgain = (line, tie) => typeof line === 'string' && typeof tie === 'string' && !!tie.trim() && line.trim().endsWith(tie.trim());

/**
 * The record with each edit laid at its own field, in every home of its part; a field whose words the maker took out is left out,
 * a list's line with its place. A text whose words are the maker's own no longer lends its forged line to those that say it again
 * (the connection's and the pressure line of the Overview, the recent conflict, the same line of another tension or event), a quarrel's
 * composed account goes with its issue or its stakes, and the timeline takes a renamed event's name; the server does the same.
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
  /** @type {Set<string>} */
  const own = new Set();
  /** Words laid in a list, or their place taken out. @param {unknown} all @param {number} n @param {string} words */
  const layLine = (all, n, words) => {
    if (!Array.isArray(all) || n >= all.length) return;
    if (words) all[n] = words; else if (!gone.some((g) => g.lines === all && g.at === n)) gone.push({ lines: all, at: n });
  };
  // each part is found before any words are laid: an event may be named by the name its maker changes
  const found = list.map((e) => {
    const stands = partFields(out, e.part).find((f) => sameField(f.field, e.field));
    const part = stands ? partAt(out, e.part) : null;
    return stands && part ? { e, forged: stands.words, part } : null;
  });
  const slots = found.some((f) => f && HOOK_FIELDS.has(String(f.e.field[0]))) ? hookSlots(out) : [];
  const named = new Set(found.flatMap((f) => (f ? [`${f.e.part}|${f.e.field.join('|')}`] : [])));
  for (const f of found) {
    const words = f && ownWordsText(f.e.html);
    if (!f || words === null) continue;
    const [key, line] = f.e.field;
    const kind = PART_KINDS[f.part.kind];
    if (words) own.add(words);
    if (!HOOK_FIELDS.has(String(key)) && f.forged.trim().split(/\s+/).length >= 4) lines.add(f.forged.trim());
    for (const place of f.part.places) {
      const item = at(out, /** @type {string[]} */ (place));
      if (kind.card === 'conflict' && NAMING_OR_AT_STAKE.has(String(key))) delete item.desc;
      if (typeof item === 'string') { layLine(at(out, /** @type {string[]} */ (place.slice(0, -1))), Number(place[place.length - 1]), words); continue; }
      if (f.e.field.length === 2) { layLine(item[key], Number(line), words); continue; }
      if (kind.card && NAMING.has(String(key)) && !(typeof item.id === 'string' && item.id)) item.id = f.e.part.slice(`card:${kind.card}:`.length);
      for (const k of [key, ...((kind.twins || {})[key] || []).filter((t) => typeof item[t] === 'string')]) {
        if (words || key === 'name') item[k] = words; else delete item[k];
      }
    }
    // the same line of a hook in another place takes the same words, unless the maker wrote there too
    if (HOOK_FIELDS.has(String(key))) for (const slot of slots) if (slot.words === f.forged && !named.has(`${slot.part}|${slot.field.join('|')}`)) layLine(slot.list, slot.at, words);
  }
  for (const g of gone.sort((a, b) => b.at - a.at)) g.lines.splice(g.at, 1);
  // the banner prints the first of these that holds words (pdf/lib/format.js :: prominentProse)
  const said = (/** @type {unknown} */ line) => [...lines].some((tie) => saysAgain(line, tie));
  const banner = /** @type {any} */ (out).prominentRelationship;
  const KEYS = ['phrasing', 'full', 'tension'];
  const printed = banner && typeof banner === 'object' ? KEYS.map((k) => banner[k]).find((v) => typeof v === 'string' && v.trim()) : null;
  if (said(printed)) for (const k of KEYS) delete banner[k];
  const rec = /** @type {any} */ (out);
  const leaves = (/** @type {any} */ of, /** @type {string} */ key) => { if (of && said(of[key]) && !own.has(of[key])) delete of[key]; };
  leaves(rec, 'pressureSentence');
  leaves(rec.powerStructure, 'recentConflict');
  for (const list of [rec.history?.currentTensions, rec.history?.historicalEvents]) for (const c of Array.isArray(list) ? list : []) if (lines.has(String(c?.description || '').trim())) leaves(c, 'description');
  for (const f of found) {
    if (!f || f.part.kind !== 'event' || f.e.field[0] !== 'name') continue;
    for (const row of Array.isArray(rec.history?.eventsTimeline) ? rec.history.eventsTimeline : []) if (row?.name === f.forged) row.name = ownWordsText(f.e.html) ?? row.name;
  }
  if (own.size) rec[MAKERS_WORDS] = [...own];
  return out;
}
