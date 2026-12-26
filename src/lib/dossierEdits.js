/**
 * lib/dossierEdits.js: THE SAVE OF ONE PART'S WORDS (EDIT KIT 2, unit K5; G-P11, the chair's ruling of 18:46 UTC on
 * 2026-12-18, point 1). The editing page's Save writes through the server's function alone; no other path stores an edit.
 *
 * `save_dossier_part(town id, part, entries)` replaces exactly that part's entries on the row as it stands and returns the
 * row's whole list of edits after the write; `entries` is the part's fields as they stand after the save, each {field, html,
 * font, size, ink} and `typed` where the maker typed its words; a field put back is not in it; an empty list puts the whole part back. For the signed-in maker of the town
 * alone. The function's name and its parameters' names are the chair's working names until the server's builder relays its
 * own: they change here and nowhere else. RELAYED at 19:47 UTC: the two functions stand on the server's lane with the names below.
 *
 * `set_dossier_eye(target_id, address, closed)` moves ONE EYE on the row as it stands (`closed` true or false, never a toggle)
 * and returns the row's hides after the write (G-P11's first half).
 */
import { supabase, isConfigured } from './supabase.js';

export const SAVE_PART_FUNCTION = 'save_dossier_part';
export const SET_EYE_FUNCTION = 'set_dossier_eye';

/**
 * @param {string} townId @param {string} part @param {Array<{ field: Array<string|number>, html: string, font: string,
 *   size: string, ink: string, typed?: true }>} entries  `typed`: the words are the maker's own typing (domain/editKit/typedByMaker.js)
 * @returns {Promise<unknown[]>} the row's whole list of edits after the write
 */
export async function saveDossierPart(townId, part, entries) {
  if (!isConfigured) throw new Error('Supabase not configured');
  const { data, error } = await supabase.rpc(SAVE_PART_FUNCTION, { target_id: townId, part, entries });
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

/**
 * @param {string} townId @param {string} address @param {boolean} closed
 * @returns {Promise<unknown>} the row's hides after the write (its `gallery_member_overrides`)
 */
export async function setDossierEye(townId, address, closed) {
  if (!isConfigured) throw new Error('Supabase not configured');
  const { data, error } = await supabase.rpc(SET_EYE_FUNCTION, { target_id: townId, address, closed: closed === true });
  if (error) throw error;
  return data ?? null;
}

/**
 * THE SWITCH WRITTEN TO THE SERVER'S ROW (EDIT KIT 3, the chair's ruling of 01:41 UTC on 2026-12-19): "Hide all secrets" set on
 * the saved row, and nothing else (no hide: the kit's hides go through `set_dossier_eye` alone), by the path the Sharing form's
 * switch takes (`updateGalleryMetadata` of lib/gallery.js, imported when first asked, so the page's first
 * paint carries none of it). `hideAll` true is Yes.
 * @param {string} saveId @param {boolean} hideAll @returns {Promise<unknown>}
 */
export async function writeSwitchToRow(saveId, hideAll) {
  const { updateGalleryMetadata } = await import('./gallery.js');
  return updateGalleryMetadata(saveId, { shareDm: hideAll !== true });
}
