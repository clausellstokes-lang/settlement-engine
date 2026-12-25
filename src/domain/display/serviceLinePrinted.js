/**
 * domain/display/serviceLinePrinted.js: A SERVICE'S LINE AS A PAGE PRINTS IT (NEW WORDS 6, rows 546, 549, 550, 552 and 555). The
 * record keeps the line the catalogue wrote at the forge; every page, the print and the form print it here: in the one spelling,
 * with its full stop, and three lines in plain words. A line the catalogue does not hold (a maker's own service) is printed
 * letter for letter.
 */
import { INSTITUTION_SERVICES, SERVICE_DESC_SIBLINGS } from '../../data/institutionServices.js';
import { descPrintedBritish } from './descWordsBritish.js';
import { withStop } from './townText.js'; import { asThePoolsSpell } from './poolSpelling.js';

/** @type {Readonly<Record<string, string>>} */
const PLAIN = Object.freeze({
  'Remove vagrants from the streets. Resident in exchange for work.': 'Take vagrants off the streets and lodge them in exchange for work.',
  'Commune with Nature, Control Weather, Awaken.': 'The land questioned, the weather turned, a beast or a tree given a mind.',
  'Settle contract/property issues': 'Settle quarrels over contracts and property.',
});

/** Lines that called a good cheap whatever it costs; a settlement saved before keeps them, and the price beside them may be a raised one. */
const NO_PRICE_IN_WORDS = Object.freeze({
  'Ale, cider, and common spirits. Often home-brewed. Cheap.': 'Ale, cider, and common spirits. Often home-brewed.',
  "Wine and common spirits. Often the house's own. Cheap.": "Wine and common spirits. Often the house's own.",
  'Plain, cheap plates, jugs, and storage crocks.': 'Plain plates, jugs, and storage crocks.',
  'Rough stone for road beds and fill, sold cheaply in bulk.': 'Rough stone for road beds and fill, sold in bulk.',
});

/** @type {Set<string> | null} */
let known = null;
/** @returns {Set<string>} every line the catalogue's two tables hold */
function knownLines() {
  if (known) return known;
  const lines = Object.values(INSTITUTION_SERVICES).flatMap((services) => Object.values(services).map((s) => /** @type {{ desc?: unknown }} */ (s)?.desc));
  for (const set of Object.values(SERVICE_DESC_SIBLINGS)) {
    for (const l of /** @type {readonly unknown[]} */ (set)) lines.push(typeof l === 'string' ? l : /** @type {{ text?: unknown }} */ (l)?.text);
  }
  known = new Set(/** @type {string[]} */ (lines.filter((l) => typeof l === 'string')));
  return known;
}

/** @param {string} line the line as the record or the catalogue holds it @returns {string} */
export function serviceLinePrinted(line) {
  const unpriced = /** @type {Record<string, string>} */ (NO_PRICE_IN_WORDS)[String(line).replaceAll('\u2019', "'")];
  if (unpriced) return unpriced;
  const is = asThePoolsSpell(line); // a line stored in the older spelling is the same line
  if (typeof line !== 'string' || !knownLines().has(is)) return line;
  return withStop(PLAIN[is] || descPrintedBritish(is));
}
