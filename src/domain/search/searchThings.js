/**
 * domain/search/searchThings.js: AN INSTITUTION, A SERVICE'S HOUSE AND A GOOD AS A SEARCH KNOWS THEM, wherever one is chosen from a list
 * (Create's three lists, the pages that add to a settlement): by the names it is printed, stored and was called by, by its kind, by what
 * is said of it and the services it gives; and near it, never said to be it, what it makes, and for a good the houses that make it (what a
 * house only uses says little of it: grain feeds every stable yard). All of it read from the site's own registries; nothing here is authored.
 *
 * Pure. Read by the searches' lazy chunks alone, never by first paint.
 *
 * @enforced-by tests/domain/search/searchList.test.js
 */
import { INSTITUTION_SERVICES } from '../../data/institutionServices.js';
import { resolveServiceCatalogKey } from '../../data/serviceCatalogKey.js';
import { INSTITUTION_FAMILIES, familyNamesByTier } from '../../data/institutionalCatalog.js';
import { goodNamePrinted } from '../display/goodNamesPrinted.js';
import { earlierPrintedNames, institutionDisplayName, institutionHouseLabel } from '../display/institutionDisplayName.js';
import { institutionSupply } from '../supply/institutionSupply.js';

/** @typedef {import('./searchList.js').ListThing} ListThing */

/** The services the catalogue gives an institution, by their own names, read by the key the forge resolves (as `institutionFacts.js` does). @param {string} name @returns {string[]} */
export function servicesOfInstitution(name) {
  const key = name ? resolveServiceCatalogKey(name) : null;
  return key ? Object.keys(/** @type {Record<string, Record<string, unknown>>} */ (/** @type {unknown} */ (INSTITUTION_SERVICES))[key] || {}) : [];
}
/** @param {string} name a stored name @returns {string[]} */
const houseNames = (name) => [String(institutionHouseLabel({ name })), String(institutionDisplayName({ name })), name, ...earlierPrintedNames(name)];

/** @param {string} name a stored name @param {{ names?: string[], kinds?: string[], text?: string[], raw?: unknown }} [more] what the list prints of it besides @returns {ListThing} */
export function institutionThing(name, { names = [], kinds = [], text = [], raw = name } = {}) {
  const supply = institutionSupply(name);
  return {
    type: 'institution', names: [...new Set([...names, ...houseNames(name)])], kinds, raw,
    text: [...text, ...servicesOfInstitution(name).map((s) => String(institutionDisplayName({ name: s })))],
    near: supply ? supply.makes.flat() : [],
  };
}

/** @type {Map<string, string[]> | null} each good by its printed name, small letters, to the houses that make it */
let housesByGood = null;
/** @param {string} good */
function housesOfGood(good) {
  if (!housesByGood) {
    /** @type {Map<string, Set<string>>} */
    const makers = new Map();
    for (const family of INSTITUTION_FAMILIES) for (const { name } of familyNamesByTier(family)) {
      const house = String(institutionHouseLabel({ name }));
      for (const g of institutionSupply(name)?.makes.flat() || []) { const k = g.toLowerCase(); if (!makers.has(k)) makers.set(k, new Set()); /** @type {Set<string>} */ (makers.get(k)).add(house); }
    }
    housesByGood = new Map([...makers].map(([k, houses]) => [k, [...houses]]));
  }
  return housesByGood.get(good.toLowerCase()) || [];
}

/** @param {string} name a stored name @param {{ names?: string[], kinds?: string[], text?: string[], near?: string[], raw?: unknown }} [more] @returns {ListThing} */
export function goodThing(name, { names = [], kinds = [], text = [], near = [], raw = name } = {}) {
  const printed = String(goodNamePrinted(name));
  return { type: 'good', names: [...new Set([...names, printed, name])], kinds, text, near: [...new Set([...near.map((h) => String(institutionHouseLabel({ name: h }))), ...housesOfGood(printed)])], raw };
}
