/**
 * galleryUnlisted.js — Vision V-20 UNLISTED SHARING + V-13 featured maps client
 * API (migration 168). Extracted from gallery.js (hot-file ceiling): the RPC
 * wrappers for party-link sharing (share / rotate / revoke / list-mine / read),
 * for both settlements AND maps (a shared campaign IS a map_with_campaign row),
 * plus the per-section featured-maps helpers. gallery.js re-exports these.
 *
 * An unlisted row is is_public=false + a crypto-random unlisted_slug, so it is
 * absent from every public browse by construction; the OWNER alone sees their own
 * unlisted rows (list_my_unlisted_*), and anyone with the exact link reads it
 * (get_unlisted_*). Rotation issues a new link; revoke ends it. All RLS pinned by
 * tests/security/galleryUnlisted.pglite.test.js (and the take-down's two ends by
 * tests/security/accountShareEnd.pglite.test.js).
 */
import { supabase, isConfigured } from './supabase.js';
import { coverLeavesWithShare } from './galleryCovers.js';

// ── Featured maps (per-section featured) ─────────────────────────────────────

/** Fetch the featured MAPS. Backed by list_featured_maps(). */
export async function fetchFeaturedMaps() {
  if (!isConfigured) return [];
  const { data, error } = await supabase.rpc('list_featured_maps');
  if (error) { console.error('[gallery] featured maps listing failed:', error); return []; }
  return (data || []).map(row => ({
    id: row.id, slug: row.public_slug, name: row.name, shareKind: row.share_kind,
    publishedAt: row.published_at, viewCount: row.view_count ?? 0, featured: true,
  }));
}

/** Admin-only: feature/unfeature a public map (set_featured_map). */
export async function setFeaturedMap(mapId, featured, sortOrder = null) {
  if (!isConfigured) throw new Error('Supabase not configured');
  const { error } = await supabase.rpc('set_featured_map', { target_id: mapId, featured, sort_order: sortOrder });
  if (error) throw new Error(error.message || 'Featured toggle failed', { cause: error });
}

// ── Settlement unlisted sharing ──────────────────────────────────────────────

/**
 * Share a settlement as UNLISTED: reachable ONLY by the returned crypto-random
 * link, absent from every public browse, revocable by rotation. Returns the slug.
 */
export async function shareSettlementUnlisted(settlementId) {
  if (!isConfigured) throw new Error('Supabase not configured');
  const { data, error } = await supabase.rpc('share_settlement_unlisted', { target_id: settlementId });
  if (error) throw new Error(error.message || 'Could not create the unlisted link', { cause: error });
  return data;
}

/** Rotate an unlisted settlement's slug — the old link dies, a new one is issued. */
export async function rotateSettlementUnlistedSlug(settlementId) {
  if (!isConfigured) throw new Error('Supabase not configured');
  const { data, error } = await supabase.rpc('rotate_settlement_unlisted_slug', { target_id: settlementId });
  if (error) throw new Error(error.message || 'Could not rotate the link', { cause: error });
  return data;
}

/** Stop sharing a settlement unlisted (kills the link). */
/**
 * SHARE MODEL (migration 222): stop sharing a saved settlement either way. Ends Public and the private link (the
 * players' link, or a link parked behind the public page); deletes nothing (G5) and clears no other choice (G8, G9) but the
 * uploaded cover, whose file leaves with the share (MEND 1 (I)). Answers whether the cover was let go.
 * @returns {Promise<boolean>}
 */
export async function stopSharingSettlement(settlementId) {
  if (!isConfigured) throw new Error('Supabase not configured');
  const { error } = await supabase.rpc('stop_sharing_settlement', { target_id: settlementId });
  if (error) throw new Error(error.message || 'Could not stop sharing', { cause: error });
  return coverLeavesWithShare(settlementId);
}

export async function revokeSettlementUnlisted(settlementId) {
  if (!isConfigured) throw new Error('Supabase not configured');
  const { error } = await supabase.rpc('revoke_settlement_unlisted', { target_id: settlementId });
  if (error) throw new Error(error.message || 'Could not stop the unlisted share', { cause: error });
}

/**
 * The owner's own unlisted dossiers — the gallery's PRIVATE/UNLISTED filter (the
 * RLS pair's owner half: only the owner ever sees these). Tiles carry
 * `unlisted: true` so the card shows the badge.
 */
