/**
 * domain/enhancement/enhancedRecord.js: THE LIVING SETTLEMENT WITH THE TEXTS OF ITS ENHANCEMENT (the owner's orders of 2026-12-26). An enhancement keeps
 * every text it wrote beside the record's own text in its place (`words`: `{ part, field, was, text }`). A text stands where the record still says what it
 * was written from, and nowhere else: a place whose own words have changed says those words. So the enhanced settlement is the settlement of today, with
 * its people, houses and figures, and never a copy of an earlier day.
 *
 * `over`: the maker's entries (`dossier_edits`) whose place has a new text. Such an entry, letter for letter the same, is not laid over the enhanced
 * settlement; one written since is.
 *
 * Pure; what is handed in is never changed.
 * @enforced-by tests/domain/enhancement/enhancedRecord.test.js
 */
import { PERSON_LINES } from '../editKit/personLines.js';
import { listedPartAddress, partAt, partFields, PART_KINDS } from '../editKit/partFields.js';
import { sameField } from '../editKit/editEntry.js';
import { withEnhancedWords } from '../editKit/enhancedWords.js';
import { namesMoved, wordsFollowBeside } from '../editKit/wordsFollowNames.js';
import { townNameRewrite } from '../townRename.js';
import { withWritten } from '../display/writtenWords.js';

/** @typedef {{ part: string, field: Array<string|number>, was: string, text: string }} Word */
/** @typedef {{ id: string, made_at: string, choice: string, words: Word[], over: unknown[] }} Enhancement */

/** What an enhancement writes beside the texts, each a part of the enhanced settlement that the record has not. */
const NOTES = Object.freeze(['thesis', 'narrativeNotes', 'dmCompass', 'identityMarkers', 'frictionPoints', 'connectionsMap']);

/** @param {any} o @param {ReadonlyArray<string|number>} path @returns {any} */
const at = (o, path) => path.reduce((x, k) => (x != null && typeof x === 'object' ? x[k] : undefined), o);
const isPerson = (/** @type {string} */ part) => part.startsWith('card:npc:');

/** The record's own words in a place, or undefined where it has no such place. @param {any} record @param {string} part @param {Array<string|number>} field @returns {string | undefined} */
function wordsAt(record, part, field) {
  const words = isPerson(part) ? (PERSON_LINES.some((l) => sameField(l.field, field)) ? at(partAt(record, part)?.part, field) : undefined)
    : partFields(record, part).find((f) => sameField(f.field, field))?.words;
  return typeof words === 'string' ? words : undefined;
}

/** What the page keeps of an enhancement beside its settlement, or null where the answer holds none. @param {any} given @returns {Enhancement | null} */
export function keptEnhancement(given) {
  if (!given || typeof given !== 'object' || given.id == null || !Array.isArray(given.words)) return null;
  return { id: String(given.id), made_at: String(given.made_at ?? ''), choice: String(given.choice ?? ''), words: given.words, over: Array.isArray(given.over) ? given.over : [] };
}

/** The texts that stand: those whose place still says what they were written from. @param {any} record @param {Enhancement} enhancement @returns {Word[]} */
export const standingWords = (record, enhancement) => enhancement.words.filter((w) => wordsAt(record, w.part, w.field) === w.was);

/** How many texts have gone back to plain words. @param {any} record @param {Enhancement | null | undefined} enhancement */
export const plainAgain = (record, enhancement) => (record && enhancement ? enhancement.words.length - standingWords(record, enhancement).length : 0);

/** The text written for a place, where it stands. @param {any} record @param {Enhancement} enhancement @param {string} part @param {Array<string|number>} field @returns {string | null} */
export function enhancedTextAt(record, enhancement, part, field) {
  const word = enhancement.words.find((w) => w.part === part && sameField(w.field, field));
  return word && wordsAt(record, part, field) === word.was ? word.text : null;
}

/**
 * The settlement of today, enhanced. @param {any} record @param {Enhancement} enhancement @param {any} held the enhanced settlement as it was kept: its account and notes
 * @returns {any}
 */
