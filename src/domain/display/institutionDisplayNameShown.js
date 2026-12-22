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
import { institutionDisplayName, institutionHouseLabel, houseLabelsInText, HOUSE_LABEL_WORDS, nameMarkPrinted } from './institutionDisplayName.js';

export { institutionDisplayName, institutionHouseLabel, houseLabelsInText, nameMarkPrinted };

/**
 * A house's label as this town prints it: the door (the culture's name where its table holds a cell, else the seam's label).
 * @param {unknown} instOrName the house, or its raw name
 * @param {Parameters<typeof houseNameShownIn>[1]} record the record the page is handed
 * @returns {string}
 */
export function institutionHouseLabelShownIn(instOrName, record) {
  return nameMarkPrinted(houseNameShownIn(instOrName, record));
}

/**
 * A house's display name as this town prints it: the door's culture name where the door prints one, else the seam's
 * display name as today (brackets kept).
 * @param {unknown} instOrName the house, or its raw name
 * @param {Parameters<typeof houseNameShownIn>[1]} record the record the page is handed
 * @returns {string}
 */
export function institutionDisplayNameShownIn(instOrName, record) {
  return nameMarkPrinted(institutionDisplayNameStraightIn(instOrName, record));
}

/**
 * The same name with the catalogue's straight mark: for a line that is stored or compared (row 336), never for a print.
 * @param {unknown} instOrName @param {Parameters<typeof houseNameShownIn>[1]} record @returns {string}
 */
export function institutionDisplayNameStraightIn(instOrName, record) {
  const shown = houseNameShownIn(instOrName, record);
  if (shown !== institutionHouseLabel(instOrName)) return shown;
  const display = institutionDisplayName(instOrName);
  // a name with no bracket takes the house's new words here too, so one house has one name (rows 388 to 393)
  return Object.hasOwn(HOUSE_LABEL_WORDS, display) ? HOUSE_LABEL_WORDS[display] : display;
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
  return nameMarkPrinted(shown !== institutionHouseLabel(storedName) ? shown : storedName);
}

/** @param {string} s @returns {string} the text, every RegExp metacharacter escaped */
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * THE DOOR'S TWIN OF `houseLabelsInText` (NAMES BUILD 6, unit 4; CULTURE NAMES MEASURE 1's CN-5): A STORED SENTENCE THAT NAMES
 * A HOUSE, read at print with each held house's name AS THIS TOWN PRINTS IT. The seam's reading first (every raw or display
 * spelling of a held house to its label, `houseLabelsInText`, unchanged), then each held house whose door prints another name
 * than its label has that label, standing whole (no letter or digit beside it), read as the door's name. So a town of the six,
 * and a record that names no culture, print byte for byte what `houseLabelsInText` prints. The record keeps its bytes; every
 * matcher of a stored sentence (the siege list's, `impairedListShown.js`) reads the stored line before this. Pure.
 * @param {unknown} text the stored sentence
 * @param {ReadonlyArray<unknown>} houses the settlement's institutions (objects or raw names)
 * @param {Parameters<typeof houseNameShownIn>[1]} record the record the page is handed
 * @returns {string}
 */
export function houseLabelsInTextShownIn(text, houses, record) {
  const labelled = houseLabelsInText(text, houses);
  if (!labelled) return labelled;
  /** @type {Map<string, string>} */
  const swaps = new Map();
  for (const h of Array.isArray(houses) ? houses : []) {
    const raw = typeof h === 'string' ? h : (h && typeof h === 'object' ? /** @type {{ name?: unknown }} */ (h).name : null);
    if (typeof raw !== 'string' || !raw) continue;
    const label = institutionHouseLabel(raw);
    const shown = nameMarkPrinted(houseNameShownIn(raw, record));
    if (label && shown && shown !== label && !swaps.has(label)) swaps.set(label, shown);
  }
  if (!swaps.size) return labelled;
  const pattern = new RegExp(`(?<![\\p{L}\\p{N}])(?:${[...swaps.keys()].sort((a, b) => b.length - a.length).map(escapeRe).join('|')})(?![\\p{L}\\p{N}])`, 'gu');
  return labelled.replace(pattern, (m) => swaps.get(m) ?? m);
}
