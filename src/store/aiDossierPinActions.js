/**
 * aiDossierPinActions.js — the store-facing facade for the two per-save DM
 * annotation that rides in `ai_data`: the dossier notes (the pinned-NPC set's actions left with the pins, 2026-12-21).
 *
 * Moved out of aiSlice.js verbatim by THE DECOMPOSITION WAVE (lane D). The
 * slice keeps the action KEYS (so the operation registry and every consumer
 * census still read them off the slice literal) and delegates the bodies here,
 * exactly as settlementPendingEditActions.js does for the pending-edit lane.
 *
 * None of these touch `set`: the save entry in `savedSettlements` is the
 * single source of truth, written through `updateSavedSettlement` and persisted
 * through the ai_data outbox lane. So they take `get` alone.
 */

import { persistSaveUpdate } from './campaignSliceShared.js';
import { buildAiDataBlob } from './aiPersistenceEnvelope.js';

/** @typedef {() => any} StoreGet */

/**
 * Write the DM notes / AI guidance pair onto a save's ai_data blob.
 *
 * The ONE ai_data writer that rejects: NotesTab shows a retry affordance off
 * this rejection (its catch is load-bearing). The outbox still holds the write
 * and retries it, so the rejection now means "not landed yet", not "lost" — the
 * local draft text and the queued op both survive.
 *
 * @param {StoreGet} get
 * @param {string} saveId
 * @param {{dmNotes?: string, aiGuidance?: string}} [notes]
 * @returns {Promise<{dmNotes: string, aiGuidance: string, updatedAt: string}|null>}
 */
export async function updateDossierNotesAction(get, saveId, notes = {}) {
  if (!saveId) return null;
  const entry = get().savedSettlements.find(s => s.id === saveId);
  if (!entry) return null;
  const dossierNotes = {
    dmNotes: typeof notes.dmNotes === 'string' ? notes.dmNotes : '',
    aiGuidance: typeof notes.aiGuidance === 'string' ? notes.aiGuidance : '',
    updatedAt: new Date().toISOString(),
  };
  const nextAiData = buildAiDataBlob(entry.aiData, { dossierNotes });
  get().updateSavedSettlement(saveId, { aiData: nextAiData });
  if (!(await persistSaveUpdate(saveId, { aiData: nextAiData }))) {
    throw new Error('Dossier notes did not reach the cloud on this attempt; the write is queued for retry.');
  }
  return dossierNotes;
}

// ── Pinned NPCs: REMOVED (the owner's words of 22:31 UTC on 2026-12-21, "Please remove the pins."). Pin, unpin and
// the selector left; a list already stored in a save (`aiData.pinnedNpcs`) is kept as stored and read by nothing here,
// so a person pinned earlier is treated like every other (the padlock's precedent, domain/locksPreservation.js).
