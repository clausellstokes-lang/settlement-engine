/**
 * townPages/olderWords.js: A LINE WRITTEN BESIDE THE RECORD BEFORE IT COULD BE WRITTEN IN PLACE (REMOVING 1, (z)). An NPC's constraint was
 * changed on the kit's editing page, whose words stand on the saved row beside the record and are printed over it. The person's page writes
 * the record itself: it opens with those words where they stand, and once the line is changed they leave the row with the page's one Save,
 * else the card would go on printing them over the new line.
 *
 * THE OLDER WORDS FIRST, then the record: where they cannot be taken off, nothing is saved and every step stands; where the record's own save
 * fails, they are laid back as they were. Both are one change to the bookmark's "Undo" (store/lastChange.js).
 */
import { rowHalfOf } from '../../domain/townEdit/removalStep.js';
import { readEdits, sameField } from '../../domain/editKit/editEntry.js';
import { ownWordsText } from '../../domain/editKit/ownWords.js';
import { saveTownEdit } from '../../store/townEditSession.js';
import { asOneChange, partEntriesOf, rememberChange } from '../../store/lastChange.js';
import { moveRowHalf } from '../editKit/editKitState.js';

/** The one field of a person's part (editKit/kinds/npcs.js). */
const CONSTRAINT = Object.freeze(['activeConstraint']);

/** The maker's older words for a person's constraint, plain and on one line; null where none stand. @param {any} row the saved row @param {string | null} address @returns {string | null} */
export function olderConstraintOf(row, address) {
  const edit = address ? readEdits(row?.dossier_edits).find((e) => e.part === address && sameField(e.field, [...CONSTRAINT])) : null;
  const words = edit ? ownWordsText(edit.html) : null;
  return words === null ? null : words.replace(/\s+/g, ' ').trim();
}

/**
 * The open town edit saved, and with it the older words of one part taken off the row.
 * @param {() => any} get @param {(fn: (draft: any) => void) => void} set @param {string | null} address the part whose line was changed; null for none
 * @param {{ saveEdits?: any }} [doors] for a case
 * @returns {ReturnType<typeof saveTownEdit>}
 */
export async function saveOverOlderWords(get, set, address, doors = {}) {
  const saveId = get().townEdit?.saveId;
  const row = (get().savedSettlements || []).find((/** @type {any} */ r) => r && String(r.id) === String(saveId));
  const half = { words: address ? rowHalfOf(row, [address]).words : [], hides: [] };
  if (!half.words.length) return saveTownEdit(get, set);
  const how = { ...doors, onRow: (/** @type {any} */ partial) => { get().updateSavedSettlement?.(saveId, partial); } };
  return asOneChange(async () => {
    if (!(await moveRowHalf(saveId, half, how))) return { ok: /** @type {const} */ (false), code: 'save_failed' };
    const saved = await saveTownEdit(get, set);
    if (!saved.ok) await moveRowHalf(saveId, half, { ...how, back: true });
    else rememberChange(get, set, saveId, { road: 'part', address: String(address), before: partEntriesOf(row.dossier_edits, String(address)), after: [] });
    return saved;
  });
}
