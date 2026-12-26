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
 * It imports the houses' own label seam alone, which imports nothing.
 */

import { institutionHouseLabel } from './institutionDisplayName.js';

/** @type {Readonly<Record<string, string>>} */
export const INCOME_DISPLAY_NAMES = Object.freeze({
  'Church Tithes': 'Temple tithes',
  'Church Tithes & Rents': 'Temple tithes and rents',
});

/** The catalogue's other income rows, in the sentence case every list of the page is in (row 575). Print only. */
const INCOME_SENTENCE_CASE = Object.freeze(Object.fromEntries([
  'Agricultural Rents', 'Apothecary & Alchemy', 'Arcane Economy', 'Arcane Industry', 'Banking Fees', 'Building Stone Sales',
  'Clay Sales', 'Coal Sales', 'Court Fees & Fines', 'Enchanted Goods Premium', 'Entrepôt Trade', 'Financial Services',
  'Gate Tolls', 'Grain Sales', 'Guild Fees', 'Guild Licensing', 'Herbalist & Apothecary', 'International Commerce',
  'Iron & Metalwork', 'Iron Ore Sales', 'Magical Trade Revenue', 'Market Taxes', 'Military Extraction', 'Military Levy',
  'Pilgrim Trade', 'Port Duties', 'Precious Metal Sales', 'Property Rents', 'River Tolls', 'Salt Sales',
  'Security Contracts', 'Spellcasting Services', 'Stone Quarrying', 'Subsistence Production', 'Timber Trade',
  'Toll Revenue', 'Wool & Textile Trade',
  'Fish & Maritime Produce', 'Fish & Preserved Produce', 'Local Trades', // three the table lacked (row 575)
].map((name) => [name, name === 'Entrepôt Trade' ? 'Transit trade' : (name.charAt(0) + name.slice(1).toLowerCase()).replace(' & ', ' and ')])));

/** THE CRIMINAL LINE'S ONE NAME, whatever criminal house fills it (CRIME 7; the owner's words of 2026-12-21: "should just be
 * named underground economy"). The row keeps the name its house gave it: the reader's hides and the treasury match that one. */
export const CRIMINAL_LINE_NAME = 'Underground economy';
/** The names the making gives the criminal row (`domain/criminalIncome.js :: criminalIncomeLabel`), for a row or a name with no flag. */
const CRIMINAL_ROW_NAMES = new Set(['Criminal Syndicate Revenue', "Thieves' Guild Revenue", 'Smuggling Network Revenue', 'Shadow Economy (untaxed)', 'Black Market Revenue']);
/** Is this the criminal line (its flag, or a name the making gives it)? @param {unknown} rowOrName @returns {boolean} */
export function isCriminalLine(rowOrName) {
  if (typeof rowOrName === 'string') return CRIMINAL_ROW_NAMES.has(rowOrName);
  const row = /** @type {{ source?: unknown, isCriminal?: unknown } | null | undefined} */ (rowOrName);
  return !!row && typeof row === 'object' && (row.isCriminal === true || CRIMINAL_ROW_NAMES.has(String(row.source ?? '')));
}
/** The criminal line's words: a sentence that speaks for one house's trade (a guild's, a smuggling house's; today's making and
 * the older one) takes the making's own words for no one house; any other stands. @param {unknown} desc @returns {unknown} */
export function criminalLineWords(desc) {
  return typeof desc !== 'string' ? desc : desc
    .replace(/^(?:Guild-run fencing, extortion and black-market trade|Smuggling, contraband and protection rackets)(?= bring money in here)/, 'Untaxed trade, fencing and theft')
    .replace(/(?<=unofficial channels: )(?:guild-organi[sz]ed fencing, extortion, and black market trade|smuggling margins, contraband networks, and protection rackets)(?=\.)/, 'untaxed trade, fencing, and criminal margins');
}

/**
 * The label a reader sees for an income row: the row object (`{ source }`) or its raw name.
 * @param {unknown} rowOrName @returns {string} the label, the raw name unchanged, or '' for nothing
 */
export function incomeDisplayName(rowOrName) {
  const raw = typeof rowOrName === 'string' ? rowOrName
    : (rowOrName && typeof rowOrName === 'object' ? /** @type {{ source?: unknown }} */ (rowOrName).source : null);
  if (typeof raw !== 'string' || !raw) return '';
  if (isCriminalLine(rowOrName)) return CRIMINAL_LINE_NAME;
  // round 3 of 2026-12-26 (lands.md class 9): a row that a house brings by itself (`townEdit/townWeight.js`) is called as the house's own page calls it
  const house = /** @type {{ institution?: unknown } | null} */ (typeof rowOrName === 'object' ? rowOrName : null)?.institution;
  if (typeof house === 'string' && house === raw) return institutionHouseLabel(house) || raw;
  if (Object.hasOwn(INCOME_DISPLAY_NAMES, raw)) return INCOME_DISPLAY_NAMES[raw];
  return Object.hasOwn(INCOME_SENTENCE_CASE, raw) ? INCOME_SENTENCE_CASE[raw] : raw;
}

export default incomeDisplayName;
