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
// ENGINE-CURE 21: the largest-remainder rule moved verbatim to a pure leaf (a change of ruling power reads it on the first paint)
import { sharesOfPrinted } from './wholeShares.js';

export { sharesOfPrinted };

/** The figures an income row and a power row are born with besides the printed share: kept on the owner's record only. */
const BORN_INCOME_FIGURES = Object.freeze(['weight']);
const BORN_POWER_FIGURES = Object.freeze(['rawPower']);

/** @param {unknown} v @returns {v is Record<string, unknown>} */
const isRec = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

/**
 * A list's rows with their figure taken over the list and no other figure the row was born with, or null where it cannot be
 * read.
 * @param {unknown} list @param {string} key @param {ReadonlyArray<string>} bornFigures @returns {Array<Record<string, unknown>> | null}
 */
function rowsWithShares(list, key, bornFigures) {
  if (!Array.isArray(list)) return null;
  // a power that stands alone prints 100 at any figure, at 0 too: a campaign can wear the last ruler down to it, and the page still says who rules
  const shares = sharesOfPrinted(list, key) ?? (key === 'power' && list.length === 1 && isRec(list[0]) && list[0].power === 0 ? [100] : null);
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
  // E1 (the chair's ruling of 08:29 UTC on 2026-12-17, point 2): a closed power is sent by its name alone; it prints by its
  // name alone, and every figure is taken over the open powers only. With nothing closed, this is the roster as before.
  /** @type {unknown[]} */
  const all = Array.isArray(list) ? list : [];
  const closed = all.filter(isClosedPower);
  // F2-B, F2-B2 (EDIT MODE 11): while any power's card is closed, the read sends no power's share and no power's standing word,
  // and the powers stand A to Z. The page prints such a read's powers as they were sent.
  if (closed.length && all.every((row) => isClosedPower(row) || (isRec(row) && !('power' in row) && !('rawPower' in row)))) {
    return all.map((row) => ({ .../** @type {Record<string, unknown>} */ (row) }));
  }
  const rows = rowsWithShares(closed.length ? all.filter((row) => !closed.includes(row)) : list, 'power', BORN_POWER_FIGURES);
  if (!rows) return null;
  for (const row of rows) row.powerLabel = powerLabelOf(/** @type {number} */ (row.power));
  keepOneDominant(/** @type {never} */ (rows));
  if (!closed.length || !rows.length) return rows; // a family the page cannot compute stays silent, as before
  let open = 0;
  return all.map((row) => (closed.includes(row) ? { .../** @type {Record<string, unknown>} */ (row) } : rows[open++]));
}

/** The keys a closed power is sent with: its name and its own id, nothing else (E1 card by card). */
const CLOSED_POWER_KEYS = new Set(['id', 'faction', 'name']);
/** @param {unknown} row @returns {boolean} a power the reads sent by its name alone */
function isClosedPower(row) {
  return isRec(row) && !('power' in row) && Object.keys(row).every((k) => CLOSED_POWER_KEYS.has(k))
    && (typeof row.faction === 'string' || typeof row.name === 'string');
}

/**
 * THE PLAYERS' RECORD WITH ITS PRINTED FIGURES: the income shares and the powers' shares (and band words) taken over the
 * rows the record carries, on every players' record alike. The record handed in is not mutated; each family read is a copy.
 * @template T @param {T} record @returns {T}
 */
export function withPrintedFigures(record) {
  if (!isRec(record) || isReadersCopy(record)) return record; // a reader's copy has no shares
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
import { isReadersCopy } from './readersCopyMark.js'; // a reader's copy says what was drawn for it; at the end of the file, so no cited line moves
