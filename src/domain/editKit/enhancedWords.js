/**
 * domain/editKit/enhancedWords.js: EVERY TEXT A MAKER CAN WRITE BY HAND, read off a settlement, and the same texts laid back written anew. Pure.
 *
 * An enhancement writes anew every text its maker can write by hand, and no other text of the settlement (the owner's word of 2026-12-26). Which texts these
 * are is said in two places and in no third: the one table of the parts (partFields.js :: PART_KINDS) but for its two names, an event's `name` and a
 * quarrel's `issue`; and the lines of a person (personLines.js). A text its maker wrote is written anew from the maker's words, any other from the
 * record's; one its maker took out stays out.
 *
 * A text is named as an entry of `dossier_edits` names it, by its part and its field, and always by the RECORD'S words: laid back, no part moves to another
 * address, but for an item that is marked by its own words, which keeps its place in its list.
 */
import { readEdits, sameField } from './editEntry.js';
import { listedPartAddress, partAt, partFields, PART_KINDS } from './partFields.js';
import { ownWordsText, withOwnWords } from './ownWords.js';
import { PERSON_LINES } from './personLines.js';
import { MAKERS_WORDS } from '../display/makersWords.js';
import { deepClone } from '../clone.js';

export { partAt, ownWordsText, PERSON_LINES };

/** The fields that are names and no text. @type {Readonly<Record<string, string>>} */
const NAMES = Object.freeze({ event: 'name', quarrel: 'issue' });

/**
 * The pages, as the dossier has them, and the kinds of text that stand together on each.
 * @type {ReadonlyArray<{ page: string, kinds: string[] }>}
 */
export const TEXT_PAGES = Object.freeze([
  { page: 'history', kinds: ['arrival', 'origin', 'pressure', 'character', 'founding', 'event', 'tension'] },
  { page: 'powers', kinds: ['power', 'recentConflict', 'powerTie', 'quarrel'] },
  { page: 'streets', kinds: ['guard', 'order', 'crimePattern', 'defenseHook', 'income', 'outlookHook'] },
  { page: 'people', kinds: ['person'] },
  { page: 'ties', kinds: ['tie'] },
]);

/**
 * A text: where it stands, `was` the record's own words, `words` those that are printed there now, `own` whether these are the maker's.
 * @typedef {{ part: string, field: Array<string|number>, page: string, kind: string, was: string, words: string, own: boolean }} MakerText
 */

/** @param {any} o @param {ReadonlyArray<string|number>} path @returns {any} */
const at = (o, path) => path.reduce((x, k) => (x != null && typeof x === 'object' ? x[k] : undefined), o);

/** Every address of a kind that the record holds, once each, in the record's order. @param {any} record @param {string} kind @returns {string[]} */
function addressesOf(record, kind) {
  const k = PART_KINDS[kind];
  if (k.address) return [k.address];
  const all = (k.item ? [k.item] : k.lists || []).flatMap((list) => {
    const items = at(record, list);
    return Array.isArray(items) ? items.map((item) => listedPartAddress(kind, item)) : [];
  });
  return [...new Set(all.filter((a) => typeof a === 'string'))];
}

/** The fields of one part that hold words: the table's, and a person's lines in the order of their page. @param {any} record @param {string} kind @param {string} part */
function fieldsOf(record, kind, part) {
  if (kind !== 'person') return partFields(record, part).filter((f) => f.field[0] !== NAMES[kind]);
  const person = partAt(record, part)?.part;
  return person ? PERSON_LINES.map(({ field, lead }) => ({ field: [...field], lead, words: at(person, field) })).filter((f) => typeof f.words === 'string' && f.words.trim()) : [];
}

/**
 * Every text of the settlement that its maker can write by hand, page by page.
 * @param {any} record @param {unknown} edits the row's `dossier_edits` @returns {MakerText[]}
 */
export function makerTexts(record, edits) {
  const own = readEdits(edits);
  /** @type {MakerText[]} */
  const out = [];
  for (const { page, kinds } of TEXT_PAGES) for (const kind of kinds) for (const part of addressesOf(record, kind)) {
    for (const { field, words } of fieldsOf(record, kind, part)) {
      const mine = own.filter((e) => e.part === part && sameField(e.field, field)).pop();
      const said = mine ? ownWordsText(mine.html) : words;
      // taken out, or not to be read for sure: neither is written anew
      if (typeof said === 'string' && said.trim()) out.push({ part, field, page, kind, was: words, words: said, own: !!mine });
    }
  }
  return out;
}

/** The entries of `dossier_edits`, as they stand, whose place has a new text. @param {unknown} edits @param {ReadonlyArray<{ part: string, field: Array<string|number> }>} written @returns {unknown[]} */
export function takenOver(edits, written) {
  return (Array.isArray(edits) ? edits : []).filter((e) => {
    const [read] = readEdits([e]);
    return !!read && written.some((w) => w.part === read.part && sameField(w.field, read.field));
  });
}

/** Plain words as an entry's markup. @param {string} text */
const asMarkup = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>');

/** A text as it stands once it is laid: plain words, no markup; null where it cannot be read for sure. @param {string} text @returns {string|null} */
export const asLaid = (text) => ownWordsText(asMarkup(text));

/** The record's cards of a kind, each beside its address. @param {any} record @param {string} kind @returns {Array<[any, string|null]>} */
const cardsOf = (record, kind) => (PART_KINDS[kind].lists || []).flatMap((list) => { const l = at(record, list); return Array.isArray(l) ? l.map((c) => /** @type {[any, string|null]} */ ([c, listedPartAddress(kind, c)])) : []; });

/**
 * The record with each text laid in every home and twin of its part, as `withOwnWords` lays an entry; the record handed in is not changed. A card whose
 * address was made of a text that is new now keeps the address its forged words gave it.
 * @template T @param {T} record @param {ReadonlyArray<{ part: string, field: Array<string|number>, text: string }>} texts @returns {T}
 */
export function withEnhancedWords(record, texts) {
  const persons = texts.filter((t) => t.part.startsWith('card:npc:'));
  const others = texts.filter((t) => !t.part.startsWith('card:npc:'));
  /** @type {any} */
  const out = others.length ? withOwnWords(record, others.map((t) => ({ part: t.part, field: t.field, html: asMarkup(t.text) }))) : deepClone(record);
  delete out[MAKERS_WORDS];
  for (const [kind, k] of Object.entries(PART_KINDS)) {
    if (!k.card) continue;
    const was = cardsOf(record, kind);
    cardsOf(out, kind).forEach(([card, address], i) => {
      const before = was[i]?.[1];
      if (before && address !== before) card.id = before.slice(`card:${k.card}:`.length);
    });
  }
  for (const { part, field, text } of persons) {
    const person = partAt(out, part)?.part;
    const home = person && at(person, field.slice(0, -1));
    const key = field[field.length - 1];
    if (home && typeof home === 'object' && typeof home[key] === 'string') home[key] = asLaid(text) ?? home[key];
  }
  return out;
}