export async function fetchMyUnlistedDossiers() {
  if (!isConfigured) return [];
  // A LIST the gallery page renders (the PRIVATE/UNLISTED filter), so it obeys
  // gallery.js's list-fetch failure contract: a failed read throws rather than
  // reading to the page as "you have no unlisted worlds".
  const { data, error } = await supabase.rpc('list_my_unlisted_dossiers');
  if (error) throw new Error(error.message || 'Could not load your unlisted settlements', { cause: error });
  return (data || []).map(row => ({
    id: row.id, slug: row.unlisted_slug, name: row.name, tier: row.tier,
    publishedAt: row.published_at, unlisted: true,
  }));
}

/**
 * Read an unlisted dossier by its exact slug (get_unlisted_dossier). Since migration
 * 208 the payload also carries `is_owner` (the caller owns the settlement; false for
 * anon) and `gallery_member_overrides` (the veil's inputs), which fetchPublicDossier's
 * unlisted branch reads; its `gallery_share_dm` is always false (the party link never
 * widens, VEIL-FIX R1 of 2026-11-10) and the client does not read it.
 */
export async function fetchUnlistedDossier(slug, { throwOnError = false } = {}) {
  if (!isConfigured || !slug || typeof slug !== 'string') return null;
  const { data, error } = await supabase.rpc('get_unlisted_dossier', { p_slug: slug });
  if (error) {
    // LIVE: a live refresh tells a failed read from a missing link (it keeps the page on a failure).
    if (throwOnError) throw new Error(error.message || 'Could not read the link', { cause: error });
    console.error('[gallery] unlisted dossier fetch failed:', error);
    return null;
  }
  return data || null;
}

/**
 * LIVE (migration 215): the party link's stamp — an opaque value that changes when the link's
 * served read changes, or null (the switch off, no such link). It is never content: the page
 * compares it and re-reads through fetchPartyLinkDossier. A failed read throws (the poll backs off);
 * a server without the read (no function by that name) throws marked `permanent` (the poll stops).
 * @param {string} slug
 * @returns {Promise<string|null>}
 */
export async function fetchUnlistedDossierVersion(slug) {
  if (!isConfigured || !slug || typeof slug !== 'string') return null;
  const { data, error } = await supabase.rpc('get_unlisted_dossier_version', { p_slug: slug });
  if (error) {
    const status = /** @type {{ status?: number }} */ (/** @type {unknown} */ (error)).status;
    const missing = error.code === 'PGRST202' || error.code === '42883' || status === 404;
    throw Object.assign(new Error(error.message || 'Could not read the link\'s stamp'), { permanent: missing });
  }
  return typeof data === 'string' && data ? data : null;
}

// ── Map / campaign unlisted sharing (map_with_campaign = the campaign case) ───

/** Share a map (or map_with_campaign) as unlisted (share_map_unlisted). */
export async function shareMapUnlisted(mapId) {
  if (!isConfigured) throw new Error('Supabase not configured');
  const { data, error } = await supabase.rpc('share_map_unlisted', { target_id: mapId });
  if (error) throw new Error(error.message || 'Could not create the unlisted link', { cause: error });
  return data;
}

/** Rotate an unlisted map's slug. */
export async function rotateMapUnlistedSlug(mapId) {
  if (!isConfigured) throw new Error('Supabase not configured');
  const { data, error } = await supabase.rpc('rotate_map_unlisted_slug', { target_id: mapId });
  if (error) throw new Error(error.message || 'Could not rotate the link', { cause: error });
  return data;
}

/**
 * End a map's (or campaign's) party link outright (revoke_map_unlisted, owner only): the
 * link stops answering and the map is private again; a gallery listing on the same row is
 * not touched (unshareMap ends that). Nothing is returned and no new link is issued.
 */
export async function revokeMapUnlisted(mapId) {
  if (!isConfigured) throw new Error('Supabase not configured');
  const { error } = await supabase.rpc('revoke_map_unlisted', { target_id: mapId });
  if (error) throw new Error(error.message || 'Could not end the link', { cause: error });
}

