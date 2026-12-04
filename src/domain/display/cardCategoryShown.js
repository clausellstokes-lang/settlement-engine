/**
 * display/cardCategoryShown.js — A PERSON'S CATEGORY AS A PAGE MAY PRINT IT (AR-4, the fifteenth chair's ruling of
 * 2026-12-04: on a players' page no printed label tells the category of a person whose role the same page withholds).
 *
 * The veil keeps a card's `category` in its floor (`galleryVeil.js :: CARD_KINDS.npc.floor`) and withholds its `role`
 * (and `title`) where its house or its power is not public (`publicSafe.js`'s card rule; `veilWithheld.js ::
 * withholdRolesAndLevers`). The floor is not changed here: the PRINT asks this reader, and a card that carries no role
 * prints no category (no archetype line, no category colour) on a reader's page. A card whose role is shown keeps its
 * category, and the owner's page asks with `reader` false, so it reads exactly as before.
 *
 * Pure, total, zero-draw.
 */

/**
 * The card's category as a page may print it, or null where a READER's card (a players' page, or the owner's preview of
 * it) carries no role: there the page withheld it. On the owner's page a card whose role is merely empty (a DM's person)
 * keeps its category, as before (the chair's word of 2026-12-04).
 * @param {unknown} card @param {boolean} [reader] the page is a reader's @returns {string | null}
 */
export function cardCategoryShownOf(card, reader = false) {
  const c = card && typeof card === 'object' ? /** @type {{ role?: unknown, category?: unknown }} */ (card) : null;
  if (!c) return null;
  if (reader && (typeof c.role !== 'string' || c.role.trim() === '')) return null;
  return typeof c.category === 'string' && c.category ? c.category : null;
}
