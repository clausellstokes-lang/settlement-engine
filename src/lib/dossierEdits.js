/**
 * lib/dossierEdits.js: THE SAVE OF ONE PART'S WORDS (EDIT KIT 2, unit K5; G-P11, the chair's ruling of 18:46 UTC on
 * 2026-12-18, point 1). The editing page's Save writes through the server's function alone; no other path stores an edit.
 *
 * `save_dossier_part(town id, part, entries)` replaces exactly that part's entries on the row as it stands and returns the
 * row's whole list of edits after the write; `entries` is the part's fields as they stand after the save, each {field, html,
 * font, size, ink}; a field put back is not in it; an empty list puts the whole part back. For the signed-in maker of the town
 * alone. The function's name and its parameters' names are the chair's working names until the server's builder relays its
 * own: they change here and nowhere else.
 */
import { supabase, isConfigured } from './supabase.js';

export const SAVE_PART_FUNCTION = 'save_dossier_part';

/**
 * @param {string} townId @param {string} part @param {Array<{ field: Array<string|number>, html: string, font: string,
 *   size: string, ink: string }>} entries
 * @returns {Promise<unknown[]>} the row's whole list of edits after the write
 */
export async function saveDossierPart(townId, part, entries) {
  if (!isConfigured) throw new Error('Supabase not configured');
  const { data, error } = await supabase.rpc(SAVE_PART_FUNCTION, { p_settlement_id: townId, p_part: part, p_entries: entries });
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}
