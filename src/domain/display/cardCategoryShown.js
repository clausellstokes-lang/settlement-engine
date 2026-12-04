/**
 * display/cardCategoryShown.js — A PERSON'S CATEGORY AS A PAGE MAY PRINT IT (AR-4, the fifteenth chair's ruling of
 * 2026-12-04: on a players' page no printed label tells the category of a person whose role the same page withholds).
 *
 * The veil keeps a card's `category` in its floor (`galleryVeil.js :: CARD_KINDS.npc.floor`) and withholds its `role`
 * (and `title`) where its house or its power is not public (`publicSafe.js`'s card rule; `veilWithheld.js ::
 * withholdRolesAndLevers`). The floor is not changed here: the PRINT asks this reader, and a card that carries no role
 * prints no category (no archetype line, no category colour). A card whose role is shown keeps its category, and every
 * card the generator births carries a role, so the owner's page reads exactly as before.
 *
 * Pure, total, zero-draw.
 */

/**
 * The card's category as a page may print it, or null where the card in hand withholds its role.
 * @param {unknown} card @returns {string | null}
 */
export function cardCategoryShownOf(card) {
  const c = card && typeof card === 'object' ? /** @type {{ role?: unknown, category?: unknown }} */ (card) : null;
  if (!c || typeof c.role !== 'string' || c.role.trim() === '') return null;
  return typeof c.category === 'string' && c.category ? c.category : null;
}
