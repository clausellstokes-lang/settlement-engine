/**
 * compendium/compendiumSearchList.js: THE COMPENDIUM'S ONE LIST AS THE SITE'S SEARCH READS IT (SEARCH IDEAS, 2026-12-25): the front page's
 * field, "Search this section", the A to Z and the search of the whole site ask these same things, through the one list search
 * (domain/search/searchList.js). An entry is known by its printed name and its other names, by what it is, by its text; an institution
 * also by what its row prints of it: its services, what it needs, makes and hands on. So is a resource by the land it lies in and what
 * it gives, and a crisis by the prices it moves: their rows print it, and their entries hold only their line.
 *
 * Asked anew at each opening, so what a switch hides is no thing here (institutionSearchEntries.js :: compendiumGlobalSearchIndex).
 */
import { COMPENDIUM_DATA as CD } from '../../domain/compendium/generated/compendiumData.generated.js';
import { institutionFacts } from '../../domain/compendium/institutionFacts.js';
import { CRISES, RESOURCES } from '../../domain/compendium/sectionLists.js';
import { institutionDisplayName } from '../../domain/display/institutionDisplayName.js';
import { askSearchList, isListAsked, makeSearchList, relatedShown } from '../../domain/search/searchList.js';
import { compendiumGlobalSearchIndex, distinctInstitutions, institutionAnchor, institutionText } from './institutionSearchEntries.js';
import { slug } from './registrySlug.js';

/** @type {Map<string, string[]> | null} what each institution's row prints, by its entry's id */
let printedOf = null;
function printedById() {
  printedOf ??= new Map(distinctInstitutions().map((/** @type {any} */ i) => {
    const f = institutionFacts(i);
    return [institutionAnchor(i.name), /** @type {string[]} */ ([institutionText(i), ...(f.services || []).map((n) => institutionDisplayName(n)), f.needs, f.makes, ...(f.flowsInto || []).map((t) => t.printed), i.category].filter(Boolean))];
  }));
  return printedOf;
}
/** An institution's own line, as its row prints it. @param {string} id @returns {string} */
export const institutionLine = (id) => printedById().get(id)?.[0] || '';

/** What a resource's and a crisis' row prints besides its line, by its entry's id ("honey", "bread"). @type {Map<string, string[]>} */
const BESIDES = new Map([
  ...RESOURCES.map((/** @type {any} */ r) => /** @type {[string, string[]]} */ ([r.id, [r.land, r.gives].filter(Boolean)])),
  ...CRISES.map((/** @type {any} */ c) => /** @type {[string, string[]]} */ ([`stress-${slug(c.id)}`, (/** @type {any} */ (CD.crisisPrices)[c.id] || []).flat()])),
]);

/** What an entry IS; any other word beside a name is the section or the scale it stands in, and only says where. */
const KINDS = new Set(['Size', 'Trade route', 'Regional threat', 'Resource', 'Archetype', 'Crisis', 'Institution', 'Relationship', 'Calamity', 'Operation']);

/** @param {any} e an entry of the Compendium's list @returns {import('../../domain/search/searchList.js').ListThing} */
export function compendiumThing(e) {
  const house = e.tab === 'institutions';
  return {
    // a house's other names are its names; the names a way of ruling goes by are said of it
    names: [e.term, ...(house ? e.also || [] : [])], kinds: KINDS.has(e.category) ? [e.category] : [],
    text: (house && printedById().get(e.id)) || [e.text, ...(e.also || []), e.category, ...(BESIDES.get(e.id) || [])], key: e.id,
    ...(house ? { type: 'institution' } : {}), ...(/^(?:level|governance)-/.test(e.id) ? { scale: true } : {}), raw: e,
  };
}

/** A thing with what its row prints besides. @param {import('../../domain/search/searchList.js').ListThing} thing @param {string[]} [lines] @returns {import('../../domain/search/searchList.js').ListThing} */
const withPrinted = (thing, lines = []) => (lines.length ? { ...thing, text: [...(thing.text || []), ...lines] } : thing);

/** @type {Map<string, { of: number, list: ReturnType<typeof makeSearchList> }>} each list, its words read once */
const lists = new Map();
/** @param {string} name @param {ReadonlyArray<any>} entries @param {ReadonlyArray<{ id: string, name: string, text?: string }>} [heads] @param {Map<string, string[]>} [printed] */
function listOf(name, entries, heads = [], printed = new Map()) {
  const had = lists.get(name);
  const of = entries.length; // a door that opens brings its entries, and the list is made again
  if (had && had.of === of) return had.list;
  const things = entries.map((e) => withPrinted(compendiumThing(e), printed.get(e.id)));
  for (const { id, name: head, text = '' } of heads) things.push({ names: [head], text: [text], raw: { id, head: true } });
  const list = makeSearchList(things);
  lists.set(name, { of, list });
  return list;
}

/** What the Compendium answers: its entries, the best first, and those that only belong to it. @param {unknown} query */
export function askCompendium(query) {
  const { direct, related } = askSearchList(listOf('', compendiumGlobalSearchIndex()), query);
  return { direct: direct.map((h) => h.thing.raw), related: relatedShown(related).map((h) => h.thing.raw) };
}

/** The entries of a list that a text finds, the best first (none that is only related). @param {unknown} query @param {ReadonlyArray<any>} [index] */
export const matchCompendium = (query, index = compendiumGlobalSearchIndex()) => askSearchList(listOf(`list ${index.length} ${index[0]?.id || index[0]?.term || ''}`, index), query).direct.map((h) => h.thing.raw);

/**
 * "SEARCH THIS SECTION": what the typed words find on one section's page, asked by the entry's id. With nothing typed every row stands in
 * its own order. A part's heading, which is no entry, is handed in `heads` and asked by its id too.
 * What a row prints there and its entry does not hold is handed in `printed`, by the entry's id; `as` names the list where that changes.
 * @param {string} tab @param {unknown} search @param {ReadonlyArray<{ id: string, name: string, text?: string }>} [heads] @param {Map<string, string[]>} [printed] @param {string} [as]
 */
export function sectionSearch(tab, search, heads, printed, as = '') {
  const on = isListAsked(search);
  const found = on ? askSearchList(listOf(`${tab}${as}`, compendiumGlobalSearchIndex().filter((/** @type {any} */ e) => e.tab === tab), heads, printed), search) : { direct: [], related: [] };
  const at = new Map(found.direct.map((h, i) => /** @type {[string, number]} */ ([h.thing.raw.id, i])));
  const has = (/** @type {string} */ id) => !on || at.has(id);
  return {
    on, has,
    /** Rows a search keeps, the best first; at rest all of them as they came. @template T @param {ReadonlyArray<T>} rows @param {(row: T) => string} idOf @returns {T[]} */
    rows: (rows, idOf) => (on ? rows.filter((r) => at.has(idOf(r))).sort((a, b) => /** @type {number} */ (at.get(idOf(a))) - /** @type {number} */ (at.get(idOf(b)))) : [...rows]),
    /** Whether a scale is kept, which stands whole: by its own word or by one of its levels. @param {{ id: string, levels: ReadonlyArray<{ name: string }>, after?: ReadonlyArray<{ name: string }> }} l */
    scale: (l) => has(`ladder-${slug(l.id)}`) || [...l.levels, ...(l.after || [])].some((v) => has(`level-${slug(l.id)}-${slug(v.name)}`)),
    /** The few entries that only belong to the words. */
    related: relatedShown(found.related.filter((h) => !h.thing.raw.head)).map((h) => h.thing.raw),
  };
}
