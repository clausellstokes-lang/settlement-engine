/**
 * data/brokerageLegality.js
 *
 * A brokerage's legality and the four reads it rests on, a leaf with no imports (BOOT 2, the chair's ruling on STOP 1
 * (ii)): moved letter for letter out of data/informationBrokerageTuning.js, which imports and re-exports them, so the
 * eager card veil reads a house's legality without the brokerage tuning and census tables.
 */

/**
 * The closed capability vocabulary a brokerage catalog entry declares in `serviceKeys`.
 * Effects are service-key-driven and never name-driven, so this list, not a regex over
 * institution names, is what a later slice switches on.
 *
 *   info_calibration  the passive reliability grading a brokerage settlement gains
 *   info_query        the paid per-question sharp-truth service
 *   info_feed         the standing patron contract (major forms only)
 *   info_plant        commissioning a lie through the house (illegal major only)
 *
 * @type {readonly string[]}
 */
export const BROKERAGE_SERVICE_KEYS = Object.freeze([
  'info_calibration', 'info_query', 'info_feed', 'info_plant',
]);

/** The tag that marks a catalog entry as a brokerage rather than a rumour source. */
export const BROKERAGE_TAG = 'brokerage';

/** @param {unknown} v @returns {string} */
export function text(v) {
  return typeof v === 'string' ? v : String(v == null ? '' : v);
}

/**
 * The closed service keys an institution actually declares, in the canonical order of
 * BROKERAGE_SERVICE_KEYS. Anything outside the closed set is dropped, so a custom
 * definition cannot invent a capability by spelling one.
 *
 * @param {{ serviceKeys?: unknown }|null|undefined} institution
 * @returns {readonly string[]}
 */
export function brokerageServiceKeys(institution) {
  const raw = institution && typeof institution === 'object' ? institution.serviceKeys : null;
  if (!Array.isArray(raw)) return Object.freeze([]);
  const declared = new Set(raw.map(text));
  return Object.freeze(BROKERAGE_SERVICE_KEYS.filter((key) => declared.has(key)));
}

/**
 * True when the institution declares at least one closed brokerage service key. This, not
 * the name and not the tag, is the predicate every later effect switches on.
 * @param {{ serviceKeys?: unknown }|null|undefined} institution @returns {boolean}
 */
export function isInformationBrokerage(institution) {
  return brokerageServiceKeys(institution).length > 0;
}

/**
 * 'legal' or 'illegal' for a brokerage, null for anything else. Read off the governed
 * catalog tags: a brokerage carrying the criminal tag is an illegal house, otherwise it is
 * a licensed one.
 * @param {{ serviceKeys?: unknown, tags?: unknown }|null|undefined} institution
 * @returns {string|null}
 */
export function brokerageLegalityOf(institution) {
  if (!isInformationBrokerage(institution)) return null;
  const tags = institution && Array.isArray(institution.tags) ? institution.tags.map(text) : [];
  if (!tags.includes(BROKERAGE_TAG)) return null;
  return tags.includes('criminal') ? 'illegal' : 'legal';
}
