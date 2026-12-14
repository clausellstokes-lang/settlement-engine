/**
 * domain/display/wholeShares.js: THE LARGEST-REMAINDER RULE, in a pure leaf with no imports (ENGINE-CURE 21; the nineteenth
 * chair's N-110 point 7). Moved verbatim from `display/printedFigures.js`, which imports it back and re-exports it, so a change of
 * ruling power (`domain/rulingPower.js`, on the first paint) takes its shares to a hundred by the players' relabel's own rule
 * without the rest of that module.
 */

/** The share every printed family sums to. */
const WHOLE = 100;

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
