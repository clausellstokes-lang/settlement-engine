/**
 * dossierEntitlements.js — Client reader for durable single-dossier export
 * rights (migration 108).
 *
 * Background:
 *   PDF export is a ladder. A free Wanderer account does not get unlimited
 *   export; it buys a DURABLE re-download right per SAVED settlement ($2.99).
 *   Those rights live in their own ledger (public.dossier_entitlements) and
 *   survive a Cartographer up/downgrade untouched. The server owns every write
 *   (webhook grant, refund clawback, same-device retro-claim); the client can
 *   do exactly ONE read: "do I hold an active durable right on this saved
 *   settlement?".
 *
 * Client responsibilities (this file):
 *   - Answer the has-right question for a single save id, via the read-only
 *     `has_dossier_entitlement(uuid)` RPC (SECURITY DEFINER, scoped to
 *     auth.uid() — it can never report another user's right).
 *
 * The store (authSlice) caches the boolean per save id so the export surfaces
 * do not re-hit the network on every render; this module is the sole network
 * seam. A signed-out user, an unconfigured environment, or a null save id all
 * resolve to `false` WITHOUT a network call — an unsaved dossier can never hold
 * a durable right (the right references the saves table).
 */

import { supabase, isConfigured } from './supabase.js';

/**
 * Whether the signed-in caller holds an ACTIVE durable export right on the
 * given saved settlement. Resolves to `false` on any of:
 *   - Supabase not configured (local-only mode),
 *   - no save id (an unsaved dossier holds no durable right).
 * It THROWS where the question failed: a failed read is not a "no" (row 1036), or a
 * buyer would be offered what they have bought.
 *
 * @param {string|null|undefined} saveId — the saved settlement's uuid.
 * @returns {Promise<boolean>}
 */
export async function fetchHasDossierEntitlement(saveId) {
  if (!isConfigured) return false;
  if (typeof saveId !== 'string' || saveId.trim() === '') return false;

  const { data, error } = await supabase.rpc('has_dossier_entitlement', { p_save_id: saveId.trim() });
  if (error) throw error;
  return data === true;
}

/**
 * The same reading with its third answer kept: true (bought), false (not), or null when the reading failed, so nothing is
 * known. For the lines that speak of a loss (the Library's frozen line and delete question): a failed reading is not a
 * "no". The purchase's guard above throws there.
 *
 * @param {string|null|undefined} saveId
 * @returns {Promise<boolean|null>}
 */
export async function fetchDossierBought(saveId) {
  try {
    return await fetchHasDossierEntitlement(saveId);
  } catch (e) {
    console.error('[dossierEntitlements] has_dossier_entitlement failed:', e);
    return null;
  }
}

/**
 * The saved settlement whose durable right this very payment wrote, or null while it is not written. The caller's own rows
 * alone (108's owner-read policy). It throws where the read fails: a failed read is not a "no".
 * @param {string|null|undefined} sessionId
 * @returns {Promise<string|null>}
 */
export async function fetchPaidDossierSaveId(sessionId) {
  if (!isConfigured || !sessionId) return null;
  const { data, error } = await supabase.from('dossier_entitlements').select('save_id')
    .eq('stripe_session_id', sessionId).eq('status', 'active').maybeSingle();
  if (error) throw error;
  return data?.save_id ?? null;
}

/**
 * Whether the signed-in caller holds an ACTIVE durable export right on any saved settlement: asked before all of them are
 * deleted, since the right goes with its settlement (NEW WORDS 13, row 997). The table's own policy serves the caller's rows
 * alone. Null when it could not be read: the question then says that the right goes if there is one.
 * @returns {Promise<boolean|null>}
 */
export async function holdsAnyDossierEntitlement() {
  if (!isConfigured) return false;
  try {
    const { data, error } = await supabase.from('dossier_entitlements').select('save_id').eq('status', 'active').limit(1);
    if (error) { console.error('[dossierEntitlements] the rights did not load:', error); return null; }
    return Array.isArray(data) && data.length > 0;
  } catch (e) {
    console.error('[dossierEntitlements] the rights did not load:', e);
    return null;
  }
}
