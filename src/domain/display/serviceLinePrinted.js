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

/** The bakers' line that calls bread what most people live on, and its twin (`generators/stapleOf.js :: BREAD_NOT_FIRST_LINES`). */
const BREAD_LIVED_ON = ', which most people live on';

/**
 * @param {string} line the line as the record or the catalogue holds it
 * @param {unknown} [settlement] whose service it is: where grain is not among its own sources of food, nobody is said to live on bread (ROUND 1, wealth)
 * @returns {string}
 */
export function serviceLinePrinted(line, settlement = null) {
  if (settlement && typeof line === 'string' && line.startsWith(`Daily bread${BREAD_LIVED_ON}`) && !raisesGrain(settlement)) return serviceLinePrinted(line.replace(BREAD_LIVED_ON, ''));
  const unpriced = /** @type {Record<string, string>} */ (NO_PRICE_IN_WORDS)[String(line).replaceAll('\u2019', "'")];
  if (unpriced) return unpriced;
  const is = asThePoolsSpell(line); // a line stored in the older spelling is the same line
  if (typeof line !== 'string' || !knownLines().has(is)) return line;
  const said = withStop(PLAIN[is] || descPrintedBritish(is));
  // a line of the catalogue calls the place by the size it has, whatever size the house is made for (round 2 of 2026-12-25, road.md class 3)
  return settlement ? saidAtItsSize(said, tierNounFor(/** @type {never} */ (/** @type {{ tier?: unknown }} */ (settlement).tier)) ?? '') : said;
}

/** Whether the place raises grain of its own; a record that names no sources is unread. @param {unknown} settlement @returns {boolean} */
function raisesGrain(settlement) {
  const listed = /** @type {{ economicState?: { foodSecurity?: { foodRecord?: { foodSources?: unknown } | null } | null } | null }} */ (settlement).economicState?.foodSecurity?.foodRecord?.foodSources;
  return !Array.isArray(listed) || foodSourcesByYield(settlement, { ownGrainSold: sellsOwnGrain(settlement) }).some(givesBread);
}
import { foodSourcesByYield, givesBread } from '../facts/foodByYield.js';
import { sellsOwnGrain } from '../foodways.js';
import { saidAtItsSize } from './toldAtSize.js';
import { tierNounFor } from './stateProse/weaveBlock.js';
