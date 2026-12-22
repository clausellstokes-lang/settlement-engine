import { buildDossierEntityIndex } from '../../domain/dossier/entityLinks.js';
import { linkMentions } from '../../domain/dossier/linkMentions.js';
import { withPrintedNames } from '../../domain/editKit/namesPrinted.js';
import { institutionHouseLabelShownIn } from '../../domain/display/institutionDisplayNameShown.js';
import { tradeListsAsPrinted, tradeMarkOf, plainGoodName } from '../../domain/display/tradeListDisplay.js';
import { foldSearchText } from '../../domain/dossier/dossierSearch.js';
import { compareNames } from '../../design/organic/lookOrder.js';
import { rankAddingRows } from '../townPages/addingSearch.js';

/**
 * editKit/hashNames.js: THE NAMES A "#" FINDS (the owner's words of 2026-12-22, about 13:56 UTC: "if you are typing you start a word off
 * with # followed by a letter and in the right column it does a search filter"; 14:20: "the shortcut for names I meant to replace all the
 * long list of institutions powers trade goods... objects in every edit mode"). Pure: what is being written, which of the settlement's own
 * names answer it, and the words that go in.
 *
 * @typedef {{ name: string, group: string, words?: string, key?: string }} Found  `words`: what goes in where it is not the name itself;
 *   `key`: the choice it stands for, in a line that chooses one of them
 */

/** The families the name reader links in prose, each under the heading its group stands under. */
const GROUPS = Object.freeze({ npc: 'NPCs', faction: 'Powers', institution: 'Institutions', event: 'Events', neighbour: 'Neighbours', deity: 'Deities' });
const GOODS = 'Trade goods';
/** The most names that stand at once: each further letter leaves fewer. */
export const FOUND_MOST = 8;

/** Every name of the settlement the name reader makes a link of, as its page prints it. @param {any} record @returns {Found[]} */
export function linkedNames(record) {
  const index = /** @type {any} */ (withPrintedNames(buildDossierEntityIndex(record || {})));
  const seen = new Set();
  return Object.values(index).filter(Array.isArray).flat().flatMap((/** @type {any} */ entry) => {
    const stored = String(entry?.currentName || '').trim();
    const name = entry?.type === 'institution' ? institutionHouseLabelShownIn(stored, record) || stored : stored;
    const group = GROUPS[/** @type {keyof typeof GROUPS} */ (entry?.type)];
    if (!group || !name || seen.has(name)) return [];
    seen.add(name);
    const [only, ...rest] = linkMentions(name, index, null, {});
    return !rest.length && only?.type === 'link' ? [{ name, group }] : []; // two things of one name, or a name too short: no link would stand
  });
}

/** The goods the settlement's Economics page prints, each once, without what stands in brackets after it. A good has no card of its own, so it
 *  goes in as a word, not as a link. @param {any} record @returns {Found[]} */
export function tradeGoodsOf(record) {
  const lists = record?.economicState ? tradeListsAsPrinted(record) : null;
  if (!lists) return [];
  const names = [...lists.exports, ...lists.arriving, ...lists.needed, ...lists.local].map((raw) => plainGoodName(tradeMarkOf(raw).label).replace(/\s*\([^)]*\)\s*$/, '').trim());
  return [...new Set(names)].filter(Boolean).map((name) => ({ name, group: GOODS, words: `${name.charAt(0).toLowerCase()}${name.slice(1)}` }));
}

/** Everything a "#" finds in a settlement. @param {any} record @returns {Found[]} */
export const hashNamesOf = (record) => [...linkedNames(record), ...tradeGoodsOf(record)];

/** What the writing mark stands in: a "#" at the head of a word, a letter after it, and what is written on from there. */
const WRITTEN = /(?:^|[\s([{"'\u201c\u2018\u2013\u2014-])#(\p{L}[\p{L}\p{M}\p{N}'\u2019 \u00a0-]{0,40})$/u;
/** @param {string} before the words before the writing mark @returns {{ query: string, length: number } | null} `length`: the letters a name takes the place of */
export function hashAt(before) {
  const m = WRITTEN.exec(before);
  return m ? { query: m[1].replace(/\u00a0/g, ' '), length: m[1].length + 1 } : null;
}

/** The words a name goes in as: a good in small letters, but at the head of a sentence. @param {Found} found @param {string} before the words before the "#" */
export const wordsOf = (found, before) => (found.words && !/(?:^|[.!?]["'\u201d\u2019]?\s+)$/.test(before) ? found.words : found.name);

/**
 * The names that answer what is written, the best match first, each under its group's word: with one letter those of which a word begins with it, A to
 * Z; from the second letter on by the search's own order of relevance (addingSearch.js), plain letters finding an accented name.
 * @param {ReadonlyArray<Found>} names @param {string} query
 * @returns {{ groups: Array<{ label: string, members: Array<Found & { at: number }> }>, rows: Found[], more: boolean }}
 */
export function foundIn(names, query) {
  const typed = foldSearchText(query);
  const begins = () => names.filter((n) => foldSearchText(n.name).split(/[^\p{L}\p{N}]+/u).some((w) => w.startsWith(typed))).sort((a, b) => compareNames(a.name, b.name));
  const all = !typed ? [] : typed.length < 2 ? begins() : rankAddingRows([...names], query, (n) => [n.name]) || [];
  /** @type {Map<string, Found[]>} */
  const by = new Map();
  for (const n of all.slice(0, FOUND_MOST)) by.set(n.group, [...(by.get(n.group) || []), n]);
  /** @type {Found[]} */
  const rows = [];
  const groups = [...by].map(([label, members]) => ({ label, members: members.map((n) => ({ ...n, at: rows.push(n) - 1 })) }));
  return { groups, rows, more: all.length > FOUND_MOST };
}
