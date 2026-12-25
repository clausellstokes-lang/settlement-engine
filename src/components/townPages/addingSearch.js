import { askSearchList, isListAsked, makeSearchList, relatedShown } from '../../domain/search/searchList.js';
import { goodThing, institutionThing, servicesOfInstitution } from '../../domain/search/searchThings.js';
import { catalogIdForName } from '../../data/institutionalCatalog.js';
import { SEARCH_HELD_ROWS } from '../../domain/dossier/dossierSearchWords.js';
import { compareNames } from '../../design/organic/lookOrder.js';

export { goodThing, institutionThing, servicesOfInstitution };

/**
 * THE ROWS THE SEARCH'S TABLE HOLDS BACK (the chair's ruling of 00:16 UTC on 2026-12-20, point 1; the search's own list stands in
 * tests/security/dossierSearchWords.test.js): no common word reaches them. Here they are matched by their own name alone, never
 * by their services, a common word or an idea, so a row the table holds back is found by typing its name and by nothing else.
 */
/** @param {string} name @returns {boolean} */ // THE HELD ROWS' ONE LIST (the chair's word of 07:52 UTC): the search lane's export
export const isHeldRow = (name) => SEARCH_HELD_ROWS.houseNames.includes(name) || SEARCH_HELD_ROWS.ids.includes(String(catalogIdForName(name) || ''));

/** @type {WeakMap<object, ReturnType<typeof makeSearchList>>} the rows last listed, their words read once */
const lists = new WeakMap();

/**
 * townPages/addingSearch.js: THE ADDING PAGES' SEARCH (TOWN SECOND 2, STEP 2; the owner's words of 03:17 UTC on 2026-12-20: "Add
 * institution and trade goods and services should also have search bars"). The rows a page lists, by the one list search of the site
 * (domain/search/searchList.js; "forger" finds the scriveners): each row by the name it prints, an institution also by the services
 * the catalogue gives it, and after them the few that only belong to what was typed. A held row (above) by its names alone. Under two
 * letters nothing is searched (null: the page as it is). It changes what is listed, never what may be added.
 * @template T
 * @param {T[]} rows @param {unknown} query
 * @param {(row: T) => import('../../domain/search/searchList.js').ListThing} thingOf @param {(row: T) => boolean} [held]
 * @returns {{ rows: T[], related: T[] } | null}
 */
export function findAddingRows(rows, query, thingOf, held = () => false) {
  if (!isListAsked(query)) return null;
  let list = lists.get(rows);
  if (!list) { list = makeSearchList(rows.map((row) => ({ ...thingOf(row), held: held(row), raw: row }))); lists.set(rows, list); }
  const { direct, related } = askSearchList(list, query);
  // the best match first; equal matches A to Z by the name printed, the first of a row's names (LISTS 1)
  const best = direct.slice().sort((a, b) => b.score - a.score || compareNames(a.thing.names[0] || '', b.thing.names[0] || ''));
  return { rows: best.map((h) => /** @type {T} */ (h.thing.raw)), related: relatedShown(related).map((h) => /** @type {T} */ (h.thing.raw)) };
}

/**
 * The same over plain names, for a list that has no place for what is only related (editKit/hashNames.js).
 * @template T
 * @param {T[]} rows @param {unknown} query
 * @param {(row: T) => string[]} namesOf @param {(row: T) => string[]} [textOf] @param {(row: T) => boolean} [held]
 * @returns {T[] | null}
 */
export function rankAddingRows(rows, query, namesOf, textOf = () => [], held = () => false) {
  const found = findAddingRows(rows, query, (row) => ({ names: namesOf(row).filter(Boolean), text: textOf(row).filter(Boolean) }), held);
  return found && found.rows;
}
