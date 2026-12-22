/**
 * domain/display/governmentCard.js: THE GOVERNMENT AS A CARD THE VEIL ADDRESSES (ONE 4), a leaf with no imports, since the veil's table
 * of kinds is read while its module loads. One card, `card:government:seat`: how the power in the seat rules, which stands beside the
 * powers and never among them. Its name, its title and its way are its floor; the power's own closed card closes it too
 * (`seat/readerFace.js :: seatCut`). The server's twin: 254 :: `_gallery_veil_kinds`, `_gallery_veil_cards`.
 */

/** The government's one home: a record, and no list. */
export const SEAT_HOME = Object.freeze(['powerStructure', 'seat']);

/** The words that describe a government: its description eye takes them all. */
const DESCRIBES = Object.freeze(['desc', 'modifier', 'modifiers']);

export const GOVERNMENT_CARD = Object.freeze({
  lists: Object.freeze([SEAT_HOME]),
  idOf: () => 'seat',
  floor: Object.freeze(['name', 'title', 'way']),
  fields: Object.freeze({ description: DESCRIBES, why: Object.freeze(['why']) }),
});

/** The government a crisis lays over the seat is described with it. @param {Record<string, unknown>} seat the veil's own copy */
export function dropCrisisDescription(seat) {
  const crisis = /** @type {{ government?: Record<string, unknown> } | null} */ (seat.crisis && typeof seat.crisis === 'object' ? seat.crisis : null);
  if (crisis?.government && typeof crisis.government === 'object') for (const key of DESCRIBES) delete crisis.government[key];
}
