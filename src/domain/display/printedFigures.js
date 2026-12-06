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
 *   - a printed row carries no figure but the share that page prints (the AMEND of 2026-12-06): the other figures a row was
 *     born with (`BORN_INCOME_FIGURES`, `BORN_POWER_FIGURES`) stay on the owner's record and leave the players' row.
 * The owner's record never passes here. Pure: the record handed in is not mutated; each family read is a copy.
 * @enforced-by tests/security/printedFiguresOnPlayersPage.test.js
 * @enforced-by tests/security/playersRowsCarryOnlyPrintedShare.test.js
 * @enforced-by tests/security/fractionalRosterPrints.test.js
 */
import { isOldPowerShape, keepOneDominant, powerLabelOf } from '../factions/powerBands.js';

/** The share every printed family sums to. */
const WHOLE = 100;

/** The figures an income row and a power row are born with besides the printed share: kept on the owner's record only. */
const BORN_INCOME_FIGURES = Object.freeze(['weight']);
const BORN_POWER_FIGURES = Object.freeze(['rawPower']);

/**
 * The shares of the printed rows, by the largest remainder over the rows (the stored figures where they already are whole
 * numbers summing to 100: a consequence of the arithmetic). A row whose figure is not a finite number ≥ 0 (a row with no
 * figure among them), or rows that sum to zero, make the family unreadable here, and it is returned unchanged (null).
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
  if (total === 0) return null;
  const shares = weights.map((w) => Math.floor((w * WHOLE) / total));
  const order = weights.map((w, i) => i).sort((a, b) => ((weights[b] * WHOLE) % total) - ((weights[a] * WHOLE) % total) || a - b);
  let left = WHOLE - shares.reduce((a, b) => a + b, 0);
  for (const i of order) { if (left <= 0) break; shares[i] += 1; left -= 1; }
  return shares;
}

/** @param {unknown} v @returns {v is Record<string, unknown>} */
const isRec = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

/**
 * A list's rows with their figure taken over the list and no other figure the row was born with, or null where it cannot be
 * read.
 * @param {unknown} list @param {string} key @param {ReadonlyArray<string>} bornFigures @returns {Array<Record<string, unknown>> | null}
 */
function rowsWithShares(list, key, bornFigures) {
  if (!Array.isArray(list)) return null;
  const shares = sharesOfPrinted(list, key);
  if (!shares) return list.length ? [] : null; // a family the page cannot compute is silent: neither its rows nor its share
  return list.map((row, i) => {
    const out = { .../** @type {Record<string, unknown>} */ (row), [key]: shares[i] };
    for (const born of bornFigures) delete out[born];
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
  const rows = rowsWithShares(list, 'power', BORN_POWER_FIGURES);
  if (!rows) return null;
  for (const row of rows) row.powerLabel = powerLabelOf(/** @type {number} */ (row.power));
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
  const income = isRec(es) ? rowsWithShares(es.incomeSources, 'percentage', BORN_INCOME_FIGURES) : null;
  if (income) out = { ...out, economicState: { .../** @type {Record<string, unknown>} */ (es), incomeSources: income } };
  const ps = record.powerStructure;
  const powers = isRec(ps) ? powersWithShares(ps.factions) : null;
  if (powers) out = { ...out, powerStructure: { .../** @type {Record<string, unknown>} */ (ps), factions: powers } };
  return /** @type {T} */ (out);
}
