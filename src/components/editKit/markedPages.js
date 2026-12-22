/**
 * editKit/markedPages.js: THE DOSSIER'S PAGES THAT HOLD MARKS (an eye or a quill, PartMarks.jsx and RumourEye.jsx), by the page's own id: there
 * the bookmark's Actions hold the line "Hide marks" (the owner's order of 2026-12-22, about 15:18 UTC); on every other page it would do
 * nothing, so it is not drawn. tests/ui/hideMarks.test.jsx reads the pages' own files against it.
 */
export const MARKED_PAGES = Object.freeze(['defense', 'economics', 'history', 'institutions', 'npcs', 'overview', 'plot_hooks', 'power', 'relationships', 'rumors']);

/** The line's words, by what a press does. */
export const MARKS_LINE = Object.freeze({ hide: 'Hide marks', show: 'Show marks' });
