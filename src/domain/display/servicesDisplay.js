/**
 * servicesDisplay — shared service-category knowledge: which categories a
 * settlement of a given tier is expected to offer, human labels, and the
 * "notable absences" derivation (expected-but-missing categories).
 *
 * Single source consumed by BOTH the web ServicesTab (via tabConstants re-export
 * of EXPECTED_SERVICES_BY_TIER) and the PDF services slice. The PDF previously
 * read a non-existent `settlement.notableAbsences` field (the web computes it),
 * so the dossier's Notable Absences block was always empty.
 */

// Expected service categories per tier. (Was J0 in tabConstants; moved here so
// screen + print derive absences from one map.)
/** @type {Readonly<Record<string, readonly string[]>>} */
export const EXPECTED_SERVICES_BY_TIER = Object.freeze({
  thorp:      ['food'],
  hamlet:     ['food', 'healing'],
  village:    ['food', 'healing', 'equipment'],
  town:       ['food', 'healing', 'equipment', 'information', 'lodging'],
  city:       ['food', 'healing', 'equipment', 'information', 'lodging', 'legal', 'transport'],
  metropolis: ['food', 'healing', 'equipment', 'information', 'lodging', 'legal', 'transport', 'entertainment'],
});

/**
 * THE ONE SPELLING of every service-category label (RS-14, chair ruling 2026-10-30).
 * The screen (tabConstants.js :: Ts takes its labels from here), the PDF's card titles
 * and its absences callout all read this map, so one category has one name on every
 * surface. The `equipment` key is labelled "Goods and crafts" (RS-2; LISTS W1): the bucket holds
 * arms, tools and gear but also raw materials, crafts, livestock sales and markets.
 * @type {Readonly<Record<string, string>>}
 */
export const SERVICE_LABELS = Object.freeze({
  lodging: 'Lodging', food: 'Food and drink', equipment: 'Goods and crafts',
  magic: 'Magical services', information: 'Information', healing: 'Healing and faith',
  transport: 'Transport', legal: 'Civic and financial',
  entertainment: 'Entertainment', employment: 'Employment', criminal: 'Criminal services',
});

/**
 * Human-readable label for a service-category key.
 * @param {string} key service-category key
 * @returns {string}
 */
export const serviceLabel = (key) => SERVICE_LABELS[key] || key;

/**
 * Service categories a settlement of `tier` is expected to have but lacks.
 * Mirrors the web ServicesTab's `missing` computation. `availableServices` is
 * the settlement.availableServices map (category key -> array of services).
 * Returns [{ key, label }].
 * @param {string} tier settlement tier (thorp..metropolis)
 * @param {Record<string, unknown>|null|undefined} availableServices settlement.availableServices map
 * @returns {Array<{ key: string, label: string }>}
 */
export function deriveNotableAbsences(tier, availableServices) {
  const expected = EXPECTED_SERVICES_BY_TIER[tier] || [];
  const avail = availableServices || {};
  return expected
    .filter((k) => !(Array.isArray(avail[k]) && avail[k].length > 0))
    .map((k) => ({ key: k, label: serviceLabel(k) }));
}
