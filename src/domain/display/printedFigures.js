/**
 * domain/display/printedFigures.js — EVERY SHARE A PLAYERS' PAGE PRINTS IS A SHARE OF THE ROWS THAT PAGE PRINTS, AND THEY SUM
 * TO 100 (FIGURES, the fifteenth chair's ruling ARM P of 2026-12-05).
 *
 * Two families of shares are printed on a players' page: the income rows (`economicState.incomeSources[].percentage`) and the
 * powers (`powerStructure.factions[].power`, with the band word each carries, `powerLabel`). The players' projection ends here
 * (`galleryVeil.js :: projectShareVeil`, both its returns, and `publicSafe.js :: publicVeiledRecordOf`), so every reader of a
 * players' record (the tabs, the stamp composed from the served record, any layout) reads the same figures:
 *   - ONE function on every players' page, always: each share is taken over the printed rows by the largest remainder
 *     (floor(w·100/S), remainder w·100 mod S; a tie goes to the earlier row in the printed order), so they are whole numbers
 *     summing to 100 and one row prints 100. Nothing here asks whether a row was withheld: where the stored figures already
 *     are whole numbers summing to 100 the function returns them, as a consequence, never a branch. Whole figures are taken in
 *     integer arithmetic; a figure a campaign has left non-whole is taken by the same formula (the AMEND of 2026-12-06), so a
 *     roster with a fractional figure still prints;
 *   - a power's standing word is read off the share that page prints, by the births' own ladder (`domain/factions/powerBands.js`),
 *     on every players' record;
 *   - a printed row carries no number, at any depth, but the share that page prints (the AMEND of 2026-12-06, and FIGURES
 *     unit 6 of the same day): BY RULE, not by list, so the figures a row was born with (an income row's weight, a power's
 *     raw figure) and those the world's pulse writes onto it later stay on the owner's record and leave the players' row, and
 *     a number a row gains tomorrow leaves too. No players' page prints a number from a row but its share (measured by
 *     execution, every players' tab: no other number a row carries moves a page).
 * The governing modifier's identifier (a power row's `modifier`) rides a players' row only where a players' page can print its
 * word (FIGURES unit 6b): a crime-family identifier never can, its word being decided by the hall's hold, which no players'
 * record carries (`publicSafe.js`: THE HALL'S HOLD IS DM-ONLY); nor can a veiled power's (`cardVeil.js :: isVeiledPower`: a
 * reader's page prints nothing that classes it). There it reads as a row with no modifier (null).
 * The owner's record never passes here. Pure: the record handed in is not mutated; each family read is a copy.
 * @enforced-by tests/security/printedFiguresOnPlayersPage.test.js
 * @enforced-by tests/security/playersRowsCarryOnlyPrintedShare.test.js
 * @enforced-by tests/security/fractionalRosterPrints.test.js
 */
import { isOldPowerShape, keepOneDominant, powerLabelOf } from '../factions/powerBands.js';
import { modifierFamilyOf } from './governingModifierWords.js';
import { isVeiledPower } from '../people/cardVeil.js';

/** The share every printed family sums to. */
const WHOLE = 100;

/**
 * A copy of a value with every number in it left out, at any depth (an object keeps its other keys, an array its other
 * items); the value handed in is not mutated.
 * @param {unknown} v @returns {unknown}
 */
function withoutNumbers(v) {
  if (Array.isArray(v)) return v.filter((x) => typeof x !== 'number').map(withoutNumbers);
  if (!v || typeof v !== 'object') return v;
  /** @type {Record<string, unknown>} */
  const out = {};
  for (const [k, x] of Object.entries(v)) if (typeof x !== 'number') out[k] = withoutNumbers(x);
  return out;
}

/**
 * The shares of the printed rows, by the largest remainder over the rows (the stored figures where they already are whole
 * numbers summing to 100: a consequence of the arithmetic). A row whose figure is not a finite number ≥ 0 (a row with no
 * figure among them), rows that sum to zero, and figures whose sum or share of the whole is not finite make the family
 * unreadable here, and it is returned unchanged (null).
 * @param {ReadonlyArray<unknown>} rows the printed rows, in printed order @param {string} key the figure's field
 * @returns {number[] | null} the figure of each row, or null where the family cannot be read
 */
