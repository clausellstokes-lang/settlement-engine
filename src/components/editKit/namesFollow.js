/**
 * editKit/namesFollow.js: A NEW NAME REACHES THE WORDS THAT STAND BESIDE THE CHANGE THAT GAVE IT (R119; the owner, 17:01 UTC on 2026-12-22: "if we
 * change the name of something, all of its links' names change as well?"). Three changes give a name: a Save of the record (an NPC, a power, the
 * government: store/townEditSession.js), a past event's own words, and the settlement's name in its header. Each has landed when this is asked for.
 *
 * Every part of the row whose words link to the thing is then written by the kit's one door (moveRowHalf) and remembered as a half of that same
 * change, so one "Undo" takes all of it back. What cannot be written keeps the old name, and the change stands. Loaded when a change needs it.
 */
import { moveRowHalf } from './editKitState.js';
import { isCanonSave } from '../../domain/campaign/canon.js';
import { readEdits } from '../../domain/editKit/editEntry.js';
import { withOwnWords } from '../../domain/editKit/ownWords.js';
import { namesMoved, wordsFollowBeside, wordsFollowInRecord } from '../../domain/editKit/wordsFollowNames.js';
import { townNameRewrite } from '../../domain/townRename.js';
import { wordsMovedWith } from '../../store/quarrelMarks.js';
import { partEntriesOf, rememberChange, rowOfSave } from '../../store/lastChange.js';

/** The record's writer is handed in by the caller: the store's file that holds it asks for this one.
 * @typedef {typeof import('../../store/townEditSession.js').writeSavedRecord} WriteRecord */
/** @typedef {() => any} Get @typedef {(fn: (draft: any) => void) => void} Set_ @typedef {ReturnType<typeof readEdits>} Edits */

/**
 * Each part whose words changed, written and remembered.
 * @param {Get} get @param {Set_} set @param {string} saveId @param {Edits} before the list as the change found it @param {Edits} stood as it stands
 * @param {Edits} now as it is to stand, entry for entry @param {ReadonlyMap<string, string>} [cards] each card the change gave another address: the
 *   one it had to the one it has. Its words are laid there and leave the old one; where they cannot be, they stand where they stood
 */
async function layWords(get, set, saveId, before, stood, now, cards = new Map()) {
  const onRow = (/** @type {any} */ partial) => { get().updateSavedSettlement?.(saveId, partial); };
  for (const address of new Set(stood.map((edit) => edit.part))) {
    const to = cards.get(address);
    if (to && !stood.some((edit) => edit.part === to)) {
      const after = partEntriesOf(now, address);
      if (!(await moveRowHalf(saveId, { words: [{ part: to, entries: after }], hides: [] }, { back: true, onRow }))) continue;
      await moveRowHalf(saveId, { words: [{ part: address, entries: [] }], hides: [] }, { back: true, onRow });
      rememberChange(get, set, saveId, { road: 'part', address: to, addressBefore: address, before: partEntriesOf(before, address), after });
      continue;
    }
    // a power's words moved with its name (the server keeps the list's order, so an entry is found again by its place): "Undo" lays them where the
    // older record looks for them
    const earlier = before.length === stood.length ? before[stood.findIndex((edit) => edit.part === address)].part : address;
    const from = before.some((edit) => edit.part === address) || stood.some((edit) => edit.part === earlier) ? address : earlier;
    const [was, after] = [partEntriesOf(stood, address), partEntriesOf(now, address)];
    if (JSON.stringify(was) === JSON.stringify(after)) { if (from === address) continue; }
    else if (!(await moveRowHalf(saveId, { words: [{ part: address, entries: after }], hides: [] }, { back: true, onRow }))) continue;
    rememberChange(get, set, saveId, { road: 'part', address, ...(from === address ? {} : { addressBefore: from }), before: partEntriesOf(before, from), after });
  }
}

/** After a Save of the record. @param {Get} get @param {Set_} set @param {any} row the row as it stood @param {any[]} steps the steps of the Save, each with the record after it */
export async function wordsFollowTheSave(get, set, row, steps) {
  const stood = readEdits(rowOfSave(get(), row.id)?.dossier_edits);
  await layWords(get, set, row.id, readEdits(row.dossier_edits), stood, wordsFollowBeside(stood, [row.settlement, ...steps.map((s) => s.town.settlement)]), wordsMovedWith(row.settlement, steps));
}

/** After one part's own words landed: a past event's may give it another name. @param {Get} get @param {Set_} set @param {string} saveId @param {string} address @param {any[]} before the part's entries as they were @param {WriteRecord} writeRecord */
export async function wordsFollowThePart(get, set, saveId, address, before, writeRecord) {
  const row = rowOfSave(get(), saveId);
  const stood = readEdits(row?.dossier_edits);
  const earlier = readEdits([...stood.filter((edit) => edit.part !== address), ...before.map((entry) => ({ part: address, ...entry }))]);
  const follow = row && namesMoved(withOwnWords(row.settlement, earlier), withOwnWords(row.settlement, stood));
  if (!follow) return;
  // the lines the record itself keeps, an NPC's or a rumour's
  const { settlement, where } = wordsFollowInRecord(row.settlement, row.settlement, follow);
  if (where.length && !isCanonSave(row) && (await writeRecord(get, set, row, settlement)).ok) {
    rememberChange(get, set, saveId, { road: 'record', before: row.settlement, after: settlement, steps: [] });
  }
  await layWords(get, set, saveId, stood, stood, stood.map((edit) => (edit.part === address ? edit : { ...edit, html: follow.inMarkup(edit.html) })));
}

/** After the settlement's own name. @param {Get} get @param {Set_} set @param {string} saveId @param {any} settlement the record under the old name @param {string} oldName @param {string} newName */
export async function wordsFollowTheTown(get, set, saveId, settlement, oldName, newName) {
  const stood = readEdits(rowOfSave(get(), saveId)?.dossier_edits);
  const say = stood.length ? townNameRewrite(settlement, oldName, newName) : null;
  if (say) await layWords(get, set, saveId, stood, stood, stood.map((edit) => ({ ...edit, html: edit.html.split(/(<[^>]*>)/).map((bit, i) => (i % 2 ? bit : say(bit))).join('') })));
}
