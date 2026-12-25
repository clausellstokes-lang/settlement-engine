/**
 * THE SEARCH OF CREATE'S THREE LISTS (SITE-PAGE CREATE R, cures (f) and (j); the owner's word of 2026-12-11, E-48 point 2). The text is cut
 * into words at its spaces, so the spaces at its ends and a run of spaces inside it count for nothing; letters' case and their accents too.
 *
 * SINCE 2026-12-25 (the owner: "not just exact matching text but related text or ideas as well sorted appropriately by relevance") a row is
 * found as everywhere on the site, by the one list search (domain/search/searchList.js): by its name, by another word for it, by its text,
 * and, apart, by an idea that belongs to it. The three panels (Institutions, Available Services, Trade Dynamics) and their counts read
 * their answer here alone. A MATCH is what was asked for; a RELATED row only belongs to it: it is drawn, and neither counted nor pressed by
 * the buttons that act on what is shown.
 * @enforced-by tests/components/sectionSearch.test.jsx
 * @enforced-by tests/components/createSearchIdeas.test.jsx
 */
import { searchLetters } from '../../lib/searchLetters.js';

import { foldNameMarks } from '../../domain/display/nameMarks.js'; // a curled mark and a straight one are one (row 336)
import { askSearchList, isListAsked, makeSearchList, relatedShown } from '../../domain/search/searchList.js';
import { themesVersion } from '../../domain/search/searchIdeas.js';
import { goodThing, institutionThing } from '../../domain/search/searchThings.js';
import { printedGroupingOf } from '../../data/categoryVocabulary.js';
import { houseNamePrinted, linePrinted, serviceNamePrinted } from './formNames.js';

/** The word over the rows that only belong to what was typed (the site's one word for them; copy/searchPage.js). */
export { RELATED_WORD } from '../../copy/searchPage.js';

// The words of a text, lowercased; none for a text of spaces.
export function wordsOf(text) {
  return foldNameMarks(searchLetters(text)).split(/\s+/).filter(Boolean);
}

// The text as the search reads it: its words joined by one space; '' for a text of spaces, of signs or of a single letter, which asks
// nothing yet: the lists stand as at rest until the second letter, as everywhere on the site.
export function searchText(text) {
  return isListAsked(text) ? wordsOf(text).join(' ') : '';
}

/** A row's name, and how much is said of it: a line that changed is read anew. */
const keptAs = ({ key, text = [] }) => `${key}:${text.join('').length}`;
/** The lists last asked, by what they hold: a panel makes its rows anew at each key, and their words are read once. */
const lists = new Map();
/** The single menus, which one drawing asks for all at once: kept apart, each menu's last list alone, so that they put no other list out. */
const menus = new Map();
/**
 * What a text finds among some rows: each row's name to its place, the matches first in their order, then the few that are related.
 * @param {string} kind the list's own name @param {ReadonlyArray<import('../../domain/search/searchList.js').ListThing>} things each with its `key`, the row's name
 * @param {string} text
 * @returns {{ matches: Map<string, number>, related: Map<string, number> }}
 */
export function rowsFound(kind, things, text) {
  const of = `${kind}|${things.map(keptAs).join('|')}`;
  const menu = kind.startsWith('menu ');
  let held = menu ? menus.get(kind) : lists.get(of);
  if (held?.of !== of) {
    if (!menu && lists.size > 12) lists.clear();
    held = { of, list: makeSearchList(things), asked: new Map() };
    if (menu) menus.set(kind, held); else lists.set(of, held);
  }
  const at = `${themesVersion()}|${text}`; // asked anew once the table of themes is there
  const had = held.asked.get(at);
  if (had) return had;
  const { direct, related } = askSearchList(held.list, text);
  const placed = (hits) => new Map(hits.map((h, i) => [h.thing.key, i]));
  const found = { matches: placed(direct), related: placed(relatedShown(related)) };
  if (held.asked.size > 40) held.asked.clear();
  held.asked.set(at, found);
  return found;
}

/** The institutions of a catalogue (category to name to row) that a text finds. */
export const housesFound = (catalog, text) => rowsFound('houses', Object.entries(catalog).flatMap(([category, rows]) => Object.entries(rows)
  .map(([name, def]) => ({ ...institutionThing(name, { names: [houseNamePrinted(name)], kinds: [printedGroupingOf(category)], text: [def.desc, linePrinted(def.desc)] }), key: name }))), text);

/** The houses with a menu (key to its names and services) that a text finds, by their names and by every service and line of their menu. */
export const menusFound = (menus, text) => rowsFound('menus', Object.entries(menus).map(([key, { catalogNames, services }]) => ({
  ...institutionThing(key, { names: catalogNames.map(houseNamePrinted), text: Object.entries(services).flatMap(([n, d]) => [serviceNamePrinted(n), n, d.desc, linePrinted(d.desc)]) }), key,
})), text);

/** The services of one menu, those a text finds first and best first: their names to their places. */
export const servicesFound = (key, services, text) => rowsFound(`menu ${key}`, Object.entries(services).map(([n, d]) => ({
  type: 'service', names: [serviceNamePrinted(n), n], text: [d.desc, linePrinted(d.desc)], key: n, raw: { institution: key },
})), text).matches;

/** The goods of a list that a text finds; `kindOf` names the kind a good stands under. */
export const goodsFound = (goods, kindOf, text) => rowsFound('goods', goods.map((g) => ({
  ...goodThing(g.name, { kinds: [kindOf(g)], text: [g.desc, linePrinted(g.desc)], near: g.requiredInstitution ? [g.requiredInstitution] : [] }), key: g.name,
})), text);

/** Rows in the order a search found them, those it did not find after them in the order they had. @template T @param {T[]} rows @param {Map<string, number>} places @param {(row: T) => string} keyOf */
export const bestFirst = (rows, places, keyOf) => rows.map((r, i) => ({ r, at: places.get(keyOf(r)) ?? places.size + i })).sort((a, b) => a.at - b.at).map(({ r }) => r);
