/**
 * townPages/pairSave.js: A TIE'S NEW PEOPLE OR KIND SAVED, WITH THE MAKER'S WORDS AND THE EYE (R115), AND A CONFLICT'S POWERS OR KIND (R121;
 * for the page of either, usePairChoice.js).
 *
 * THREE THINGS OF ONE PRESS, IN THIS ORDER, so that a failure leaves the settlement as it stood: the maker's own words, at the address the
 * card will have (the row takes words for a part it does not hold yet, where no page prints them); the record; and a card whose eye was closed
 * stays closed, at the new address too. Where the eye cannot be closed the record is laid back, and the words with it. Then what the old
 * address left on the row, the words and the eye, goes as a deleted card's does (partRemoval.js).
 *
 * REMEMBERED AS ONE CHANGE (UNDO 1): "Undo" lays the old card, its words and its closed eye again.
 */
import { saves } from '../../lib/saves.js';
import { saveTownEdit, TOWN_EDIT_KEY, writeSavedRecord } from '../../store/townEditSession.js';
import { asOneChange, LAST_CHANGE_KEY, lastChangeOf, layBackPress, ordered, partEntriesOf, rememberChange, rowOfSave } from '../../store/lastChange.js';
import { rowHalfOf } from '../../domain/townEdit/removalStep.js';
import { cardEyeAddresses, cardEyeState, closeCardEyes, moveRowHalf } from '../editKit/editKitState.js';
import { tellBroken } from '../../lib/brokenDossier.js';

/** @typedef {{ field: Array<string|number>, html: string, font: string, size: string, ink: string, typed?: true }} Entry */

/**
 * @param {() => any} get @param {(fn: (draft: any) => void) => void} set
 * @param {{ from: string, to: string, closed: boolean, entries: Entry[], savePart: (address: string, entries: Entry[]) => Promise<unknown> }} press
 *   `from` and `to`: the card before and after; `closed`: whether its eye stands closed; `savePart`: the kit's one door for words
 * @param {{ setEye?: any, saveEdits?: any, read?: (id: string) => Promise<any> }} [doors] for a case
 * @returns {Promise<{ ok: true, cleared: boolean, left: import('../../domain/townEdit/delta.js').LeftLine[] } | { ok: false, code: string | null }>}
 *   `code` null: signed out, the site's own sign-in stands and nothing was written
 */
export async function savePairChoice(get, set, { from, to, closed, entries, savePart }, { read = saves.read, ...doors } = {}) {
  const edit = get()[TOWN_EDIT_KEY];
  if (!edit?.steps?.length) return { ok: false, code: 'no_step' };
  const { saveId, base } = edit;
  const record = edit.steps[edit.steps.length - 1].town.settlement;
  const remembered = lastChangeOf(get());
  const stood = partEntriesOf(base.dossier_edits, to);
  const words = partEntriesOf(entries.map((entry) => ({ part: to, ...entry })), to);
  const moves = JSON.stringify(ordered(words)) !== JSON.stringify(ordered(stood));
  const half = from === to ? { words: [], hides: [] } : rowHalfOf(base, cardEyeAddresses(from, base.settlement));
  const onRow = (/** @type {any} */ partial) => { get().updateSavedSettlement?.(saveId, partial); };
  const layBack = async () => {
    if (moves) await moveRowHalf(saveId, { words: [{ part: to, entries: stood }], hides: [] }, { ...doors, back: true, onRow });
    set((draft) => { draft[LAST_CHANGE_KEY] = remembered; }); layBackPress();
  };
  return asOneChange(async () => {
    if (moves) {
      try {
        if (await savePart(to, entries) === null) return { ok: false, code: null };
      } catch { return { ok: false, code: 'save_failed' }; }
    }
    const saved = await saveTownEdit(get, set, { hides: half.hides });
    if (!saved.ok) { await layBack(); return saved; }
    if (closed && !cardEyeState({ overrides: rowOfSave(get(), saveId)?.gallery_member_overrides, record, address: to }).closed) {
      try {
        const row = await read(saveId);
        await closeCardEyes(saveId, cardEyeAddresses(to, record), row?.gallery_member_overrides ?? null, { ...doors, takeBack: false, onAnswer: (answer) => onRow({ gallery_member_overrides: answer }) });
      } catch (error) { // a card that cannot be hidden under its new address does not come
        tellBroken('edit.eye', error, record?._seed);
        await writeSavedRecord(get, set, rowOfSave(get(), saveId) || base, base.settlement);
        await layBack();
        return { ok: false, code: 'save_failed' };
      }
    }
    const cleared = await moveRowHalf(saveId, half, { ...doors, onRow });
    for (const { part } of half.words) rememberChange(get, set, saveId, { road: 'part', address: part, before: partEntriesOf(base.dossier_edits, part), after: [] });
    return { ok: true, cleared, left: saved.left };
  });
}
