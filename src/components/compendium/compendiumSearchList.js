/**
 * compendium/compendiumSearchList.js: THE COMPENDIUM'S ONE LIST AS THE SITE'S SEARCH READS IT (SEARCH IDEAS, 2026-12-25): the front page's
 * field, "Search this section", the A to Z and the search of the whole site ask these same things, through the one list search
 * (domain/search/searchList.js). An entry is known by its printed name and its other names, by what it is, by its text; an institution
 * also by what its row prints of it: its services, what it needs, makes and hands on.
 *
 * Asked anew at each opening, so what a switch hides is no thing here (institutionSearchEntries.js :: compendiumGlobalSearchIndex).
 */
import { institutionFacts } from '../../domain/compendium/institutionFacts.js';
import { institutionDisplayName } from '../../domain/display/institutionDisplayName.js';
import { askSearchList, makeSearchList } from '../../domain/search/searchList.js';
import { compendiumGlobalSearchIndex, distinctInstitutions, institutionAnchor, institutionText } from './institutionSearchEntries.js';

/** @type {Map<string, string[]> | null} what each institution's row prints, by its entry's id */
let printedOf = null;
function printedById() {
  printedOf ??= new Map(distinctInstitutions().map((/** @type {any} */ i) => {
    const f = institutionFacts(i);
    return [institutionAnchor(i.name), /** @type {string[]} */ ([institutionText(i), ...(f.services || []).map((n) => institutionDisplayName(n)), f.needs, f.makes, i.category].filter(Boolean))];
  }));
  return printedOf;
}
/** An institution's own line, as its row prints it. @param {string} id @returns {string} */
export const institutionLine = (id) => printedById().get(id)?.[0] || '';

/** What an entry IS; any other word beside a name is the section or the scale it stands in, and only says where. */
const KINDS = new Set(['Size', 'Trade route', 'Regional threat', 'Resource', 'Archetype', 'Crisis', 'Institution', 'Relationship', 'Calamity', 'Operation']);

/** @param {any} e an entry of the Compendium's list @returns {import('../../domain/search/searchList.js').ListThing} */
export function compendiumThing(e) {
  const house = e.tab === 'institutions';
  return {
    names: [e.term, ...(e.also || [])], kinds: KINDS.has(e.category) ? [e.category] : [], text: (house && printedById().get(e.id)) || [e.text, e.category], key: e.id,
    ...(house ? { type: 'institution' } : {}), raw: e,
  };
}

/** @type {{ of: string, list: ReturnType<typeof makeSearchList> } | null} */
let made = null;
/** The whole Compendium, ready to be asked. */
export function compendiumSearchList() {
  const index = compendiumGlobalSearchIndex();
  const of = `${index.length}`; // a door that opens brings its entries, and the list is made again
  if (made?.of !== of) made = { of, list: makeSearchList(index.map(compendiumThing)) };
  return made.list;
}

/** What the Compendium answers: its entries, the best first, and those that only belong to it. @param {unknown} query */
export function askCompendium(query) {
  const { direct, related } = askSearchList(compendiumSearchList(), query);
  return { direct: direct.map((h) => h.thing.raw), related: related.map((h) => h.thing.raw) };
}
