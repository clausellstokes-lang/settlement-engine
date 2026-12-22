/**
 * closedPeopleCut.js: A PERSON'S CARD CLOSED BY ITS ADDRESS: TWIN AND CHAIN SERVE ALIKE (225 :: _closed_cards,
 * _closed_cards_cut). A person whose card is closed (the last writing of `card:npc:<key>` hides it, or the person's entry
 * reveals nothing) is held by the name alone, as the hosted side sends that person. Every other person is untouched.
 * @enforced-by tests/security/closedPersonCardTwin.test.js
 */
import { galleryMemberKey } from './publicSafe.js';

/** @param {unknown} v @returns {v is Record<string, any>} */
const isRec = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const CARD = 'card:npc:';

/**
 * @template {Record<string, any>} T
 * @param {T} veiled the veiled players' record (the caller's own clone; its people are replaced in place)
 * @param {unknown} memberOverrides the share's gallery_member_overrides @returns {T}
 */
export function closedPeopleCut(veiled, memberOverrides) {
  if (!isRec(memberOverrides) || !isRec(veiled) || !Array.isArray(veiled.npcs)) return veiled;
  /** @type {Map<string, boolean>} */
  const last = new Map();
  const deltas = isRec(memberOverrides.$veil) && Array.isArray(memberOverrides.$veil.deltas) ? memberOverrides.$veil.deltas : [];
  for (const d of deltas) {
    if (isRec(d) && typeof d.address === 'string' && d.address.startsWith(CARD) && typeof d.hidden === 'boolean') last.set(d.address.slice(CARD.length), d.hidden);
  }
  const closed = new Set([...last].filter(([, h]) => h).map(([k]) => k));
  for (const [key, ov] of Object.entries(memberOverrides)) if (key !== '$veil' && isRec(ov) && ov.revealDm === false) closed.add(key);
  if (!closed.size) return veiled;
  /** @type {Record<string, any>} */ (veiled).npcs = veiled.npcs.map((/** @type {unknown} */ n) => (isRec(n) && closed.has(galleryMemberKey(n)) ? (n.name == null ? {} : { name: n.name }) : n));
  return veiled;
}
