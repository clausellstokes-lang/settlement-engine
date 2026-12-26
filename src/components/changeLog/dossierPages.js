import { printedGroupingOf } from '../../data/categoryVocabulary.js';

/**
 * changeLog/dossierPages.js: THE DOSSIER'S PAGES, IN ITS ORDER, by the names its tabs print (CHRONICLE 2). Held equal to OutputContainer.jsx's own lists
 * by its case, which that file is too heavy to be asked for here. The maker's notes are no page to be drawn: their two texts are compared as they are.
 */

/** @type {ReadonlyArray<{ id: string, label: string }>} */
export const DRAWN_PAGES = Object.freeze([
  { id: 'overview', label: 'Overview' }, { id: 'crisis', label: 'Crisis' }, { id: 'substrate', label: 'Foundations' }, { id: 'plot_hooks', label: 'Plot hooks' }, { id: 'dm_compass', label: 'Guidance' },
  { id: 'institutions', label: 'Institutions' }, { id: 'services', label: 'Services' }, { id: 'economics', label: 'Economics' }, { id: 'resources', label: 'Resources' }, { id: 'power', label: 'Power' },
  { id: 'defense', label: printedGroupingOf('Defense') }, { id: 'magic', label: 'Magic' }, { id: 'viability', label: 'Outlook' },
  { id: 'npcs', label: 'NPCs' }, { id: 'relationships', label: 'Relationships' }, { id: 'daily_life', label: 'Daily life' }, { id: 'traditions', label: 'Traditions' },
  { id: 'history', label: 'History' }, { id: 'rumors', label: 'Rumours' }, { id: 'war', label: 'War' }, { id: 'faith', label: 'Faith' },
]);
/** What stands over the pages, and the notes beneath them. */
const BESIDE = Object.freeze({ head: 'Settlement', notes: 'GM’s Tab' });
const LABELS = Object.freeze(Object.fromEntries([...DRAWN_PAGES.map((p) => [p.id, p.label]), ...Object.entries(BESIDE)]));
/** A page's name as its tab prints it. @param {string} id @returns {string} */
export const pageLabel = (id) => LABELS[id] || id;
/** The pages in the dossier's order, for what is told page by page. @type {ReadonlyArray<string>} */
export const PAGE_ORDER = Object.freeze(['head', ...DRAWN_PAGES.map((p) => p.id), 'notes']);
