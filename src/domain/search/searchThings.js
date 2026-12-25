/**
 * domain/search/searchThings.js: AN INSTITUTION, A SERVICE'S HOUSE AND A GOOD AS A SEARCH KNOWS THEM, wherever one is chosen from a list
 * (Create's three lists, the pages that add to a settlement): by the names it is printed, stored and was called by, by its kind, by what
 * is said of it and the services it gives; and near it, never said to be it, what it needs and makes, and for a good the houses that make
 * or need it. All of it read from the site's own registries; nothing here is authored.
 *
 * Pure. Read by the searches' lazy chunks alone, never by first paint.
 *
 * @enforced-by tests/domain/search/searchList.test.js
 */
import { INSTITUTION_SERVICES } from '../../data/institutionServices.js';
import { INSTITUTION_FAMILIES, familyNamesByTier } from '../../data/institutionalCatalog.js';
import { goodNamePrinted } from '../display/goodNamesPrinted.js';
import { earlierPrintedNames, institutionDisplayName, institutionHouseLabel } from '../display/institutionDisplayName.js';
import { institutionSupply } from '../supply/institutionSupply.js';

/** @typedef {import('./searchList.js').ListThing} ListThing */

/** The services the catalogue gives an institution, by their own names. @param {string} name @returns {string[]} */
export function servicesOfInstitution(name) {
  const menu = /** @type {Record<string, unknown>} */ (/** @type {any} */ (INSTITUTION_SERVICES)[name] || {});
  return Object.keys(menu);
}
/** @param {string} name a stored name @returns {string[]} */
const houseNames = (name) => [String(institutionHouseLabel({ name })), String(institutionDisplayName({ name })), name, ...earlierPrintedNames(name)];

/** @param {string} name a stored name @param {{ names?: string[], kinds?: string[], text?: string[], raw?: any }} [more] what the list prints of it besides @returns {ListThing} */
export function institutionThing(name, { names = [], kinds = [], text = [], raw = name } = {}) {
  const supply = institutionSupply(name);
  return {
    type: 'institution', names: [...new Set([...names, ...houseNames(name)])], kinds, raw,
    text: [...text, ...servicesOfInstitution(name).map((s) => String(institutionDisplayName({ name: s })))],
    near: supply ? [...supply.makes.flat(), ...supply.needs.flat()] : [],
  };
}

/** @type {Map<string, string[]> | null} each good by its printed name, small letters, to the houses that make it, then those that need it */
let housesByGood = null;
/** @param {string} good */
function housesOfGood(good) {
  if (!housesByGood) {
    const makers = new Map();
    const takers = new Map();
    const put = (/** @type {Map<string, Set<string>>} */ to, /** @type {string} */ g, /** @type {string} */ house) => { const k = g.toLowerCase(); if (!to.has(k)) to.set(k, new Set()); /** @type {Set<string>} */ (to.get(k)).add(house); };
    for (const family of INSTITUTION_FAMILIES) for (const { name } of familyNamesByTier(family)) {
      const supply = institutionSupply(name);
      if (!supply) continue;
      const house = String(institutionHouseLabel({ name }));
      for (const g of supply.makes.flat()) put(makers, g, house);
      for (const g of supply.needs.flat()) put(takers, g, house);
    }
    housesByGood = new Map([...new Set([...makers.keys(), ...takers.keys()])].map((k) => [k, [...new Set([...(makers.get(k) || []), ...(takers.get(k) || [])])]]));
  }
  return housesByGood.get(good.toLowerCase()) || [];
}

/** @param {string} name a stored name @param {{ names?: string[], kinds?: string[], text?: string[], near?: string[], raw?: any }} [more] @returns {ListThing} */
export function goodThing(name, { names = [], kinds = [], text = [], near = [], raw = name } = {}) {
  const printed = String(goodNamePrinted(name));
  return { type: 'good', names: [...new Set([...names, printed, name])], kinds, text, near: [...new Set([...near.map((h) => String(institutionHouseLabel({ name: h }))), ...housesOfGood(printed)])], raw };
}
