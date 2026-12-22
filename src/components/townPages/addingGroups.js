/**
 * townPages/addingGroups.js: HOW AN ADDING PAGE'S OPEN LIST IS TOLD (NO FOLDS, unit F; the twenty-fifth chair's order of 01:57 UTC
 * on 2026-12-22: an open page must not become a wall). In a group the entries that fit stand first, then those that do not,
 * each in the page's own order; a sentence that stands under every entry of a list is said once at the list's head.
 * It changes what stands where, never what may be added.
 */

/**
 * @template {{ fit: { fits: boolean } }} T
 * @param {ReadonlyArray<T>} rows @returns {{ fit: T[], unfit: T[] }} each in the order handed
 */
export function fitFirst(rows) {
  return { fit: rows.filter((r) => r.fit.fits), unfit: rows.filter((r) => !r.fit.fits) };
}

/**
 * The sentences that stand under every one of these entries, in the first entry's order; none for a list of one entry, whose
 * sentences are its own.
 * @template T
 * @param {ReadonlyArray<T>} rows @param {(row: T) => string[]} said the sentences under one entry
 * @returns {string[]}
 */
export function saidOfAll(rows, said) {
  if (rows.length < 2) return [];
  return rows.slice(1).reduce((left, row) => {
    if (!left.length) return left;
    const here = new Set(said(row));
    return left.filter((s) => here.has(s));
  }, [...new Set(said(rows[0]))]);
}
