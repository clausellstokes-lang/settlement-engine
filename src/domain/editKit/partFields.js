/**
 * domain/editKit/partFields.js: A PART FOUND BY ITS ADDRESS, AND ITS FIELDS, FROM THE RECORD ALONE (EDIT KIT 1, (K0) and unit
 * K3; EDIT KIT 2, unit K4b: the maker's words are named by the part, never by a number in a list). Pure: no tab's drawing is
 * read. The editing page (Z-5) draws one part from this list, each field with its fixed lead and its words.
 *
 * A PART is named by its ADDRESS: a card by the address the page's hiding gives it (`card:<kind>:<veil id>`, the veil's own
 * id, `CARD_KINDS[kind].idOf`), a single part that is no card by a fixed name with no position in it. A card is found in its
 * home list by that address; where no card answers to it, or more than one does, the part is not in the record, so it takes
 * no quill and an edit naming it is drawn nowhere.
 * A FIELD is one string under the part: its `field` (the keys from the part to the words; a position only for one line of
 * the part's own list), its `lead` (the page's own one-word descriptor before it, never editable, Y-10; null where it has
 * none) and its `words` (the generated words as stored). Only the town's own words are listed. A part of the Compendium's
 * foundations (Y-11) has no kind here, so it has no fields and takes no quill.
 *
 * THE ONE TABLE (QUILLS 1, 2026-12-22): the parts are the rows of `QUILL-PARTS.md` on the chair's record, name for name with the
 * server's; an address, a home or a field changes on both sides or on neither. AN ITEM of a list with no id of its own is named
 * by its list and the mark of its own words (`item:<list>:<mark>`), found only where exactly one answers; an item that is itself a
 * string is a part with the one field `line`. A part with a SECOND HOME (a quarrel) is found in the first and laid in both.
 */
import { CARD_KINDS } from '../display/galleryVeil.js';
import { fnv1a32 } from '../../kernel/proseHash.js';
import { TAB_KINDS } from './kinds/index.js'; // EDIT TABS 1: every other tab's kinds, one file a tab

/**
 * A kind of part: a single part (`address`, `home`) or a card of the veil's kind `card` living in the lists `lists`; its
 * fields in the order the page prints them: [key, lead]; `heading`, the heading of the section the part stands under (the
 * editing page draws it, never editable); and, where a kind needs it, `fixed`, the keys of the part's lines that are plain
 * words and not fields, in reading order (named only where the part cannot be told without them). `heading` and `fixed` were
 * added by EDIT KIT 2 as the chair ruled (18:46 UTC on 2026-12-18), additive; the hand-off is frozen again from that commit.
 * An item's kind has `item`, its list, and `marked`, the words its mark is made of. `also`: further homes of the same card, never
 * searched, where the words are laid too. `twins`: a field's other keys in the same part, laid with it where they hold words.
 * @typedef {{ address?: string, home?: string[], card?: string, item?: string[], marked?: (item: any) => unknown, lists?: string[][],
 *   also?: string[][], twins?: Record<string, string[]>, heading: string, fixed?: string[], fields: Array<[string, string|null]> }} PartKind
 */

/** The one field of an item that is itself a string. */
export const ITEM_LINE = 'line';

/** @type {Readonly<Record<string, PartKind>>} */
export const PART_KINDS = Object.freeze({
  founding: { address: 'part:history.founding', home: ['history', 'founding'], heading: 'Founding',
    fields: [['reason', 'Origin'], ['foundedBy', 'Founded by'], ['initialChallenge', 'Early trial'], ['overcoming', 'How survived'], ['stressNote', null]] },
  event: { card: 'event', lists: [['history', 'historicalEvents']], heading: 'Major Historical Events',
    fields: [['name', null], ['description', null], ['lastingEffects', 'Lasting Effects'], ['plotHooks', 'Hook']] },
  tension: { card: 'tension', lists: [['history', 'currentTensions']], heading: 'Current Tensions',
    fields: [['description', null], ['plotHooks', 'Hook']] },
  ...TAB_KINDS,
});

/** @param {unknown} v @returns {v is Record<string, unknown>} */
const isRec = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

/** @param {unknown} record @param {Array<string|number>} path @returns {unknown} */
const at = (record, path) => path.reduce((/** @type {any} */ o, k) => (o != null && typeof o === 'object' ? o[k] : undefined), record);

/**
 * The address a card's eye and quill take: the veil's own grammar and id. Null for an item that is no record of its own.
 * @param {string} kind  a veil card kind (`event`, `tension`, ...) @param {unknown} card @returns {string|null}
 */
