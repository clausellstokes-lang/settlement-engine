/**
 * freeNarration.js: IS THIS ACCOUNT'S ONE FREE NARRATION STILL UNUSED? (MEND 2 (D))
 *
 * Asked of the server's own mark, `profiles.free_narrative_claimed_at` (migration 118: null while it is unused), as the
 * Account page asks it. The server alone grants the free narration, by its atomic claim; this answer only keeps the page
 * from refusing what the server would grant, and from printing a price it would not charge. No account, no read or a
 * failed one answers false: the page is then as it is for a used one.
 */
import { isFastModelPreference } from '../config/pricing.js';

/** @param {string|null|undefined} userId @returns {Promise<boolean>} */
export async function readFreeNarrationUnused(userId) {
  if (!userId) return false;
  try {
    const { supabase, isConfigured } = await import('./supabase.js');
    if (!isConfigured) return false;
    const { data, error } = await supabase
      .from('profiles').select('free_narrative_claimed_at').eq('id', userId).maybeSingle();
    return !error && !!data && data.free_narrative_claimed_at === null;
  } catch {
    return false;
  }
}

/** The free narration is given on a standard model alone (generate-narrative: `spendFeature === 'narrative'`). */
export const freeNarrationModel = (/** @type {unknown} */ modelPreference) => !isFastModelPreference(modelPreference);
