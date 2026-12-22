/**
 * domain/supply/listEntryGoods.js: A TRADE LIST'S ENTRY READ AS ITS GOODS, KEYED, BY THE CATALOGUE (ENGINE STEP 6, unit 2
 * (a); the chair's principle of 22:06 UTC on 2026-12-12, E-141 point 5 (a)).
 *
 * EVERY READER OF A TRADE LIST READS AN ENTRY AS ITS GOODS, KEYED, THROUGH `goodsOfListName`, WHERE THE ENTRY NAMES A
 * GOOD. For the goods catalogue's canonicaliser (`region/goodsCatalog.js :: normalizeGood`) that reads:
 *   - an entry that names goods is read as those goods, each by the catalogue id of its row in the goods' buckets
 *     (`data/goodBuckets.js`, the `catalogueId` column);
 *   - a good whose row has no id is read AS ITS GOOD, BY ITS OWN KEY (`supply.<key>`, its printed name its label, its
 *     bucket its category): never by the entry's label, and never by a loose match on its printed name. The closed table
 *     is the one authority on a catalogue id; a reader keyed by it does not bring back an id the table refused (the
 *     chair's ruling of 03:49 UTC on 2026-12-13, N-7 point 2);
 *   - an entry that names no good (a stored town's unresolved label) is read as the catalogue reads it today.
 * The catalogue's file is not edited: its readers of a trade list call this door in its place. A label and its written
 * names resolve to the same goods, so writing a list whole moves nothing here.
 */
import { SUPPLY_GOODS } from '../../data/supplyGoods.js';
import { GOOD_BUCKETS } from '../../data/goodBuckets.js';
import { goodsOfListName, TRAILING_MARKS } from './listNameGoods.js';
import { goodCriticality, normalizeGood } from '../region/goodsCatalog.js';

/** @typedef {import('../region/goodsCatalog.js').GoodInput} GoodInput */
/** @typedef {NonNullable<ReturnType<typeof normalizeGood>>} EntryGood */

/** The prefix of a good's own id where its row has no catalogue id: never a catalogue id. */
export const OWN_GOOD_ID_PREFIX = 'supply.';

/** @param {string} k a goods' table key @returns {EntryGood | null} the good as its own entry, by its key */
function ownGoodOfKey(k) {
  if (!Object.prototype.hasOwnProperty.call(SUPPLY_GOODS, k)) return null;
  const good = SUPPLY_GOODS[/** @type {keyof typeof SUPPLY_GOODS} */ (k)];
  const bucket = Object.prototype.hasOwnProperty.call(GOOD_BUCKETS, k) ? GOOD_BUCKETS[/** @type {keyof typeof GOOD_BUCKETS} */ (k)].bucket : 'other';
  return /** @type {EntryGood} */ (/** @type {unknown} */ ({
    id: `${OWN_GOOD_ID_PREFIX}${k}`, label: good.name, sourceLabel: good.name, kind: bucket === 'service' ? 'service' : 'good',
    category: bucket, criticality: goodCriticality(null), // as the catalogue reads a good it does not know
    aliases: [],
  }));
}

/** @param {string} k a goods' table key @param {string} label the entry as written @returns {EntryGood | null} */
function catalogueGoodOfKey(k, label) {
  const id = Object.prototype.hasOwnProperty.call(GOOD_BUCKETS, k) ? GOOD_BUCKETS[/** @type {keyof typeof GOOD_BUCKETS} */ (k)].catalogueId : null;
  if (id) return normalizeGood({ id, label });
  const own = ownGoodOfKey(k);
  return own ? { ...own, sourceLabel: label } : null;
}

/**
 * The catalogue's entry for an id a keyed reader handed on: a good's own id (`supply.<key>`) as its good, any other id
 * as the catalogue reads it today. A reader that turns such an id back into a label or a category asks this.
 * @param {string} id @returns {EntryGood | null}
 */
export function catalogueEntryOfId(id) {
  const s = String(id ?? '');
  if (s.startsWith(OWN_GOOD_ID_PREFIX)) return ownGoodOfKey(s.slice(OWN_GOOD_ID_PREFIX.length));
  return normalizeGood(/** @type {GoodInput} */ (s));
}

/**
 * ONE READING OF A VALUE THAT CARRIES A GOOD'S OWN ID (ENGINE STEP 7, unit 2 (a2) (ii); the chair's ruling of 05:00 UTC on
 * 2026-12-13, N-12): a string `supply.<key>`, or an object whose `id` is one (a keyed reader's node or channel good), is
 * its good by its key, and its label is never matched. Any other value answers null.
 * @param {unknown} value @returns {EntryGood | null}
 */
export function ownGoodOf(value) {
  const id = typeof value === 'string' ? value : (value && typeof value === 'object' ? /** @type {{ id?: unknown }} */ (value).id : null);
  if (typeof id !== 'string' || !id.startsWith(OWN_GOOD_ID_PREFIX)) return null;
  const own = ownGoodOfKey(id.slice(OWN_GOOD_ID_PREFIX.length));
  if (!own || typeof value === 'string') return own;
  const v = /** @type {{ label?: unknown, name?: unknown }} */ (value);
  return { ...own, sourceLabel: String(v.label || v.name || own.label) };
}

/**
 * A good's id as a reader compares it: a value carrying a good's own id is that id, never re-read by its label; any other
 * value as the catalogue reads it today. The one `goodId` of the world pulse's readers (N-12 (ii)).
 * @param {unknown} value @returns {string | null}
 */
