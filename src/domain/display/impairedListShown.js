/**
 * domain/display/impairedListShown.js — THE OUTLOOK'S LIST OF HOUSES "critically impaired by siege", AS THE TAB AND THE PDF
 * PRINT IT (BAR7-CARDS item 3, BRIEF-BAR7, 2026-11-17; vetoable by the owner).
 *
 * BAR6-RECORD (d) (LAW 8's 8e.outlook, the chair's direction of BRIEF-BAR6): THE OUTLOOK'S LIST AND THE HOUSES' CARDS READ
 * ONE READING. The record's list (`viability.js`, from the trade dependencies) named a house its own card prints bare
 * ("Mercenary quarter", bar0-city-under_siege+famine-rand-34); the list prints only the houses the mark leaf marks
 * (`crisisStoppedRow.js :: rowMarkText`), with its count, and no line where it marks none. The record keeps its list.
 *
 * BAR7-CARDS item 3 (the seam's PDF seat left it by name, `BAR6-SEAM-PDF-HANDBACK.md`, LEFT item 2): the helper stood
 * private in `ViabilityTab.jsx`, and the PDF's `viewModel.js :: viabilitySlice` printed the record's raw list, so the two
 * named different houses (16 towns of the 150, 11 of the 720). It is moved here unchanged, the tab imports it, the PDF
 * reads it: one reading. Display only: no draw, no stored byte.
 */
import { institutionDisplayName } from './institutionDisplayName.js';
import { rowMarkText } from './crisisStoppedRow.js';

/**
 * A stress-effect issue of the record (`economicViability.issues`), the shape `validationOnPage.js :: stressEffectsOf` returns:
 * its description a string, or an object carrying the short and the long text.
 * @typedef {import('./validationOnPage.js').ViabilityIssue} StressEffect
 */
/** A row of the record's roster, read by name. @typedef {{ name?: unknown, [key: string]: unknown }} RosterRow */
/** The settlement record, as far as this leaf reads it. @typedef {{ institutions?: RosterRow[] | null, [key: string]: unknown }} SettlementRecord */

/** The record's line, as `viability.js` writes it. */
export const IMPAIRED_LIST = /^(\d+) institutions? critically impaired by siege: (.+)\.$/;

/**
 * A stress-effect issue as the page prints it: the list line keeps only the houses the mark leaf marks (a name the roster
 * does not hold is kept), recounted; null where it keeps none; every other issue unchanged.
 * @param {StressEffect | null | undefined} item a stress-effect issue @param {SettlementRecord | null | undefined} s the settlement record
 * @returns {StressEffect | null | undefined}
 */
export function impairedListMarked(item, s) {
  const desc = item?.description;
  const d = typeof desc === 'object' && desc ? (desc.short || desc.text) : desc;
  const m = typeof d === 'string' ? IMPAIRED_LIST.exec(d) : null;
  if (!m) return item;
  if (hasGoodsAccount(/** @type {any} */ (s))) { // ROUND 1, wealth: one tally, off the marks the page prints on the institutions
    const names = markedNames(s, /^(?:Stopped|Curtailed|Short)\b/, m[2].split(', '));
    return names.length ? { ...item, description: siegeTallyLine(names) } : null;
  }
  const houses = Array.isArray(s?.institutions) ? s.institutions : [];
  const kept = m[2].split(', ').filter((name) => {
    const house = houses.find((h) => h?.name === name || institutionDisplayName(h?.name) === name);
    return !house || !!rowMarkText(s, 'house', house);
  });
  if (!kept.length) return null;
  return { ...item, description: siegeListLine(kept) };
}

/**
 * The printed line, and the only one: the record keeps its own sentence.
 * @param {ReadonlyArray<string>} kept the institutions the line names, in the record's order @returns {string}
 */
export const siegeListLine = (kept) => `The siege has cut off ${kept.length === 1 ? 'this institution\u2019s' : `these ${kept.length} institutions\u2019`} supplies: ${kept.join(', ')}.`;

