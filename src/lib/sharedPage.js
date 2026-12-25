/**
 * sharedPage.js: THE PRESS (EDIT PAGE 1, unit U2; migration 225).
 *
 * "Update shared page" (and the first "Share", after the share itself) calls 225's `update_shared_page`, which copies the
 * maker's row into the shared copy that every reader's way in serves. THE STATUS LINE IS THE SERVER'S ANSWER (the chair's
 * Z-3 point 3; U2f): one door to 225's `shared_page_status`, read as `shared` and `up_to_date` alone. A failed read is
 * nothing known.
 */
import { supabase, isConfigured } from './supabase.js';
import { fetchPublicDossier, fetchPartyLinkDossier } from './gallery.js';
import { lettingCoversGo } from './galleryCovers.js';

/**
 * The press: what the maker's page shows now becomes what readers are sent (less what is hidden).
 * @param {string} settlementId
 * @returns {Promise<string>} the time of the press
 */
export async function updateSharedPage(settlementId) {
  if (!isConfigured) throw new Error('Supabase not configured');
  if (!settlementId) throw new Error('Missing settlement id');
  // the copy readers were served may hold a cover the new one does not: it leaves (MEND 1 (I))
  return lettingCoversGo(settlementId, async () => {
    const { data, error } = await supabase.rpc('update_shared_page', { target_id: settlementId });
    if (error) throw new Error(error.message || 'Could not update the shared page', { cause: error });
    return data;
  });
}

/**
 * The status of the town's shared page, as the server answers it: whether it is shared, and whether a press now would change
 * nothing readers are sent; `pressed` (U5-C): whether the copy readers are served was taken under the new rules, exactly as
 * answered (true, false), else null. Null where the read fails or answers nothing.
 * @param {string} settlementId
 * @returns {Promise<{ shared: boolean, way: string | null, up_to_date: boolean | null, pressed: boolean | null } | null>}
 */
export async function fetchSharedPageStatus(settlementId) {
  if (!isConfigured || !settlementId) return null;
  try {
    const { data, error } = await supabase.rpc('shared_page_status', { target_id: settlementId });
    if (error || !data || typeof data !== 'object') return null;
    return {
      shared: data.shared === true,
      way: typeof data.way === 'string' ? data.way : null,
      up_to_date: typeof data.up_to_date === 'boolean' ? data.up_to_date : null,
      pressed: typeof data.pressed === 'boolean' ? data.pressed : null,
    };
  } catch {
    return null;
  }
}

/**
 * "PREVIEW AS READER" (U2g; the chair's Z-3 point 2): exactly what a reader on the way would be sent if the maker pressed now,
 * read from 225's `preview_shared_page` for the maker alone, and mapped by that way's own read function, handed the answer
 * (`fetchPublicDossier` with no votes and no view, `fetchPartyLinkDossier`). Never a cut made on the page. The read writes nothing. Null where it fails or answers nothing.
 * @param {string} settlementId
 * @param {'gallery' | 'link'} way
 */
export async function fetchSharedPagePreview(settlementId, way) {
  if (!isConfigured || !settlementId || (way !== 'gallery' && way !== 'link')) return null;
  try {
    const { data, error } = await supabase.rpc('preview_shared_page', { target_id: settlementId, way });
    if (error || !data || typeof data !== 'object') return null;
    const row = Array.isArray(data) ? data[0] : data;
    if (!row) return null;
    return way === 'gallery' ? await fetchPublicDossier(null, { answer: row }) : await fetchPartyLinkDossier(null, { answer: row });
  } catch {
    return null;
  }
}
