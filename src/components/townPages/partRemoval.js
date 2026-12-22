/**
 * townPages/partRemoval.js: A DELETION SAVED, BOTH HALVES IN ONE PLACE (REMOVING 1, (s); for the page that deletes and for the one that takes a
 * press back). A deletion is written in two halves: the record without the card, and the maker's words and the hide of the card, which the
 * saved row keeps beside the record. `saveRemoval` writes the open town edit (townEditSession.js :: saveTownEdit), then takes the second half
 * off through the kit's doors, and hands back BOTH as they stood: `{ record, half }`. To take it back: the record laid again, then
 * `moveRowHalf(saveId, half, { back: true })` (editKitState.js), in that order, since an eye closes only on a card the record holds.
 *
 * REMEMBERED AS ONE CHANGE (UNDO 1): the record with the eyes it takes off, then each card's words; "Undo" lays both and closes the eyes again.
 *
 * THE RECORD FIRST. Where its save fails nothing is taken off; where the second half fails (`cleared: false`) the deletion stands, and what
 * is left on the row names a card no page draws. A person's words and hide stay on the row, as that removal says (removePerson.js, R-9).
 */
import { saveTownEdit, TOWN_EDIT_KEY } from '../../store/townEditSession.js';
import { asOneChange, partEntriesOf, rememberChange } from '../../store/lastChange.js';
import { addressesGone, rowHalfOf } from '../../domain/townEdit/removalStep.js';
import { cardEyeAddresses, moveRowHalf } from '../editKit/editKitState.js';

/**
 * @typedef {{ record: any, half: import('../../domain/townEdit/removalStep.js').RowHalf }} RemovalHeld what stood before, whole
 * @param {() => any} get @param {(fn: (draft: any) => void) => void} set
 * @param {{ saveEdits?: any, setEye?: any }} [doors] for a case
 * @returns {Promise<{ ok: true, saveId: string, held: RemovalHeld, cleared: boolean, left: import('../../domain/townEdit/delta.js').LeftLine[] } | { ok: false, code: string }>}
 */
export async function saveRemoval(get, set, doors = {}) {
  const edit = get()[TOWN_EDIT_KEY];
  if (!edit?.steps?.length) return { ok: false, code: 'no_step' };
  const { saveId, base } = edit;
  const record = base.settlement;
  const gone = addressesGone(edit.steps.flatMap((/** @type {any} */ step) => step.delta));
  // a card's eye is written at every address the card is drawn under, so every one of them is read
  const half = rowHalfOf(base, [...new Set(gone.flatMap((address) => cardEyeAddresses(address, record)))]);
  return asOneChange(async () => {
    const saved = await saveTownEdit(get, set, { hides: half.hides });
    if (!saved.ok) return saved;
    const cleared = await moveRowHalf(saveId, half, { ...doors, onRow: (partial) => { get().updateSavedSettlement?.(saveId, partial); } });
    for (const { part } of half.words) rememberChange(get, set, saveId, { road: 'part', address: part, before: partEntriesOf(base.dossier_edits, part), after: [] });
    return { ok: true, saveId, held: { record, half }, cleared, left: saved.left };
  });
}
