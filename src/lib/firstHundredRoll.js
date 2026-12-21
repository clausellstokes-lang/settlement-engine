/**
 * firstHundredRoll.js: the First Hundred's one read (migration 228, first_hundred_roll; HUNDRED 1, the owner's order of
 * 2026-12-21: "For the first 100 it requires them to sign in." and "And it shows the avatars and names.").
 *
 * The server works out who holds a place and serves the count of places held, whether the caller holds one, and the
 * holders who chose to be shown (their public name, their picture's object name, a mark on the caller's own row). This
 * module turns the shown rows into the one public identity every surface reads (lib/avatarUpload.js :: listedMakerFrom,
 * as the Gallery does for a maker), so the page draws each with the site's avatar primitive.
 *
 * LAZY: imported only by the First Hundred page and the Account page's switch, each a lazy chunk; nothing here enters
 * first paint.
 */
import { supabase } from './supabase.js';
import { listedMakerFrom } from './avatarUpload.js';
import { listedHonorees, FIRST_HUNDRED_CAP } from '../config/firstHundred.js';

/**
 * @typedef {{ name: string, mine: boolean, identity: import('./publicIdentity.js').PublicIdentity }} ShownHolder
 * @typedef {{ taken: number, holder: boolean, shown: ShownHolder[] }} FirstHundredRoll
 */

/**
 * Read the roll. Resolves to null when the read fails or its answer is not the roll's shape (the page then says the roll
 * did not load, and draws neither the roll nor the count).
 * @returns {Promise<FirstHundredRoll | null>}
 */
export async function readFirstHundredRoll() {
  try {
    const { data, error } = await supabase.rpc('first_hundred_roll');
    if (error || !data || typeof data !== 'object' || !Array.isArray(data.shown) || !Number.isFinite(data.taken)) return null;
    const shown = listedHonorees(data.shown)
      .map((row) => ({ name: row.name.trim(), mine: row.mine === true, identity: listedMakerFrom(row.name, row.avatar) }))
      .filter((h) => h.identity);
    return {
      taken: Math.min(FIRST_HUNDRED_CAP, Math.max(0, Math.trunc(data.taken))),
      holder: data.holder === true,
      shown: /** @type {ShownHolder[]} */ (shown),
    };
  } catch {
    return null;
  }
}
