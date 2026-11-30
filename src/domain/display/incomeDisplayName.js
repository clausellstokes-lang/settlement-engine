/**
 * domain/display/incomeDisplayName.js — THE INCOME ROW LABEL SEAM (CULTURE-TRUE 127, the thirteenth chair's ruling 127-2
 * of 2026-11-30, row C2 / Q3, on the owner's "setting agnostic").
 *
 * The economy writes its income rows under NAMES that are keys (`generators/economy/economicState.js`): "Church Tithes"
 * and "Church Tithes & Rents" are matched by name in `worldPulse/treasury.js`, `data/crisisDependence.js`,
 * `generators/safetyLineTruth.js` and `dossier/faithReading.js`. So the record keeps the key, every matcher keeps reading
 * it, and a saved world keeps its bytes: ONE seam prints the reader's label, by `institutionDisplayName.js`'s own law
 * (ODQ §934.13: "a display seam, not a schema split").
 *
 * ⛔ A PRINT goes through the seam; a MATCH never does (the same line `institutionDisplayName.js` draws). A name the map
 * does not hold passes through UNCHANGED, so a DM's own income row is never reworded.
 *
 * A zero-import leaf.
 */

/** @type {Readonly<Record<string, string>>} */
export const INCOME_DISPLAY_NAMES = Object.freeze({
  'Church Tithes': 'Temple Tithes',
  'Church Tithes & Rents': 'Temple Tithes & Rents',
});

/**
 * The label a reader sees for an income row: the row object (`{ source }`) or its raw name.
 * @param {unknown} rowOrName @returns {string} the label, the raw name unchanged, or '' for nothing
 */
export function incomeDisplayName(rowOrName) {
  const raw = typeof rowOrName === 'string' ? rowOrName
    : (rowOrName && typeof rowOrName === 'object' ? /** @type {{ source?: unknown }} */ (rowOrName).source : null);
  if (typeof raw !== 'string' || !raw) return '';
  return Object.hasOwn(INCOME_DISPLAY_NAMES, raw) ? INCOME_DISPLAY_NAMES[raw] : raw;
}

export default incomeDisplayName;