export function keyedGoodId(value) {
  const id = typeof value === 'string' ? value : (value && typeof value === 'object' ? /** @type {{ id?: unknown }} */ (value).id : null);
  if (typeof id === 'string' && id.startsWith(OWN_GOOD_ID_PREFIX)) return id;
  const good = normalizeGood(/** @type {GoodInput} */ (value));
  return good ? good.id : null;
}

/**
 * A handed-on id AS A SENTENCE PRINTS IT (ENGINE STEP 7, unit 2 (a2) (iii); N-12): a good's own id prints as its good's
 * printed name in the sentence's case (mid-sentence, lower case), BY RULE for every good of the table; a catalogue id or a
 * `custom.` id prints as it does today, unchanged.
 * @param {unknown} id @returns {string}
 */
export function goodWordOfId(id) {
  const own = typeof id === 'string' ? ownGoodOf(id) : null;
  return own ? String(own.label).toLowerCase() : String(id);
}

/**
 * The goods' table's keys an entry names, its trailing marks peeled however many it carries (ENGINE STEP 9, (a2) (i);
 * N-19 point 5 (d), a (B)): an export marked "(transit)" and then "(taxed by occupation)" is its good, as the same entry
 * with one mark is. Null where the entry names no good.
 * @param {string} name @returns {readonly string[] | null}
 */
export function goodsOfEntryName(name) {
  let s = name;
  for (;;) {
    const goods = goodsOfListName(s);
    if (goods) return goods;
    const m = /^(.*?)\s*\(([^)]*)\)\s*$/.exec(s);
    if (!m || !TRAILING_MARKS.includes(m[2].trim().toLowerCase())) return null;
    s = m[1];
  }
}

/**
 * WHETHER A LIST'S ENTRY NAMES A GOOD, BY KEY (ENGINE STEP 15, (b); ENGINE STEP 5's start file item 2 (b)): where the entry
 * and the good's name each name goods of the goods' table, true when they share one; null where either names none, and the
 * caller's own reading of the words stands.
 * @param {unknown} entry a list's entry as written @param {unknown} name a good's name or a list's word
 * @returns {boolean | null}
 */
export function entryMeetsName(entry, name) {
  const a = goodsOfEntryName(String(entry ?? ''));
  if (!a) return null;
  const b = goodsOfEntryName(String(name ?? ''));
  if (!b) return null;
  return a.some((k) => b.includes(k));
}

/**
 * WHETHER A LIST ALREADY HOLDS EVERY GOOD A WORD NAMES, BY KEY (ENGINE STEP 15, (b)): null where the word names no good, and
 * the caller's own reading of the words stands. An entry of the list that names no good holds none.
 * @param {ReadonlyArray<unknown>} list @param {unknown} word @returns {boolean | null}
 */
export function listHoldsGoodsOf(list, word) {
  const w = goodsOfEntryName(String(word ?? ''));
  if (!w) return null;
  const have = new Set();
  for (const e of list) for (const k of goodsOfEntryName(String(e ?? '')) ?? []) have.add(k);
  return w.every((k) => have.has(k));
}

/**
 * The catalogue's goods an entry of a trade list means: one per good it names, keyed, in the order the goods' table
 * resolves them, no id twice; an entry that names no good, as the catalogue reads it today.
 * @param {GoodInput} value @returns {EntryGood[]}
 */
export function catalogueGoodsOfEntry(value) {
  const own = ownGoodOf(value);
  if (own) return [own];
  const goods = typeof value === 'string' ? goodsOfEntryName(value) : null;
  if (!goods) {
    const good = normalizeGood(value);
    return good ? [good] : [];
  }
  /** @type {EntryGood[]} */
  const out = [];
  for (const k of goods) {
    const good = catalogueGoodOfKey(k, /** @type {string} */ (value));
    if (good && !out.some((g) => g.id === good.id)) out.push(good);
  }
  return out;
}

/**
 * The first of an entry's catalogue goods, for a reader that takes one good an entry (`normalizeGood`'s own shape).
 * @param {GoodInput} value @returns {EntryGood | null}
 */
export function catalogueGoodOfEntry(value) {
  return catalogueGoodsOfEntry(value)[0] ?? null;
}

/**
 * A trade list read keyed, as `normalizeGoodsList` reads it: every entry's goods, no id twice.
 * @param {GoodInput | GoodInput[]} [values] @returns {EntryGood[]}
 */
export function catalogueGoodsOfList(values = []) {
  const list = Array.isArray(values) ? values : [values];
  /** @type {EntryGood[]} */
  const out = [];
  const seen = new Set();
  for (const value of list) {
    for (const good of catalogueGoodsOfEntry(value)) {
      if (seen.has(good.id)) continue;
      seen.add(good.id);
      out.push(good);
    }
  }
  return out;
}

/**
 * Two trade lists' goods in common, read keyed, as `goodsIntersect` reads them.
 * @param {GoodInput[]} [left] @param {GoodInput[]} [right]
 * @returns {Array<EntryGood & { matchedLabel: unknown }>}
 */
export function catalogueGoodsIntersect(left = [], right = []) {
  const rightById = new Map(catalogueGoodsOfList(right).map((g) => [g.id, g]));
  /** @type {Array<EntryGood & { matchedLabel: unknown }>} */
  const matches = [];
  for (const good of catalogueGoodsOfList(left)) {
    const other = rightById.get(good.id);
    if (other) matches.push({ ...good, matchedLabel: other.sourceLabel });
  }
  return matches;
}
