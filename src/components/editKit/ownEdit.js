import { useEditKit } from './EditKitContext.jsx';
import { useOwnWords } from './OwnWordsContext.jsx';
import { sameField } from '../../domain/editKit/editEntry.js';
import { partFields } from '../../domain/editKit/partFields.js';

/**
 * editKit/ownEdit.js: WHETHER A FIELD HOLDS THE MAKER'S OWN WORDS, AND WHERE THEY COME FROM, in one place: the kit's one drawer of
 * words reads it (PartMarks.jsx :: FieldWords), and so does a page that must know before it draws (a hook's line, a line the page
 * would otherwise tell again).
 */

/** The visible length of the maker's words (markup taken off), so that words all deleted leave the line out (Y-10 (e)). */
export function visible(html) {
  return String(html || '').replace(/<[^>]*>/g, '').replace(/&nbsp;|&#160;/g, ' ').trim();
}

/** Whether an edit's words were all taken out. @param {{ html: string }} edit */
export const isTakenOut = (edit) => !visible(edit.html);

/**
 * WHERE AN EDIT COMES FROM: on the maker's own page, the kit's edit of that field of that part, where the saved record holds the
 * part; on a shared page, the maker's words it was served there (row 1223; OwnWordsContext.jsx).
 * @param {ReturnType<typeof useEditKit>} kit @param {ReturnType<typeof useOwnWords>} own @param {unknown} part @param {unknown} field
 */
export function editFor(kit, own, part, field) {
  if (typeof part !== 'string' || !Array.isArray(field)) return null;
  if (kit.owner) return kit.hasPart(part) ? kit.editOf(part, field) : null;
  return own.find((e) => e.part === part && sameField(e.field, field)) ?? null;
}

/**
 * Whether a forged text says again a text the maker reworded or took out, and so is left out with it, as on a readers' page: it is
 * in the record and not in the record the maker's words were laid in. A line of a list is never asked.
 * @param {ReturnType<typeof useEditKit>} kit @param {unknown} part @param {unknown} field
 */
export function leftWith(kit, part, field) {
  if (!kit.owner || !kit.laid || typeof part !== 'string' || !Array.isArray(field) || field.length !== 1) return false;
  const held = (/** @type {unknown} */ record) => partFields(record, part).some((f) => sameField(f.field, field));
  return held(kit.record) && !held(kit.laid);
}

/** The maker's words on a field, for a caller that must know of them before it draws: the edit, or null. */
export function useOwnEdit() {
  const kit = useEditKit();
  const own = useOwnWords();
  return (/** @type {string|null} */ part, /** @type {Array<string|number>} */ field) => editFor(kit, own, part, field);
}
