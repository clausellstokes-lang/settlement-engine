/**
 * store/narrationLine.js: THE NARRATION LAID ON ITS SAVED SETTLEMENT, OR TAKEN OFF IT, WITH ITS ENTRY OF THE CHRONICLE (CHRONICLE 2): made, made
 * again, removed. The durable write stays the caller's; one still on its way leaves its line like one that landed.
 */
import { rowOfSave } from './lastChangeReads.js';
import { lineAfter } from './lineAfter.js';
import { noteStood } from './stoodBefore.js';

const holds = (/** @type {any} */ aiData) => !!(aiData?.aiSettlement || aiData?.aiDailyLife);

/** @param {() => any} get @param {unknown} saveId @param {any} aiData the row's narration record as it is to stand @returns {void} */
export function layNarration(get, saveId, aiData) {
  const stood = holds(rowOfSave(get(), saveId)?.aiData);
  noteStood(get, saveId);
  get().updateSavedSettlement(saveId, { aiData });
  if (holds(aiData)) lineAfter(true, get, saveId, { act: stood ? 'again' : 'add', of: 'narration' });
  else if (stood) lineAfter(true, get, saveId, { act: 'remove', of: 'narration' });
}
