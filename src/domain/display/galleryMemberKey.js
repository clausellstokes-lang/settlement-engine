/**
 * domain/display/galleryMemberKey.js: THE KEY OF A PERSON IN A SHARE'S OWN ENTRIES, a leaf with no imports: the table of card kinds
 * (`cardKinds.js`) reads it and draws no more of the public copy. `publicSafe.js` hands it on, so whoever reads it there reads this one.
 */

/**
 * The stable per-NPC key the gallery member-override map (migration 092) is keyed
 * by. Prefers the NPC's stored id (created NPCs carry `npc.<slug>_<hash>`); falls
 * back to a name slug. The slug rule (snake_case, non-alnum → underscore,
 * lower-cased) MUST match the server public._gallery_npc_key fallback byte-for-byte
 * so a toggle written client-side targets the same NPC the server strips/reveals.
 * @param {Record<string, unknown>} npc
 * @returns {string}
 */
export function galleryMemberKey(npc) {
  const id = npc && npc.id != null ? String(npc.id) : '';
  if (id) return id;
  const slug = String(npc?.name || '').replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '').toLowerCase();
  return `npc.${slug}`;
}
