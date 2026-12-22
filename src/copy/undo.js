/** copy/undo.js: THE WORDS OF THE BOOKMARK'S LAST LINE (UNDO 1; the owner's order of 2026-12-22, 08:02 UTC). */
export const UNDO_WORDS = Object.freeze({
  undo: 'Undo',
  redo: 'Redo',
  /** @param {string} page the page's own name */
  undoOn: (page) => `Undo the last change on ${page}`,
  /** @param {string} page the page's own name */
  redoOn: (page) => `Redo the last change on ${page}`,
  notUndone: 'This was not undone. Try again.',
  notRedone: 'This was not brought back. Try again.',
});
