/**
 * domain/display/institutionDisplayNameShown.js - THE LABEL SEAM READ THROUGH THE DOOR, AT A PRINT SITE (NAMES BUILD 1, unit 2, the
 * label seam's callers; the chair's N-8 point 4 (a) and (b), N-13 point 2 (d), N-17 point 8 (b); CULTURE NAMES MEASURE 1's
 * CN-4).
 *
 * The door (`churchLinesElsewhere.js :: houseNameShownIn`) prints a house's LABEL (the seam's strip and plural) or its
 * culture's name. A print site that prints the label reads `institutionHouseLabelShownIn`, which is the door. A print site
 * that prints the seam's DISPLAY name (`institutionDisplayName`, the catalogue's brackets kept: "Craft guilds (5-15)")
 * reads `institutionDisplayNameShownIn`: the culture's name where the door prints one, else the display name exactly as
 * today. So a town of the six, and a record that names no culture, print byte for byte what they printed before; only a
 * cell of the door's table changes a printed name.
 *
 * The seam's own functions are re-exported, so a moved site keeps ONE import of the seam (the seam's census,
 * `tests/lint/institutionLabelSeam.census.test.js`, counts it). On a page a reader is shown, the record handed here is the
 * record the page is handed, and nothing else (N-16 point 4). Display only: ids, keys, anchors and every matcher read the
 * stored name. Pure: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/display/houseNameCallers.scan.test.js
 */
import { houseNameShownIn } from './churchLinesElsewhere.js';
import { institutionDisplayName, institutionHouseLabel, houseLabelsInText } from './institutionDisplayName.js';

export { institutionDisplayName, institutionHouseLabel, houseLabelsInText };

/**
 * A house's label as this town prints it: the door (the culture's name where its table holds a cell, else the seam's label).
 * @param {unknown} instOrName the house, or its raw name
 * @param {Parameters<typeof houseNameShownIn>[1]} record the record the page is handed
 * @returns {string}
 */
export function institutionHouseLabelShownIn(instOrName, record) {
  return houseNameShownIn(instOrName, record);
}

/**
 * A house's display name as this town prints it: the door's culture name where the door prints one, else the seam's
 * display name as today (brackets kept).
 * @param {unknown} instOrName the house, or its raw name
 * @param {Parameters<typeof houseNameShownIn>[1]} record the record the page is handed
 * @returns {string}
 */
export function institutionDisplayNameShownIn(instOrName, record) {
  const shown = houseNameShownIn(instOrName, record);
  return shown !== institutionHouseLabel(instOrName) ? shown : institutionDisplayName(instOrName);
}

/**
 * A house's STORED name as this town prints it, for a site that printed the stored name raw (beyond the seam): the door's
 * culture name where the door prints one, else the stored name exactly as today (NAMES BUILD 2, unit 2; the chair's word of
 * 08:19 UTC on 2026-12-13, N-20 point 10 (b)). So a town of the six and a record that names no culture print what they did.
 * @param {string} storedName the house's stored name
 * @param {Parameters<typeof houseNameShownIn>[1]} record the record the page is handed
 * @returns {string}
 */
export function institutionStoredNameShownIn(storedName, record) {
  const shown = houseNameShownIn(storedName, record);
  return shown !== institutionHouseLabel(storedName) ? shown : storedName;
}