/**
 * The stress effects the Outlook prints, in the record's order: `stressEffectsOf` (the record's list), each read by
 * `impairedListMarked`. The tab and the PDF both print this.
 * @param {ReadonlyArray<StressEffect> | null | undefined} effects the record's stress effects (`validationOnPage.js :: stressEffectsOf`)
 * @param {SettlementRecord | null | undefined} s
 * @returns {StressEffect[]}
 */
export function stressEffectsShown(effects, s) {
  /** @type {StressEffect[]} */ const out = [];
  for (const item of Array.isArray(effects) ? effects : []) {
    const shown = impairedListMarked(item, s);
    if (shown) out.push(withTheSourceSaid(shown, s));
  }
  return out;
}

/** An effect whose text names the source a famine failed, that source told by its share (ROUND 2, wealth: every road to these effects comes by here). @param {StressEffect} item @param {unknown} s @returns {StressEffect} */
function withTheSourceSaid(item, s) {
  const said = (/** @type {unknown} */ v) => (typeof v === 'string' ? failedSourceShown(v, s) : v);
  const { description, message } = /** @type {{ description?: unknown, message?: unknown }} */ (item);
  const told = description && typeof description === 'object' ? { ...description, short: said(/** @type {any} */ (description).short), text: said(/** @type {any} */ (description).text) } : said(description);
  return JSON.stringify([told, said(message)]) === JSON.stringify([description, message]) ? item : /** @type {StressEffect} */ ({ ...item, description: told, ...(message === undefined ? {} : { message: said(message) }) });
}
import { failedSourceShown } from './failedSourceShown.js';

// ── ROUND 1, wealth: ONE TALLY OF WHO GOES SHORT ── The record's list comes from an older table of trade dependencies, the marks on the institutions
// from the account of goods, and each claimed to be the whole list. Where a settlement keeps the account, the list is counted off the marks.

/** So many names are said; of the rest, how many. */
const NAMED = 6;

/**
 * The institutions whose printed mark is of a kind, those of the record's own list first. @param {SettlementRecord | null | undefined} s
 * @param {RegExp} kind @param {ReadonlyArray<string>} first @returns {string[]}
 */
function markedNames(s, kind, first) {
  const rows = (Array.isArray(s?.institutions) ? s.institutions : []).filter((h) => kind.test(rowMarkText(s, 'house', h) ?? ''));
  const names = rows.map((h) => String(institutionDisplayName(h.name) ?? h.name)), listed = (/** @type {string} */ name) => (first.includes(name) ? 0 : 1);
  return names.map((name, at) => ({ name, at })).sort((a, b) => listed(a.name) - listed(b.name) || a.at - b.at).map(({ name }) => name);
}

/** @param {ReadonlyArray<string>} names @returns {string} the names, or the first of them and how many more there are */
const namesSaid = (names) => (names.length > NAMED + 1 ? `${names.slice(0, NAMED).join(', ')} and ${names.length - NAMED} more` : names.join(', '));

/** The siege's line, counted off the marks. @param {ReadonlyArray<string>} names @returns {string} */
export const siegeTallyLine = (names) => `The siege has stopped or slowed ${names.length === 1 ? 'this institution' : `these ${names.length} institutions`}: ${namesSaid(names)}.`;

/** The record's line of a place no good road reaches, as `viability.js` writes it. */
const ISOLATED_LIST = /^\d+ institutions? (operating on stockpiles only|supplied only irregularly over a poor road) \(isolated trade\): (.+?)\.?$/;

/**
 * That line in the record's own form (`outlookShown.js` says it), its institutions the ones the page marks short of something; as it stood where the
 * settlement keeps no account of goods, or the page marks none. @param {string} text @param {unknown} s @returns {string}
 */
export function isolatedTally(text, s) {
  const m = typeof text === 'string' ? ISOLATED_LIST.exec(text) : null;
  if (!m || !hasGoodsAccount(/** @type {any} */ (s))) return text;
  const names = markedNames(/** @type {SettlementRecord} */ (s), /^(?:Short of|Stopped for lack)\b/, m[2].split(', '));
  return names.length ? `${names.length} institution${names.length === 1 ? '' : 's'} ${m[1]} (isolated trade): ${namesSaid(names)}.` : text;
}
import { hasGoodsAccount } from '../fortune/fortuneLaw.js';