export function enhancedRecord(record, enhancement, held) {
  const { publicProse: _stamp, ...own } = record;
  const notes = Object.fromEntries(NOTES.filter((k) => held?.[k] !== undefined).map((k) => [k, held[k]]));
  return { ...withEnhancedWords(own, standingWords(own, enhancement)), ...notes };
}

/**
 * The record with the lines written for its people hung beside their own (domain/display/writtenWords.js), for a person's page in Edit mode: it opens with
 * the words that are printed, and a line left as it is writes nothing. @template T @param {T} record @param {Enhancement | null | undefined} enhancement @returns {T}
 */
export function withPeopleTold(record, enhancement) {
  const npcs = /** @type {any} */ (record)?.npcs;
  if (!enhancement || !Array.isArray(npcs)) return record;
  const places = standingWords(record, enhancement).filter((w) => isPerson(w.part)).map((w) => {
    const person = partAt(record, w.part)?.part;
    return { path: ['npcs', npcs.indexOf(person), ...w.field].join('.'), text: w.text };
  });
  return places.length ? withWritten(record, places) : record;
}

/** Two entries of the maker's words, letter for letter. @param {unknown} a @param {unknown} b */
const sameEntry = (a, b) => {
  /** @type {(v: any) => any} */
  const ordered = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, ordered(v[k])])) : Array.isArray(v) ? v.map(ordered) : v);
  return JSON.stringify(ordered(a)) === JSON.stringify(ordered(b));
};
/** The maker's entries that are laid over the enhanced settlement: all but those a new text took the place of. @param {unknown} edits @param {Enhancement | null | undefined} enhancement @returns {any[]} */
export function editsOverEnhanced(edits, enhancement) {
  const list = Array.isArray(edits) ? edits : [];
  return enhancement?.over.length ? list.filter((e) => !enhancement.over.some((o) => sameEntry(o, e))) : list;
}

/** Every address of the kind an address is of, that a record holds. @param {any} record @param {string} part @returns {any[]} */
function addressesLike(record, part) {
  return Object.entries(PART_KINDS).flatMap(([kind, k]) => (k.item ? [k.item] : k.lists || []).flatMap((list) => {
    const items = at(record, list);
    return Array.isArray(items) ? items.map((item) => listedPartAddress(kind, item)).filter((a) => typeof a === 'string' && a.split(':')[1] === part.split(':')[1]) : [];
  }));
}

/**
 * AN ENHANCEMENT FOLLOWS A CHANGE OF NAMES: where a sentence of the record is the same sentence with a new name in it, the text written for it takes that
 * name too and goes on standing; an item whose list knows it by its words is found at its new address. Everything else stays as it was kept, so
 * that a change taken back brings its text back.
 * @param {Enhancement} enhancement @param {any} before the record before the change @param {any} after @returns {Enhancement} the same one where nothing moved
 */
export function enhancementFollows(enhancement, before, after) {
  const follow = namesMoved(before, after);
  const town = before?.name && after?.name && before.name !== after.name ? townNameRewrite(before, before.name, after.name) : null;
  if (!follow && !town) return enhancement;
  const said = (/** @type {string} */ text) => { const t = follow ? follow.inText(text) : text; return town ? String(town(t)) : t; };
  let moved = false;
  const words = enhancement.words.map((w) => {
    if (wordsAt(before, w.part, w.field) !== w.was) return w;
    const was = said(w.was);
    const part = wordsAt(after, w.part, w.field) !== undefined ? w.part : addressesLike(after, w.part).find((a) => wordsAt(after, a, w.field) === was);
    const now = part === undefined ? undefined : wordsAt(after, part, w.field);
    // the record's renames know more than the links of a page: a sentence that differs by its names alone is taken as the record says it
    if (part === undefined || now === undefined || (now !== was && now !== w.was)) return w;
    const text = said(w.text);
    if (part === w.part && now === w.was && text === w.text) return w;
    moved = true;
    return { ...w, part, was: now, text };
  });
  const over = enhancement.over.length ? wordsFollowBeside(enhancement.over, [before, after]) : enhancement.over;
  return moved || over !== enhancement.over ? { ...enhancement, words, over } : enhancement;
}
