/**
 * domain/townEdit/institutionSizes.js: THE SIZES OF AN INSTITUTION, one source for every page (TOWN FIT 1, unit F2).
 *
 * Read from the catalogue alone (`src/data/institutionalCatalog.js`); no second list is kept by hand. For a catalogue
 * name it answers the smallest size at which the simulator offers it (the floor, with the population the row asks
 * for where a row asks one) and the largest size at which the catalogue lists it (the owner's "suggested ceiling").
 * It draws nothing and changes nothing.
 */
import { institutionalCatalog, INSTITUTION_TIERS, institutionRowGuards } from '../../data/institutionalCatalog.js';

/**
 * @typedef {{
 *   name: string,
 *   smallest: string,
 *   largest: string,
 *   sizes: string[],
 *   population: number | null,
 * }} InstitutionSizes
 *   `sizes`: every size whose catalogue block lists the name, smallest first; `population`: the population the row
 *   at the smallest size asks for, or null where it asks none
 */

/** @type {Map<string, InstitutionSizes>} */
const SIZES_BY_NAME = new Map();
for (const tier of INSTITUTION_TIERS) {
  for (const shelfRows of Object.values(institutionalCatalog[tier] || {})) {
    for (const [name, row] of Object.entries(shelfRows || {})) {
      const minTier = typeof row?.minTier === 'string' ? row.minTier : null;
      if (minTier && INSTITUTION_TIERS.indexOf(tier) < INSTITUTION_TIERS.indexOf(minTier)) continue;
      const known = SIZES_BY_NAME.get(name);
      if (known) { known.sizes.push(tier); known.largest = tier; continue; }
      const floor = institutionRowGuards(tier, name)?.minPopulation;
      SIZES_BY_NAME.set(name, { name, smallest: tier, largest: tier, sizes: [tier], population: typeof floor === 'number' ? floor : null });
    }
  }
}
for (const entry of SIZES_BY_NAME.values()) { Object.freeze(entry.sizes); Object.freeze(entry); }

/**
 * The sizes of a catalogue institution, or null for a name the catalogue does not hold.
 * @param {string} name the catalogue name (the record's `name`)
 * @returns {InstitutionSizes | null}
 */
export function institutionSizes(name) {
  return SIZES_BY_NAME.get(String(name ?? '')) ?? null;
}

/**
 * Every catalogue name with its sizes, in catalogue order (the smallest size's block first).
 * @returns {InstitutionSizes[]}
 */
export function allInstitutionSizes() {
  return [...SIZES_BY_NAME.values()];
}

/**
 * How many sizes an institution stands above (positive) or below (negative) a town's size; nought where the
 * catalogue lists it at the town's size. Null for a name the catalogue does not hold or an unknown size.
 * @param {string} name @param {string} townSize
 * @returns {number | null}
 */
export function sizeSteps(name, townSize) {
  const sizes = institutionSizes(name);
  const at = INSTITUTION_TIERS.indexOf(String(townSize ?? ''));
  if (!sizes || at < 0) return null;
  if (sizes.sizes.includes(INSTITUTION_TIERS[at])) return 0;
  const lo = INSTITUTION_TIERS.indexOf(sizes.smallest);
  const hi = INSTITUTION_TIERS.indexOf(sizes.largest);
  if (lo > at) return lo - at;
  if (hi < at) return hi - at;
  return 0;
}