export function sharesOfPrinted(rows, key) {
  if (!Array.isArray(rows) || rows.length === 0) return null;
  /** @type {number[]} */
  const weights = [];
  for (const row of rows) {
    const w = row && typeof row === 'object' ? /** @type {Record<string, unknown>} */ (row)[key] : undefined;
    if (typeof w !== 'number' || !Number.isFinite(w) || w < 0) return null;
    weights.push(w);
  }
  const total = weights.reduce((a, b) => a + b, 0);
  // a family whose figures are each finite but whose sum, or a figure's share of the whole, is not reads as unreadable (6d)
  if (total === 0 || !Number.isFinite(total) || weights.some((w) => !Number.isFinite(w * WHOLE))) return null;
  const shares = weights.map((w) => Math.floor((w * WHOLE) / total));
  const order = weights.map((w, i) => i).sort((a, b) => ((weights[b] * WHOLE) % total) - ((weights[a] * WHOLE) % total) || a - b);
  let left = WHOLE - shares.reduce((a, b) => a + b, 0);
  for (const i of order) { if (left <= 0) break; shares[i] += 1; left -= 1; }
  return shares;
}

/** @param {unknown} v @returns {v is Record<string, unknown>} */
const isRec = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

/**
 * A list's rows with their figure taken over the list and no other number, at any depth, or null where it cannot be read.
 * @param {unknown} list @param {string} key @returns {Array<Record<string, unknown>> | null}
 */
function rowsWithShares(list, key) {
  if (!Array.isArray(list)) return null;
  const shares = sharesOfPrinted(list, key);
  if (!shares) return list.length ? [] : null; // a family the page cannot compute is silent: neither its rows nor its share
  return list.map((row, i) => {
    /** @type {Record<string, unknown>} */
    const out = {};
    for (const [k, x] of Object.entries(/** @type {Record<string, unknown>} */ (row))) {
      if (k === key) out[k] = shares[i];
      else if (typeof x !== 'number') out[k] = withoutNumbers(x);
    }
    return out;
  });
}

/**
 * The printed powers, each with its share taken over the printed powers and the standing word that share reads (the births'
 * ladder, then one Dominant): on EVERY players' record, whether or not a power is withheld, so one law speaks on every page.
 * @param {unknown} list @returns {Array<Record<string, unknown>> | null} null where the list cannot be read
 */
function powersWithShares(list) {
  if (isOldPowerShape(list)) return null; // the old save shape passes as stored (an open item)
  const rows = rowsWithShares(list, 'power');
  if (!rows) return null;
  for (const row of rows) row.powerLabel = powerLabelOf(/** @type {number} */ (row.power));
  for (const row of rows) if (row.modifier != null && (modifierFamilyOf(row.modifier) === 'crime' || isVeiledPower(row))) row.modifier = null;
  keepOneDominant(/** @type {never} */ (rows));
  return rows;
}

/**
 * THE PLAYERS' RECORD WITH ITS PRINTED FIGURES: the income shares and the powers' shares (and band words) taken over the
 * rows the record carries, on every players' record alike. The record handed in is not mutated; each family read is a copy.
 * @template T @param {T} record @returns {T}
 */
export function withPrintedFigures(record) {
  if (!isRec(record)) return record;
  /** @type {Record<string, unknown>} */
  let out = record;
  const es = record.economicState;
  const income = isRec(es) ? rowsWithShares(es.incomeSources, 'percentage') : null;
  if (income) out = { ...out, economicState: { .../** @type {Record<string, unknown>} */ (es), incomeSources: income } };
  const ps = record.powerStructure;
  const powers = isRec(ps) ? powersWithShares(ps.factions) : null;
  if (powers) out = { ...out, powerStructure: { .../** @type {Record<string, unknown>} */ (ps), factions: powers } };
  return /** @type {T} */ (out);
}
