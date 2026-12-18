/**
 * sharedPage.js: THE PRESS (EDIT PAGE 1, unit U2; migration 225).
 *
 * "Update shared page" (and the first "Share", after the share itself) calls 225's `update_shared_page`, which copies the
 * maker's row into the shared copy that every reader's way in serves. THE STATUS LINE IS THE SERVER'S ANSWER (the chair's
 * Z-3 point 3): its read is the server builder's to name in the Edit mode lane's STATE; until it stands, the page asks
 * nothing and shows neither sentence.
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
