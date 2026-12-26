/**
 * domain/editKit/saysAgain.js: whether a line of the Overview says a tie's words again. A leaf of its own, so the readers' projection may ask it.
 * Its twin on the server is migration 272's `_says_again`. Pure.
 */

/** Letter for letter, or after an opening sentence. @param {unknown} line @param {unknown} tie @returns {boolean} */
export const saysAgain = (line, tie) => typeof line === 'string' && typeof tie === 'string' && !!tie.trim() && line.trim().endsWith(tie.trim());
