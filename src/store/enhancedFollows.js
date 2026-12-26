/**
 * store/enhancedFollows.js: AN ENHANCEMENT ON THE LIVING SETTLEMENT (the owner's orders of 2026-12-26). Whichever road writes a saved record (Edit mode,
 * "Undo", an event, a new name), the enhanced settlement beside it is laid again from today's record a moment later
 * (domain/enhancement/enhancedRecord.js): a text whose place still says what it was written from stands, any other place says its own plain words.
 *
 * One listener in one place, so that no writer of a record has to know of enhancements. A row whose narration changed with its record is left alone: it
 * was restored, read anew or enhanced, and brings its own. Loaded by the page that shows an enhancement, never with the first page.
 */
import { whenStoreHeld } from './heldStore.js';
import { persistSaveUpdate } from './campaignSliceShared.js';
import { tellBroken } from '../lib/brokenDossier.js';

/** @type {Map<string, any>} by saved settlement: its record before the first change that is not followed yet */
const waiting = new Map();
/** @type {Promise<void>} */
let tail = Promise.resolve();

/** @param {() => any} get @param {(fn: (draft: any) => void) => void} set @param {string} id */
async function follow(get, set, id) {
  const rules = await import('../domain/enhancement/enhancedRecord.js');
  const before = waiting.get(id);
  waiting.delete(id);
  const row = get().savedSettlements?.find((/** @type {any} */ s) => String(s.id) === id);
  if (!before || !row?.settlement || !row.aiData?.enhancement || !row.aiData.aiSettlement) return;
  const enhancement = rules.enhancementFollows(row.aiData.enhancement, before, row.settlement);
  const { publicProse: _stamp, ...held } = row.aiData.aiSettlement;
  const aiSettlement = rules.enhancedRecord(row.settlement, enhancement, held);
  if (enhancement === row.aiData.enhancement && JSON.stringify(aiSettlement) === JSON.stringify(held)) return;
  const aiData = { ...row.aiData, aiSettlement, enhancement };
  get().updateSavedSettlement(row.id, { aiData });
  if (String(get().activeSaveId) === id && get().aiSettlement) set((draft) => { draft.aiSettlement = aiSettlement; });
  await persistSaveUpdate(row.id, { aiData });
}

whenStoreHeld((store) => store.subscribe((state, was) => {
  if (state.savedSettlements === was.savedSettlements) return;
  for (const row of state.savedSettlements || []) {
    if (!row?.aiData?.enhancement) continue;
    const old = was.savedSettlements?.find((/** @type {any} */ s) => s.id === row.id);
    if (!old || old === row || old.settlement === row.settlement || old.aiData !== row.aiData) continue;
    const id = String(row.id);
    if (!waiting.has(id)) waiting.set(id, old.settlement);
    tail = tail.then(() => follow(store.getState, /** @type {any} */ (store.setState), id)).catch((error) => { console.error('[enhancement] not laid again', error); tellBroken('edit.enhanced', error, row.settlement?._seed); });
  }
}));

/** Resolves once every change so far is followed. */
export const enhancedFollowed = () => tail;
