/**
 * domain/display/townOffers.js — WHAT THIS TOWN OFFERS: THE ONE READER (BH, ruled by the chair 2026-12-05).
 *
 * `townOffersOf(record)` lists the rows a town offers, each with its house and the families
 * (`data/townOffers.js :: OFFER_FAMILIES`) it sells. `townOffersFamily(record, family)` answers "does this
 * town offer that family". Both read ONLY the record they are handed: the owner's page hands the owner's
 * record, the players' page the record it already shows, so the answer never reaches past what that page
 * prints.
 *
 * Every reader of "what the town offers" (the Services rows, the chain cards, the Exports list) asks here,
 * so a good is named for sale or for export only where the same table finds a seller.
 *
 * PURE HEADLESS LEAF: no React, no store, no seed, no clock. A missing or malformed record offers nothing
 * and never throws.
 *
 * @enforced-by tests/domain/display/townOffers.test.js
 */
import { OFFER_FAMILIES, OFFER_FAMILY_KEYS } from '../../data/townOffers.js';

/**
 * @typedef {{ name: string, desc: string, institution: string, category: string,
 *   families: ReadonlyArray<string>, derived: boolean }} TownOffer
 */

/** @param {Record<string, ReadonlyArray<string>>} index @param {string} key @param {string} family */
function addTo(index, key, family) {
  const k = key.trim().toLowerCase();
  const had = index[k] || [];
  if (!had.includes(family)) index[k] = [...had, family];
}

/** Menu row name (lower case) → families, in the table's family order. */
const SERVICE_INDEX = (() => {
  /** @type {Record<string, ReadonlyArray<string>>} */
  const index = {};
  for (const family of OFFER_FAMILY_KEYS) for (const name of OFFER_FAMILIES[family].services) addTo(index, name, family);
  return Object.freeze(index);
})();

/** Chain output / trade good / export label (lower case) → families, in the table's family order. */
const LABEL_INDEX = (() => {
  /** @type {Record<string, ReadonlyArray<string>>} */
  const index = {};
  for (const family of OFFER_FAMILY_KEYS) for (const label of OFFER_FAMILIES[family].labels) addTo(index, label, family);
  return Object.freeze(index);
})();

/** @type {ReadonlyArray<never>} */
const NONE = Object.freeze(/** @type {never[]} */ ([]));

/**
 * The families a Services-menu row sells, by its name.
 * @param {unknown} name
 * @returns {ReadonlyArray<string>}
 */
export function offerFamiliesOfService(name) {
  return typeof name === 'string' ? SERVICE_INDEX[name.trim().toLowerCase()] || NONE : NONE;
}

/**
 * The families a chain output, trade good or export label names.
 * @param {unknown} label
 * @returns {ReadonlyArray<string>}
 */
export function offerFamiliesOfLabel(label) {
  return typeof label === 'string' ? LABEL_INDEX[label.trim().toLowerCase()] || NONE : NONE;
}

/** @param {unknown} v @returns {string} */
const str = (v) => (typeof v === 'string' ? v : '');

/**
 * The rows this record offers, in the record's order (category by category, row by row). A row stored as a
 * bare string is read as a row of that name with no house.
 * @param {unknown} record
 * @returns {ReadonlyArray<TownOffer>}
 */
export function townOffersOf(record) {
  const services = record && typeof record === 'object'
    ? /** @type {{ availableServices?: unknown }} */ (record).availableServices
    : null;
  if (!services || typeof services !== 'object') return NONE;
  const lists = Array.isArray(services) ? [['', services]] : Object.entries(services);
  /** @type {TownOffer[]} */
  const out = [];
  for (const [category, list] of lists) {
    if (!Array.isArray(list)) continue;
    for (const row of list) {
      const name = typeof row === 'string' ? row : row && typeof row === 'object' ? str(/** @type {any} */ (row).name) : '';
      if (!name) continue;
      const r = typeof row === 'object' ? /** @type {any} */ (row) : {};
      out.push(Object.freeze({
        name,
        desc: str(r.desc),
        institution: str(r.institution),
        category: str(category),
        families: offerFamiliesOfService(name),
        derived: false,
      }));
    }
  }
  return Object.freeze(out);
}

/**
 * Does this record offer the family? True only where a row the record holds sells it.
 * @param {unknown} record
 * @param {string} family a key of `OFFER_FAMILIES`
 * @returns {boolean}
 */
export function townOffersFamily(record, family) {
  if (!OFFER_FAMILY_KEYS.includes(family)) return false;
  return townOffersOf(record).some((row) => row.families.includes(family));
}