/**
 * The owner's own unlisted maps/campaigns (the maps PRIVATE/UNLISTED filter). A failed read
 * returns [] unless `throwOnError` is set, when it throws (a page that must tell "none" from
 * "could not read" asks for that).
 */
export async function fetchMyUnlistedMaps({ throwOnError = false } = {}) {
  if (!isConfigured) return [];
  const { data, error } = await supabase.rpc('list_my_unlisted_maps');
  if (error) {
    if (throwOnError) throw new Error(error.message || 'Could not load your unlisted maps', { cause: error });
    console.error('[gallery] my-unlisted maps listing failed:', error);
    return [];
  }
  return (data || []).map(row => ({
    id: row.id, slug: row.unlisted_slug, name: row.name, shareKind: row.share_kind,
    publishedAt: row.published_at, unlisted: true,
  }));
}

/**
 * The person's own maps and campaigns that are LISTED in the gallery: their rows of
 * saved_maps with is_public = true, read through the table (row security confines it to
 * the owner, pinned by tests/security/accountShareEnd.pglite.test.js). Only the id, the
 * name, the share kind and the published date are read: no slug, no address. A failed
 * read throws.
 * @param {string} userId the signed-in person's id
 * @returns {Promise<Array<{ id: string, name: string|null, shareKind: string|null, publishedAt: string|null }>>}
 */
export async function fetchMyListedMaps(userId) {
  if (!isConfigured || !userId) return [];
  const { data, error } = await supabase
    .from('saved_maps')
    .select('id, name, share_kind, published_at')
    .eq('user_id', userId)
    .eq('is_public', true)
    .order('published_at', { ascending: false, nullsFirst: false });
  if (error) throw new Error(error.message || 'Could not load your listed maps', { cause: error });
  return (data || []).map(row => ({
    id: row.id, name: row.name, shareKind: row.share_kind, publishedAt: row.published_at,
  }));
}

/** Read an unlisted map/campaign by its exact slug (get_unlisted_map). */
export async function fetchUnlistedMap(slug) {
  if (!isConfigured || !slug || typeof slug !== 'string') return null;
  const { data, error } = await supabase.rpc('get_unlisted_map', { p_slug: slug });
  if (error) { console.error('[gallery] unlisted map fetch failed:', error); return null; }
  return data || null;
}

/**
 * V-25b — THE CAMPAIGN PLAYER VIEW adapter. Pure, FAIL-CLOSED. Reshapes the flat
 * get_unlisted_map payload into the nested {world:{snapshot,sections}} shape
 * CampaignStatePanel consumes — but ONLY for a genuine campaign share that carries
 * a living world. It returns null for a plain map, a non-map_with_campaign kind, or
 * a campaign whose owner did not opt the world in (world_snapshot null). It reads a
 * fixed set of already-sanitized fields and copies NOTHING else — the snapshot was
 * projected through serializeWorldSnapshotPublic at share time (covert-off,
 * allowlist), so the party face leaks no more than any public read. The result is
 * the party's inhabitant view: never the DM's ledger.
 * @param {any} raw a get_unlisted_map response
 * @returns {{ name: string, slug: string, description: string|null, realmArcSummary: string|null,
 *   imageUrl: string|null, world: { snapshot: any, sections: any } } | null}
 */
export function adaptUnlistedCampaign(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  // Fail-closed: only a campaign share with an opted-in living world renders as a
  // player view. A plain unlisted map (no campaign world) is not this surface.
  if (raw.share_kind !== 'map_with_campaign') return null;
  const snapshot = raw.world_snapshot;
  if (!snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot)) return null;
  const str = (v) => (typeof v === 'string' && v ? v : null);
  return {
    name: str(raw.name) || 'A shared world',
    slug: str(raw.slug) || '',
    description: str(raw.description),
    realmArcSummary: str(raw.realm_arc_summary),
    imageUrl: str(raw.image_url),
    world: { snapshot, sections: Array.isArray(raw.world_sections) ? raw.world_sections : [] },
  };
}

/** Read an unlisted CAMPAIGN as its player face (fetch + fail-closed adapt). Null
 *  for a miss, a plain map, or a campaign whose living world was not shared. */
export async function fetchUnlistedCampaign(slug) {
  return adaptUnlistedCampaign(await fetchUnlistedMap(slug));
}
