/**
 * library/librarySearch.js: THE LIBRARY'S SEARCH (SEARCH IDEAS, 2026-12-25), by the one list search of the site
 * (domain/search/searchList.js): a settlement is found by its name, by its size, its trade route and the crisis it stands under as the shelf
 * prints them or by another word for them, by its people and its powers; and, apart, by an idea that belongs to its crisis or to one
 * of its powers ("an empty larder" to one in a famine). Nothing else of a settlement is read.
 *
 * A destroyed settlement's crisis is over, and its people's names are read to the fiftieth as before.
 */
import { SIZE_LABEL } from '../../config/tierFacts.js';
import { crisisNamePrinted } from '../../domain/display/crisisNamePrinted.js';
import { displayLabel } from '../../domain/display/humanizeEngineTokens.js';
import { foldSearchText } from '../../domain/dossier/dossierSearchMatch.js';
import { askSearchList, isListAsked, makeSearchList } from '../../domain/search/searchList.js';
import { isDestroyedRow } from '../map/heraldRegister.js';

/** The names of the crises a settlement stands under, as a page prints them. @param {any} save @returns {string[]} */
function crisesOf(save) {
  if (isDestroyedRow(save)) return [];
  return [save?.settlement?.stress].flat().map((s) => (s && typeof s === 'object' ? crisisNamePrinted(s.label || s.name) : '')).filter((s) => typeof s === 'string' && s);
}
const names = (/** @type {unknown} */ rows, /** @type {(row: any) => unknown} */ nameOf, /** @type {number} */ most) => (Array.isArray(rows) ? rows.slice(0, most).map(nameOf) : [])
  .filter((n) => typeof n === 'string' && n);

/** @param {any} save */
const powersOf = (save) => names(save?.settlement?.powerStructure?.factions, (f) => f?.faction || f?.name, 20);
/** The powers that stand in more than a third of a shelf: each is found by its own word, and no other word ("church") brings the whole shelf. @param {ReadonlyArray<any>} saves */
function commonPowers(saves) {
  /** @type {Map<string, number>} */
  const count = new Map();
  for (const save of saves) for (const p of new Set(powersOf(save))) count.set(p, (count.get(p) || 0) + 1);
  return new Set([...count].filter(([, n]) => n > Math.max(3, saves.length / 3)).map(([p]) => p));
}

/** @param {any} save @param {ReadonlySet<string>} common @returns {import('../../domain/search/searchList.js').ListThing} */
function thingOf(save, common) {
  const size = save?.tier || save?.settlement?.tier;
  const route = save?.settlement?.config?.tradeRouteAccess;
  const crises = crisesOf(save);
  const powers = powersOf(save);
  return {
    names: names([save?.name, save?.settlement?.name], (n) => n, 2),
    kinds: names([SIZE_LABEL[size], size, route, route && displayLabel('tradeRouteAccess', route), ...crises], (n) => n, 12),
    text: [...names(save?.settlement?.npcs, (n) => n?.name, 50), ...powers.filter((p) => !common.has(p))], holds: [...powers.filter((p) => !common.has(p)), ...crises],
    said: powers.filter((p) => common.has(p)), raw: save,
  };
}

/** One letter or a sign asks nothing, unless a settlement is called just that. @param {ReadonlyArray<any>} saves @param {unknown} query */
function byOneSign(saves, query) {
  const typed = foldSearchText(query);
  const called = typed ? saves.filter((s) => foldSearchText(s?.name || s?.settlement?.name || '') === typed) : [];
  return called.length ? { found: new Map(called.map((s) => [s, 1])), related: new Map() } : null;
}

/** @type {WeakMap<object, ReturnType<typeof makeSearchList>>} a shelf's words, read once */
const shelves = new WeakMap();

/**
 * The settlements a text finds, the best first, and after them those it is only related to; null where too little is typed to search.
 * @param {ReadonlyArray<any>} saves @param {unknown} query
 * @returns {{ found: Map<any, number>, related: Map<any, number> } | null}  each save to its place
 */
export function findOnShelf(saves, query) {
  if (!isListAsked(query)) return byOneSign(saves, query);
  let list = shelves.get(saves);
  if (!list) { const common = commonPowers(saves); list = makeSearchList(saves.map((s) => thingOf(s, common))); shelves.set(saves, list); }
  const { direct, related } = askSearchList(list, query);
  const placed = (/** @type {ReadonlyArray<any>} */ hits) => new Map(hits.map((h) => [h.thing.raw, h.score]));
  return { found: placed(direct), related: placed(related) };
}