export function cardPartAddress(kind, card) {
  const k = CARD_KINDS[kind];
  if (!k || !isRec(card)) return null;
  const id = k.idOf(card);
  return id ? `card:${kind}:${id}` : null;
}

/** The mark of an item: `fnv1a32` of its words as the record keeps them, eight figures of base sixteen (the server's `_edit_item_mark`). @param {string} words */
export const itemMark = (words) => fnv1a32(words).toString(16).padStart(8, '0');

/** An item's address in its list, by its kind; null where the item has no words to be marked by. @param {string} kind @param {unknown} item @returns {string|null} */
export function itemPartAddress(kind, item) {
  const k = PART_KINDS[kind];
  const words = k?.item && k.marked && item != null ? k.marked(item) : null;
  return typeof words === 'string' && words.trim() ? `item:${/** @type {string[]} */ (k.item).join('.')}:${itemMark(words)}` : null;
}

/** The address of an item of a kind's list, a card's or a marked one's. @param {string} kind @param {unknown} item @returns {string|null} */
export const listedPartAddress = (kind, item) => (PART_KINDS[kind].card ? cardPartAddress(/** @type {string} */ (PART_KINDS[kind].card), item) : itemPartAddress(kind, item));

/** The kind an address belongs to, by its form alone; null for an address of no kind. @param {unknown} address @returns {string|null} */
export function partKindOf(address) {
  if (typeof address !== 'string') return null;
  for (const [kind, k] of Object.entries(PART_KINDS)) {
    if (k.address ? k.address === address : address.startsWith(k.card ? `card:${k.card}:` : `item:${/** @type {string[]} */ (k.item).join('.')}:`)) return kind;
  }
  return null;
}

/**
 * The part an address names in the record, with its kind and the places it stands in, the first its home; null where the record
 * holds no such part, or holds more than one. An item that is a string is given as `{ line: the string }`.
 * @param {unknown} record @param {string} address
 * @returns {{ kind: string, part: Record<string, unknown>, places: Array<Array<string|number>> }|null}
 */
export function partAt(record, address) {
  const kind = isRec(record) ? partKindOf(address) : null;
  if (!kind) return null;
  const k = PART_KINDS[kind];
  if (k.address) {
    const part = at(record, /** @type {string[]} */ (k.home));
    return isRec(part) ? { kind, part, places: [/** @type {string[]} */ (k.home)] } : null;
  }
  const answers = (/** @type {string[]} */ list) => {
    const items = at(record, list);
    return Array.isArray(items) ? items.flatMap((item, i) => (listedPartAddress(kind, item) === address ? [[...list, i]] : [])) : [];
  };
  const found = (k.item ? [k.item] : k.lists || []).flatMap(answers);
  if (found.length !== 1) return null;
  const item = at(record, found[0]);
  const part = typeof item === 'string' ? { [ITEM_LINE]: item } : item;
  return isRec(part) ? { kind, part, places: [found[0], ...(k.also || []).flatMap(answers)] } : null;
}

/**
 * One part's fields, found by its address.
 * @param {unknown} record  the saved record (the settlement) @param {string} address
 * @returns {{ field: Array<string|number>, lead: string|null, words: string }[]}
 */
export function partFields(record, address) {
  const found = partAt(record, address);
  if (!found) return [];
  const { part, kind } = found;
  /** @type {{ field: Array<string|number>, lead: string|null, words: string }[]} */
  const out = [];
  for (const [key, lead] of PART_KINDS[kind].fields) {
    const v = part[key];
    if (typeof v === 'string' && v.trim()) out.push({ field: [key], lead, words: v });
    else if (Array.isArray(v)) v.forEach((/** @type {unknown} */ x, /** @type {number} */ j) => { if (typeof x === 'string' && x.trim()) out.push({ field: [key, j], lead, words: x }); });
  }
  return out;
}

/**
 * One part's heading and its fixed lines (plain words, not fields), found by its address; null where the part is not in the
 * record.
 * @param {unknown} record @param {string} address
 * @returns {{ kind: string, heading: string, fixed: { key: string, words: string }[] }|null}
 */
export function partFrame(record, address) {
  const found = partAt(record, address);
  if (!found) return null;
  const k = PART_KINDS[found.kind];
  const fixed = (k.fixed || []).map((key) => ({ key, words: found.part[key] }))
    .filter((/** @type {{ key: string, words: unknown }} */ f) => typeof f.words === 'string' && f.words.trim());
  return { kind: found.kind, heading: k.heading, fixed: /** @type {{ key: string, words: string }[]} */ (fixed) };
}
