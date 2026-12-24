import { withOwnWords } from '../../domain/editKit/ownWords.js';
import { partAt } from '../../domain/editKit/partFields.js';
import { sameField } from '../../domain/editKit/editEntry.js';
import { INERT_KIT } from './EditKitContext.jsx';

/**
 * editKit/keptKit.js: THE EDIT KIT OF A PAGE THAT IS READ AND NOT CHANGED: the maker's own page with every mark put away. The maker's words are
 * drawn in their places; no eye, no quill and no door of the kit stands. For a settlement as it stood at another time (dossier/PastDossier.jsx).
 *
 * @param {any} record the settlement's record as it stood
 * @param {ReturnType<typeof import('../../domain/editKit/editEntry.js').readEdits>} edits the maker's own words as they stood
 */
export const keptKitOf = (record, edits) => ({
  ...INERT_KIT,
  owner: true,
  marksHidden: true,
  record,
  laid: edits.length ? withOwnWords(record, edits) : null,
  hasPart: (/** @type {string} */ part) => !!partAt(record, part),
  isEdited: (/** @type {string} */ part) => edits.some((e) => e.part === part),
  editOf: (/** @type {string} */ part, /** @type {Array<string | number>} */ field) => edits.find((e) => e.part === part && sameField(e.field, field)) || null,
});
