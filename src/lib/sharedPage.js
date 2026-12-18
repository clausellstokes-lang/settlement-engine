/**
 * sharedPage.js: THE PRESS (EDIT PAGE 1, unit U2; migration 225).
 *
 * "Update shared page" (and the first "Share", after the share itself) calls 225's `update_shared_page`, which copies the
 * maker's row into the shared copy that every reader's way in serves. THE STATUS LINE IS THE SERVER'S ANSWER (the chair's
 * Z-3 point 3; U2f): one door to 225's `shared_page_status`, read as `shared` and `up_to_date` alone. A failed read is
 * nothing known.
 */
import { supabase, isConfigured } from './supabase.js';

/**
 * The press: what the maker's page shows now becomes what readers are sent (less what is hidden).
 * @param {string} settlementId
 * @returns {Promise<string>} the time of the press
 */
export async function updateSharedPage(settlementId) {
  if (!isConfigured) throw new Error('Supabase not configured');
  if (!settlementId) throw new Error('Missing settlement id');
  const { data, error } = await supabase.rpc('update_shared_page', { target_id: settlementId });
  if (error) throw new Error(error.message || 'Could not update the shared page');
  return data;
}

/**
 * The status of the town's shared page, as the server answers it: whether it is shared, and whether a press now would change
 * nothing readers are sent. Null where the read fails or answers nothing.
 * @param {string} settlementId
 * @returns {Promise<{ shared: boolean, up_to_date: boolean | null } | null>}
 */
export async function fetchSharedPageStatus(settlementId) {
  if (!isConfigured || !settlementId) return null;
  try {
    const { data, error } = await supabase.rpc('shared_page_status', { target_id: settlementId });
    if (error || !data || typeof data !== 'object') return null;
    return {
      shared: data.shared === true,
      up_to_date: typeof data.up_to_date === 'boolean' ? data.up_to_date : null,
    };
  } catch {
    return null;
  }
}
