/**
 * domain/display/playersRecordAtRest.js — THE PLAYERS' RECORD AT REST.
 *
 * A file made for players is made from the same record as the players' page at rest.
 *
 * The players' page at rest is the public projection under the resting share veil
 * (`lib/gallery.js :: atRestDossier`: `toPublicSafe`, then `projectShareVeil` over the veil a
 * share carries when its owner has touched no eye, `writeShareVeil({}, [])`). This leaf is that
 * composition, named once, so a file handed to a table is cut from the very record the page
 * prints and inherits whatever the projection and the veil become.
 *
 * THE TIES ARE LAID BY THE CALLER (`people/linesThatFit.js :: withTiesLaid`, or `printRecordOf`), so that a tie is said here as the maker's own page
 * says it: this leaf is read by the workers that print, which may not carry the table of the ties.
 *
 * A share's own deltas are not read: a file goes to a whole table, so it takes the resting veil.
 *
 * @enforced-by tests/security/playerFilesAtRest.test.js
 */
import { toPublicSafe } from './publicSafe.js';
import { projectShareVeil, writeShareVeil } from './galleryVeil.js';

/**
 * The players' record at rest of a saved settlement.
 * @param {unknown} settlement  the saved record
 * @returns {Record<string, unknown>}
 */
export function playersRecordAtRest(settlement) {
  return projectShareVeil(toPublicSafe(settlement || {}), writeShareVeil({}, []));
}
