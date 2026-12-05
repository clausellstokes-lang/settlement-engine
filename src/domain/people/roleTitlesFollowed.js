/**
 * domain/people/roleTitlesFollowed.js — D-10a (the fifteenth chair's ruling, 2026-12-05), the rule's one core, shared by
 * the public projection (display/publicSafe.js, 214's client twin) and the successor's writer (worldPulse/successorNpc.js,
 * D-10c): A CARD'S TWO TITLE HOMES FOLLOW A ROLE REWRITE.
 */
import { getEditRecord } from '../userEdits.js';

/** @param {unknown} v @returns {v is Record<string, unknown>} */
const isPlainRecord = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

/**
 * D-10a (the fifteenth chair's ruling, 2026-12-05): A CARD'S TWO TITLE HOMES FOLLOW A ROLE REWRITE. Where a card's `role`
 * carries a DM rewrite (its ledger holds the words it replaced) and the card's `title` or its house's title holds those
 * replaced words, both homes read the role's current words. A card whose replaced role is neither title (a dual-hat
 * holder: its titles are its house's own) is untouched, and a title the DM edited is never overwritten. The ledger is
 * read from `ledgerCard`, the owner's own card (the served card carries none). 214's sanitizer twin runs before the
 * carries, matching the card by id as the carries do.
 * @param {unknown} card @param {unknown} [ledgerCard] @returns {unknown}
 */
export function roleTitlesFollowed(card, ledgerCard = card) {
  if (!isPlainRecord(card) || !isPlainRecord(ledgerCard) || typeof card.role !== 'string') return card;
  const was = /** @type {{ originalValue?: unknown } | null} */ (getEditRecord(/** @type {import('../userEdits.js').EditableEntity} */ (ledgerCard), 'role'))?.originalValue;
  const house = isPlainRecord(ledgerCard.institution) ? ledgerCard.institution : null;
  if (typeof was !== 'string' || (ledgerCard.title !== was && house?.title !== was)) return card;
  const edited = (/** @type {string} */ path) => getEditRecord(/** @type {import('../userEdits.js').EditableEntity} */ (ledgerCard), path) !== null;
  const followTitle = typeof card.title === 'string' && !edited('title');
  const followHouse = isPlainRecord(card.institution) && typeof card.institution.title === 'string' && !edited('institution.title');
  if (!followTitle && !followHouse) return card;
  return { ...card, ...(followTitle ? { title: card.role } : {}), ...(followHouse ? { institution: { .../** @type {Record<string, unknown>} */ (card.institution), title: card.role } } : {}) };
}

