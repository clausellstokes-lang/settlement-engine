import { rankDossierObjects, isSearchActive, matchScore, foldSearchText, searchQueryTwins, MATCH } from '../../domain/dossier/dossierSearch.js';
import { INSTITUTION_SERVICES } from '../../data/institutionServices.js';
import { resolveServiceCatalogKey } from '../../data/serviceCatalogKey.js';
import { catalogIdForName } from '../../data/institutionalCatalog.js';
import { SEARCH_HELD_ROWS } from '../../domain/dossier/dossierSearchWords.js';
import { compareNames } from '../../design/organic/lookOrder.js';

/**
 * THE ROWS THE SEARCH'S TABLE HOLDS BACK (the chair's ruling of 00:16 UTC on 2026-12-20, point 1; the search's own list stands in
 * tests/security/dossierSearchWords.test.js): no common word reaches them. Here they are matched by their own name alone, never
 * by their services or a common word, so a row the table holds back is found by typing its name and by nothing else.
 */
/** @param {string} name @returns {boolean} */ // THE HELD ROWS' ONE LIST (the chair's word of 07:52 UTC): the search lane's export
export const isHeldRow = (name) => SEARCH_HELD_ROWS.houseNames.includes(name) || SEARCH_HELD_ROWS.ids.includes(String(catalogIdForName(name) || ''));

/**
 * townPages/addingSearch.js: THE ADDING PAGES' SEARCH (TOWN SECOND 2, STEP 2; the owner's words of 03:17 UTC on 2026-12-20: "Add
 * institution and trade goods and services should also have search bars"). The rows a page lists, ranked by THE SEARCH'S OWN
 * ORDER OF RELEVANCE through its one matcher, its spelling twins and its table of common words (dossierSearch.js ::
 * rankDossierObjects; "forger" finds the scriveners): each row by the name it prints, and an institution also by the services
 * the catalogue gives it. A held row (above) by its names alone, through the one matcher. Under two letters nothing is searched
 * (null: the page as it is). It changes what is listed, never what may be added.
 * @template T
 * @param {T[]} rows @param {unknown} query
 * @param {(row: T) => string[]} namesOf @param {(row: T) => string[]} [textOf] @param {(row: T) => boolean} [held]
 * @returns {T[] | null}
 */
export function rankAddingRows(rows, query, namesOf, textOf = () => [], held = () => false) {
  if (!isSearchActive(query)) return null;
  const objectOf = (row, order) => ({ id: `adding.${order}`, type: 'adding', tab: 'adding', names: namesOf(row).filter(Boolean),
    text: textOf(row).filter(Boolean), prominence: 0, order, raw: row });
  const open = rows.map(objectOf).filter((o) => !held(o.raw));
  const { groups } = rankDossierObjects(/** @type {any} */ ({ objects: open }), query, { tabs: null });
  /** @type {{ score: number, order: number, raw: T }[]} */
  const hits = groups.length ? groups[0].objects.map((o) => ({ score: o.score, order: o.order, raw: /** @type {T} */ (o.raw) })) : [];
  const typed = searchQueryTwins(foldSearchText(query));
  rows.forEach((row, order) => {
    if (!held(row)) return;
    const score = Math.max(...typed.map((t) => matchScore({ names: namesOf(row).filter(Boolean), text: [] }, t)));
    if (score !== MATCH.NONE) hits.push({ score, order, raw: row });
  });
  // the best match first; equal matches A to Z by the name printed, the first of a row's names (LISTS 1)
  hits.sort((a, b) => b.score - a.score || compareNames(namesOf(a.raw)[0] || '', namesOf(b.raw)[0] || '') || a.order - b.order);
  return hits.map((h) => h.raw);
}

/** The services the catalogue gives an institution, by their own names, read by the key the forge resolves (as `institutionFacts.js` does). @param {string} name @returns {string[]} */
export function servicesOfInstitution(name) {
  const key = name ? resolveServiceCatalogKey(name) : null;
  return key ? Object.keys(/** @type {Record<string, object>} */ (INSTITUTION_SERVICES)[key] || {}) : [];
}
