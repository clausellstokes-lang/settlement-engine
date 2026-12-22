/**
 * domain/townEdit/goodsListed.js: WHICH GOODS THE ADDING PAGE LISTS (the second pass's rows 408, 414 and 422).
 *
 * WHAT IS LISTED AND NOTHING ELSE CHANGES: the fit's universe, the door and every saved record keep every good.
 * A good is left off where nothing of it can be carried out of or into a settlement (a service, a fee, a court's work):
 * the goods with no ground of their own and no chain that exports, less those that can be carried. Three exports are left
 * off the imports, and the sawmill's one good is listed under one of its two words. Pure.
 */

/** Nobody sends these out or brings them in (row 408). */
export const NOT_CARRIED = Object.freeze([
  'Financial services', 'International banking services', 'Cargo handling', 'Goods storage', 'Overland cargo transport',
  'Escorted caravan', 'Pack animal hire', 'Route intelligence', 'Toll income', 'Market taxes', 'Transit trade profit',
  'Strategic control', 'Trade access fees',
  'Defence services', 'Weapons training', 'Armed escort', 'Mercenary hire', 'Training services', 'Monster hunting services', 'Dungeon clearance',
  'Medical treatment', 'Surgery', 'Quarantine', 'Medical training', 'Medical care (basic)',
  'Information brokerage', 'Long-distance messages', 'Intelligence services', 'Divination and scrying', 'Public proclamations', 'Message relay',
  'Religious services', 'Education (basic)', 'Poor relief', 'Record keeping', 'Sanctuary', 'Civil disputes', 'Criminal trials',
  'Notary services', 'Legal services', 'Hospitality for travellers',
  'Lodging', 'Stabling', 'Hiring hall', 'Gambling', 'Performances', 'Music and song', 'Musical education', 'Magical entertainment',
  'Games of chance', 'Gladiatorial combat', 'Monster exhibitions', 'Public games',
  'Import/export bypass', 'Safe houses', 'Fencing stolen goods', 'Illegal services', 'Guild protection', 'Contract killing',
  'Intimidation services', 'Comprehensive black market',
]);

/** Exports that stand in no list of imports (row 414). */
export const EXPORTS_ALONE = Object.freeze(['Grain export', 'Bulk food exports', 'Date export']);

/** The sawmill's good: the word left off, the word listed (row 422). */
const ONE_GOOD = Object.freeze(['Milled lumber', 'Milled timber']);

const fold = (/** @type {unknown} */ s) => String(s ?? '').toLowerCase().replace(/\s*\([^)]*\)$/, '');
const OFF = new Set(NOT_CARRIED.map(fold));
const OFF_IMPORTS = new Set(EXPORTS_ALONE.map(fold));

/**
 * @param {string} label a good of the universe or the catalogue @param {'export' | 'import'} side
 * @param {ReadonlyArray<unknown>} [held] the settlement's own list of that side
 * @returns {boolean}
 */
export function goodListed(label, side, held = []) {
  const key = fold(label);
  // "(basic)" is the name's own bracket, so the whole name is asked too
  if (OFF.has(key) || NOT_CARRIED.includes(label)) return false;
  if (side === 'import' && OFF_IMPORTS.has(key)) return false;
  if (label === ONE_GOOD[0]) return false;
  if (label === ONE_GOOD[1] && held.some((h) => fold(h) === fold(ONE_GOOD[0]))) return false;
  return true;
}

/** The settlement's own two lists, for what the page leaves out and names as held: a match, never a print of the record.
 * @param {{ economicState?: { primaryExports?: unknown, primaryImports?: unknown } } | null | undefined} town @returns {{ exports: string[], imports: string[] }} */
export function heldGoods(town) {
  const list = (/** @type {unknown} */ v) => (Array.isArray(v) ? v.map(String) : []);
  return { exports: list(town?.economicState?.primaryExports), imports: list(town?.economicState?.primaryImports) };
}
