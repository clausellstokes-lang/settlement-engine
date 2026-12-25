import { LAST_CHANGE_KEY, lastChangeOf, writeLine } from '../../store/lastChange.js'; import { usedTool } from '../../lib/usage.js';
import { noteStood } from '../../store/stoodBefore.js';
import { tellBroken } from '../../lib/brokenDossier.js';

/**
 * THE PRESS: "Undo", then "Redo". The line is not pressable while it is written; a press that could not be written leaves the change
 * as it was and says so.
 * @param {() => any} get @param {(fn: (draft: any) => void) => void} set @returns {Promise<void>}
 */
export async function pressLastChange(get, set) {
  const change = lastChangeOf(get());
  if (!change || change.working) return;
  const mine = (/** @type {any} */ draft) => { const held = lastChangeOf(draft); return held?.working ? held : null; };
  set((draft) => { const held = lastChangeOf(draft); if (held) { held.working = true; held.failed = false; } });
  /** @type {'done' | 'failed' | 'moved'} */
  let told = 'failed';
  noteStood(get, change.saveId);
  try {
    const { layOtherSide } = await import('./takeBack.js');
    told = await layOtherSide(get, set, change);
  } catch (error) { tellBroken('edit.undo', error); /* the chunk or a writer failed: nothing has moved */ }
  if (told === 'done') usedTool('last_change', change.undone ? 'redo' : 'undo'); else usedTool('last_change', 'failed');
  set((draft) => {
    const held = mine(draft);
    if (!held) return;
    if (told === 'moved') { draft[LAST_CHANGE_KEY] = null; return; }
    held.working = false;
    held.failed = told === 'failed';
    if (told === 'done') held.undone = !held.undone;
  });
  if (told === 'done') writeLine(get, change.saveId, change.halves, change.undone ? 'redo' : 'undo');
}
