/**
 * gallery.js — Client API for the public dossier gallery.
 *
 * Responsibilities:
 *   - publish/unpublish a settlement the caller owns (RPCs).
 *   - List public dossiers for the /gallery page through safe RPCs.
 *   - Fetch a single public dossier by slug through a sanitized RPC.
 *   - Track view counts politely.
 *
 * Privacy:
 *   Public readers must not query the `settlements` table for raw data.
 *   The database exposes only safe gallery RPCs; the client sanitizer is
 *   defense in depth for mocks, older local databases, and future columns.
 */

import { supabase, isConfigured } from './supabase.js'; import { tellBroken } from './brokenDossier.js';
import { readersCopy, withReadersWords } from '../domain/display/gmOnly.js'; import { openOwnWords } from '../domain/editKit/ownWords.js'; import { toPublicSafe, veilPublicPayload, maskChronicleHiddenNames, closedEventNewsIds, withoutClosedEventNews } from '../domain/display/publicSafe.js';
import { projectShareVeil, veilChronicle, withVeilMarksOf, clampVeilDeltas, clampShareMode, readShareMode, readShareVeil, writeShareVeil, VEIL_OVERRIDE_KEY, VEIL_VERSION } from '../domain/display/galleryVeil.js';
import { sanitizeGalleryHtml } from './sanitizeGalleryHtml.js';
import { getDeviceToken } from './deviceToken.js';
import { withSummaries } from './gallerySummaries.js';
import { lettingCoversGo } from './galleryCovers.js';
import { track, EVENTS } from './analytics.js';
import { REACTION_KEYS } from '../data/galleryReactionVocab.js';
import { AGE_BAND_IDS } from '../domain/ageBands.js';
import { galleryWordsWith, markRelated } from './gallerySearchWords.js';
import { resolveSettlementTerrain, terrainOrNull } from '../domain/resolveTerrain.js';
import { clampAliveness } from './galleryAliveness.js';
import { listedMakerFrom } from './avatarUpload.js';
import { fetchGalleryCommentPage } from './galleryCommentReplies.js';
import { sampleAt } from './sampleAddress.js'; import { sampleDossier } from './sampleDossier.js';
import { readerGovernmentOf } from '../domain/seat/readerFace.js'; // the government a reader is told, on every old and new shape of a record

const LIST_PAGE_SIZE = 24;
const DEFAULT_SORT = 'relevant';

export const GALLERY_SORT_OPTIONS = Object.freeze([
  ['relevant', 'Most relevant'],
  // GALLERY-2 phase 2 (migration 148): the publish-time aliveness snapshot —
  // worlds with the most lived simulation first; un-stamped shares fall back
  // to relevance order (server-side nulls-last).
  ['top_voted', 'Most liked'],
  ['most_viewed', 'Most viewed'],
  ['most_commented', 'Most commented'],
  ['newest', 'Newest'],
  ['recently_updated', 'Recently updated'],
  ['population_desc', 'Population: high to low'],
  ['population_asc', 'Population: low to high'],
  ['name_asc', 'Name: A to Z'],
]);

// IN-list facets the public feed accepts. governmentType + stability were
// dropped: the engine writes a free-text faction name / composite label for
// each, so no bounded sidebar vocabulary can ever match them, AND the server
// list RPC (list_gallery_dossiers, migration 063/071) never filtered on them —
// they were dead chips. culture + prosperity are the bounded-vocab facets the
// server actually honors (migration 063).
const FILTER_ARRAY_KEYS = Object.freeze(['tier', 'terrain', 'magicLevel', 'culture', 'prosperity']);

/**
 * Publish a settlement to the gallery. Returns the public slug the
 * caller should use to build a /gallery/{slug} URL.
 */
export async function publishSettlement(settlementId, metadata = null) {
  if (!isConfigured) throw new Error('Supabase not configured');
  if (metadata && Object.keys(metadata).length) {
    await updateGalleryMetadata(settlementId, metadata);
  }
  const { data, error } = await supabase.rpc('publish_settlement', { target_id: settlementId });
  if (error) throw new Error(error.message || 'Publish failed', { cause: error });
  // GALLERY_PUBLISHED — fire-and-forget on success. Only props derivable at
  // this API layer: image presence + narrated-share opt-in (from the metadata
  // the caller passed). tier / canon_phase aren't available here without
  // changing the signature, so they're intentionally omitted.
  try {
    track(EVENTS.GALLERY_PUBLISHED, {
      has_image: !!(metadata && String(metadata.imageUrl || '').trim()),
      share_narrated: metadata?.shareNarrated === true,
    });
  } catch { /* analytics never affects publish */ }
  return data; // slug string
}

/** Remove from the gallery. Slug is preserved server-side for re-share. */
export async function unpublishSettlement(settlementId) {
  if (!isConfigured) throw new Error('Supabase not configured');
  const { error } = await supabase.rpc('unpublish_settlement', { target_id: settlementId });
  if (error) throw new Error(error.message || 'Unpublish failed', { cause: error });
  try { track(EVENTS.GALLERY_UNPUBLISHED, {}); } catch { /* never affects unpublish */ }
}

/**
 * Fetch a clone-ready dossier payload for IMPORT. Server-gated on
 * gallery_importable + is_public + auth (migration 048): returns null when the
 * dossier isn't importable / not found / the caller is anonymous. The payload
 * is the SAME sanitized projection the gallery page shows (never raw data, never
 * the generation seed) — importing exposes nothing the viewer didn't already see.
 */
export async function fetchDossierForImport(slug) {
  if (!isConfigured) throw new Error('Supabase not configured');
  if (!slug || typeof slug !== 'string') return null;
  const { data, error } = await supabase.rpc('import_gallery_dossier', { dossier_slug: slug });
  if (error) throw new Error('The settlement was not imported. Try again.', { cause: error });
  const row = Array.isArray(data) ? data[0] : data;
  if (!row) return null;
  // §9 names the IMPORT PAYLOAD explicitly — the mask applies "in the public VIEW and
  // in the SHARED/IMPORT PAYLOAD identically" — and this builder hoists `row.name`
  // exactly as the dossier read did, so it leaves through the same seam. The storage
  // law is not violated: the AUTHOR's stored text is untouched; what the importer
  // saves is the projection, which is what left privacy.
  return veilPublicPayload({ id: row.id, name: row.name, tier: row.tier, settlement: openOwnWords(stripImportConfidential(row.data)).settlement });
}

/**
 * Client defense-in-depth for the import payload. The import_gallery_dossier RPC
 * is server-gated and already sanitized, but every OTHER gallery read re-clamps
 * client-side because RLS/raw writes mean the row can't be fully trusted — this
 * path is no exception. Strip only the keys that are NEVER legitimately shared
 * (non-lossy for an opted-in DM share's secrets/hooks/prose): the generation
 * seed (the RPC contract promises it is absent) and the DM scratch notes that
 * toPublicSafe drops even in owner-opted full mode (publicSafe.js).
 */
function stripImportConfidential(data) {
  if (!data || typeof data !== 'object') return data;
  const out = { ...data };
  // Contract: "never the generation seed". The engine persists it as `_seed`
  // (top-level AND config._seed) plus the raw authoring `_config` — with any of
  // them, the importer could regenerate the full UNSANITIZED settlement through
  // the deterministic engine. `seed` covers drifted/legacy shapes. `config`
  // itself stays (it drives public display facets); clone it before deleting so
  // the caller's row object is never mutated.
  delete out.seed;
  delete out._seed;
  delete out._config;
  if (out.config && typeof out.config === 'object') {
    out.config = { ...out.config };
    delete out.config._seed;
  }
  delete out.dmNotes;        // truly-confidential DM scratch — dropped even in full mode
  delete out.dossierNotes;
  delete out.narrativeNotes;
  return out;
}

export async function updateGalleryMetadata(settlementId, metadata = {}) {
  if (!isConfigured || !settlementId) throw new Error(isConfigured ? 'Missing settlement id' : 'Supabase not configured');
  const patch = galleryMetadataPatch(metadata);
  const write = async () => {
    const { error } = await supabase.from('settlements').update(patch).eq('id', settlementId);
    if (error) throw new Error(error.message || 'Gallery metadata update failed', { cause: error });
    return patch;
  };
  return metadata.imageUrl === undefined ? write() : lettingCoversGo(settlementId, write);
}

// ── Map gallery (Project 2) ──────────────────────────────────────────────────
// Maps publish from saved_maps (the campaign row). All public reads go through
// SECURITY DEFINER RPCs (migration 045). campaignId IS the saved_maps row id for
// cloud-synced campaigns; a local-only (non-uuid) campaign must sync first.

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Build the publish_map RPC param bag (migration 089) from the MapShareEditor's
 * buildShareOpts keys. First-publish (shareMap) MUST write the SAME sanitized
 * values the edit-after-publish path (galleryMapMetadataPatch → updateMapGalleryMetadata)
 * writes, or a freshly published map diverges from the same map re-saved: before
 * this, shareMap forwarded only kind/description/tags, so the living-world reveal,
 * cover image + alt, importable flag, realm-arc summary and facets all silently
 * dropped on the FIRST publish (finding components-commerce-2). Every text field is
 * sanitized/bounded here to match the edit path; the world snapshot + sections
 * additionally pass the server-side forbidden-key scan (089), the real privacy
 * boundary. Exported so the client↔RPC param-parity contract test can pin these
 * keys against the migration's function signature.
 *
 * @param {{
 *   kind?: string, description?: string, tags?: string[]|string,
 *   importable?: boolean, imageUrl?: string, imageAlt?: string, shareWorld?: boolean,
 *   worldSections?: string[], worldSnapshot?: object|null, realmArcSummary?: string,
 *   facets?: object|null,
 * }} [opts]
 * @returns {Object} the publish_map RPC params (p_* keys; target_id is added by shareMap)
 */
export function publishMapParams({
  kind = 'map', description = '', tags = null,
  importable, imageUrl, imageAlt, shareWorld,
  worldSections, worldSnapshot, realmArcSummary, facets,
} = {}) {
  const cleanDescription = sanitizeGalleryHtml(String(description || '').slice(0, 8000)).trim().slice(0, 4000);
  const rawImageUrl = String(imageUrl || '').trim().slice(0, 1000);
  const cleanAlt = String(imageAlt || '').trim().slice(0, 220);
  const cleanSummary = realmArcSummary === undefined
    ? null
    : (sanitizeRealmArcSummary(String(realmArcSummary || '')) || null);
  const cleanSections = worldSections === undefined
    ? null
    : [...new Set(
        (Array.isArray(worldSections) ? worldSections : [])
          .map(key => String(key || '').trim())
          .filter(key => WORLD_SECTION_KEYS.includes(key)),
      )];
  const snapOk = worldSnapshot && typeof worldSnapshot === 'object' && !Array.isArray(worldSnapshot);
  const facetsOk = facets && typeof facets === 'object' && !Array.isArray(facets);
  return {
    p_kind: kind === 'map_with_campaign' ? 'map_with_campaign' : 'map',
    p_description: cleanDescription || null,
    // Empty clamp result publishes as null (not []) so the row's tag facet reads
    // "unset" rather than "zero tags" (ported master fix).
    p_tags: (() => { const c = clampTags(tags); return c.length ? c : null; })(),
    // undefined ⇒ null so the RPC's coalesce(..., current) preserves a prior value.
    p_importable: importable === undefined ? null : importable === true,
    // Only forward a safe, non-empty cover; empty/unsafe ⇒ null (RPC preserves).
    p_image_url: rawImageUrl && isSafePublicImageUrl(rawImageUrl) ? rawImageUrl : null,
    p_image_alt: cleanAlt || null,
    p_share_world: shareWorld === undefined ? null : shareWorld === true,
    p_world_sections: cleanSections,
    p_world_snapshot: worldSnapshot === undefined ? null : (snapOk ? worldSnapshot : null),
    p_realm_arc_summary: cleanSummary,
    p_facets: facetsOk ? facets : null,
  };
}

/**
 * Publish a campaign's map to the gallery. Accepts the full MapShareEditor
 * buildShareOpts bag and forwards ALL of it to publish_map (see publishMapParams).
 * kind: 'map' (blank canvas) | 'map_with_campaign'.
 */
export async function shareMap(campaignId, opts = {}) {
  if (!isConfigured) throw new Error('Supabase not configured');
  if (!UUID_RE.test(String(campaignId || ''))) throw new Error('Save the campaign before you share its map.');
  const params = publishMapParams(opts);
  const { data, error } = await supabase.rpc('publish_map', { target_id: campaignId, ...params });
  if (error) throw new Error(error.message || 'It was not shared. Try again.', { cause: error });
  try { track(EVENTS.GALLERY_PUBLISHED, { kind: params.p_kind }); } catch { /* analytics never affects publish */ }
  return data; // slug
}

export async function unshareMap(campaignId) {
  if (!isConfigured) throw new Error('Supabase not configured');
  const { error } = await supabase.rpc('unpublish_map', { target_id: campaignId });
  if (error) throw new Error(error.message || 'Sharing was not stopped. Try again.', { cause: error });
  try { track(EVENTS.GALLERY_UNPUBLISHED, { kind: 'map' }); } catch { /* never affects unshare */ }
}

/**
 * Server-side facet normalizer for the map gallery (list_gallery_maps p_filters,
 * migration 090). Forwards the array facets (kind / backdrop / tags) and the
 * boolean toggles (has-settlements, importable). Mirrors normalizeGalleryFilters
 * so an empty facet never narrows the server query. (Ported master fix, W6 —
 * the RPC accepted p_filters all along; the client never forwarded it.)
 */
export function normalizeMapFilters(filters = {}) {
  const out = {};
  for (const key of ['kind', 'backdrop', 'tags']) {
    const arr = Array.isArray(filters[key]) ? filters[key].filter(Boolean).map(String) : [];
    if (arr.length) out[key] = arr;
  }
  if (filters.hasSettlements) out.hasSettlements = true;
  // Owner import opt-in facet (saved_maps.gallery_importable, migration 072) —
  // forwarded only when truthy so an unchecked toggle never narrows the query.
  if (filters.importable) out.importable = true;
  return out;
}

/** Browse public maps (anonymized tiles). */
export async function fetchGalleryMaps({ page = 0, pageSize = 24, sort = 'newest', search = '', filters = {} } = {}) {
  if (!isConfigured) return { items: [] };
  const { data, error } = await supabase.rpc('list_gallery_maps', {
    p_page: page,
    p_page_size: pageSize,
    p_sort_key: sort,
    p_search_query: search || '',
    p_filters: normalizeMapFilters(filters),
  });
  if (error) throw new Error(error.message || 'Could not load shared maps', { cause: error });
  return { items: Array.isArray(data) ? data : [] };
}

/** Fetch one public map payload (blank-canvas backdrop in Phase 1). */
export async function fetchGalleryMap(slug) {
  if (!isConfigured || !slug) return null;
  const { data, error } = await supabase.rpc('get_gallery_map', { p_slug: slug });
  if (error) throw new Error(error.message || 'Could not load that map', { cause: error });
  return data || null;
}

// ── THE LIST-FETCH FAILURE CONTRACT ─────────────────────────────────────────
// "No rows" and "the read failed" are DIFFERENT FACTS, and the gallery page
// renders them differently: a truthy `listError` draws the house error line
// (gallery.loadError), zero rows draws "Be the first to publish one". Every LIST
// fetcher the page runs — fetchPublicGallery, fetchMyGallery,
// fetchFeaturedGallery and fetchMyUnlistedDossiers (galleryUnlisted.js) —
// therefore THROWS when its RPC returns `{ error }`, which is both the write-path
// idiom above and the contract useGalleryPageState's own `.catch` already
// expected. Before this they each swallowed the error and returned an empty
// shape, so an unreachable database was indistinguishable from an empty gallery
// and the house line was unreachable.
//
// THE UNCONFIGURED CASE STAYS EMPTY, deliberately: local mode has no gallery to
// fail at, and the raw 'Supabase not configured' string is a diagnostic that must
// never reach a reader. The early `!isConfigured` returns below are that case.
// ENRICHMENTS still swallow (votes, reactions, more-by-creator, the
// unlisted/campaign detail fallbacks) — a missing decoration must not blank a
// dossier that loaded.

/**
 * Fetch the public gallery listing.
 *
 * @param {Object} [opts]
 * @param {number} [opts.page=0]              - Zero-indexed page number.
 * @param {number} [opts.pageSize]            - Items per page; defaults to LIST_PAGE_SIZE.
 * @param {boolean} [opts.excludeCurated=true] - When true, hides curated dossiers from this listing
 *                                              (they appear in the curated section instead).
 * @param {string} [opts.sort='relevant']      - Gallery sort key.
 * @param {string} [opts.search='']            - Search query.
 * @param {Object} [opts.filters]              - Filter object; arrays + booleans.
 * @param {boolean} [opts.summaries=true]      - False where the caller's rows print no Summary: none is asked for.
 * @returns {Promise<{ items: Array<Object>, hasMore: boolean, total: number | null }>}
 *   Resolves empty ONLY when Supabase is unconfigured; a failed read rejects.
 */
export async function fetchPublicGallery({
  page = 0,
  pageSize = LIST_PAGE_SIZE,
  excludeCurated = true,
  sort = DEFAULT_SORT,
  search = '',
  filters = {}, summaries = true,
} = {}) {
  if (!isConfigured) return { items: [], hasMore: false, total: 0 };

  return fetchPublicGalleryViaRpc({ page, pageSize, excludeCurated, sort, search, filters, summaries });
}

/**
 * Fetch the signed-in user's OWN published dossiers as gallery tiles (§5 "My
 * Settlements"). Owner-scoped server-side via list_my_gallery_dossiers
 * (auth.uid()); no pagination (a user has few). Empty for anon / unconfigured.
 */
export async function fetchMyGallery() {
  if (!isConfigured) return { items: [], hasMore: false, total: 0 };
  const { data, error } = await supabase.rpc('list_my_gallery_dossiers');
  // A LIST the page renders — throws, per the list-fetch failure contract.
  if (error) throw new Error(error.message || 'Could not load your settlements', { cause: error });
  const rows = await withSummaries(data);
  return { items: rows.map(sanitizeTile), hasMore: false, total: rows.length };
}

/**
 * Fetch the curated gallery — hand-picked exemplary dossiers shown
 * above the community listing. Returns dossiers in their explicit
 * curation order (curated_order asc, nulls last → published_at desc).
 *
 * Backed by the `list_curated_dossiers()` RPC (migration 011) so the
 * sort logic lives server-side and stays consistent with any future
 * server-side curation tooling. Returns an empty array if Supabase
 * isn't configured.
 */
export async function fetchCuratedGallery() {
  if (!isConfigured) return [];

  const { data, error } = await supabase.rpc('list_curated_dossiers');
  if (error) {
    console.error('[gallery] curated listing failed:', error);
    return [];
  }

  return (data || []).map(row => ({
    id:          row.id,
    slug:        row.public_slug,
    name:        row.name,
    tier:        row.tier,
    publishedAt: row.published_at,
    viewCount:   row.view_count ?? 0,
    curated:     true,
  }));
}

/**
 * Admin-only: mark a dossier as curated (or unmark it). The server
 * RPC gates this to developer/admin roles and writes an audit row.
 *
 * @param {string} settlementId — The settlement to curate.
 * @param {boolean} curated     — Target state.
 * @param {number} [sortOrder]  - Optional explicit sort index within the curated section.
 */
export async function setCurated(settlementId, curated, sortOrder = null) {
  if (!isConfigured) throw new Error('Supabase not configured');
  const { error } = await supabase.rpc('set_curated', {
    target_id:  settlementId,
    curated,
    sort_order: sortOrder,
  });
  if (error) throw new Error(error.message || 'Curation toggle failed', { cause: error });
}

/**
 * Fetch the FEATURED gallery — the small, top-billed set of hero worlds shown
 * first (Vision V-13, the sibling of the curated set). Backed by the
 * `list_featured_dossiers()` RPC (migration 168); returns dossiers in explicit
 * featured order (featured_order asc, nulls last → published_at desc). Empty
 * array when Supabase isn't configured.
 */
export async function fetchFeaturedGallery() {
  if (!isConfigured) return [];

  const { data, error } = await supabase.rpc('list_featured_dossiers');
  // A LIST the page renders — throws, per the list-fetch failure contract.
  if (error) throw new Error(error.message || 'Could not load the featured settlements', { cause: error });

  return (await withSummaries(data)).map(row => ({
    id:          row.id,
    slug:        row.public_slug,
    name:        row.name,
    tier:        row.tier,
    publishedAt: row.published_at,
    viewCount:   row.view_count ?? 0,
    featured:    true, summary: String(row.gallery_summary || ''),
  }));
}

/**
 * Admin-only: mark a dossier as featured (or unmark it). The server RPC
 * (migration 168) gates this to developer/admin roles and writes an audit row;
 * a normal user's call is rejected (tests/security/galleryFeatured.pglite).
 *
 * @param {string} settlementId — The settlement to feature.
 * @param {boolean} featured    — Target state.
 * @param {number} [sortOrder]  - Optional explicit sort index within the featured section.
 */
export async function setFeatured(settlementId, featured, sortOrder = null) {
  if (!isConfigured) throw new Error('Supabase not configured');
  const { error } = await supabase.rpc('set_featured', {
    target_id:  settlementId,
    featured,
    sort_order: sortOrder,
  });
  if (error) throw new Error(error.message || 'Featured toggle failed', { cause: error });
}

// ── V-20 UNLISTED SHARING + featured maps (migration 168) ────────────────────
// Extracted to ./galleryUnlisted.js (hot-file ceiling) and re-exported so every
// existing consumer keeps importing from gallery.js.
export {
  fetchFeaturedMaps, setFeaturedMap,
  shareSettlementUnlisted, rotateSettlementUnlistedSlug, revokeSettlementUnlisted, stopSharingSettlement,
  fetchMyUnlistedDossiers, fetchUnlistedDossier,
  shareMapUnlisted, rotateMapUnlistedSlug, fetchMyUnlistedMaps, fetchUnlistedMap,
  adaptUnlistedCampaign, fetchUnlistedCampaign,
} from './galleryUnlisted.js';
// fetchUnlistedDossier is also used internally by the fetchPublicDossier fallback.
import { fetchUnlistedDossier } from './galleryUnlisted.js';

/**
 * LIVE (migration 215): whether the town's party link follows the game master's saves on pages
 * players already have open ("Update open pages live"). The owner's own row, read on its own so the
 * library's list read never names a column an older database lacks. A failed read reads as off.
 * @param {string} settlementId
 * @returns {Promise<boolean>}
 */
export async function fetchPartyLiveUpdates(settlementId) {
  if (!isConfigured || !settlementId) return false;
  try {
    const { data, error } = await supabase.from('settlements').select('party_live').eq('id', settlementId).maybeSingle();
    return !error && data?.party_live === true;
  } catch { return false; }
}

/**
 * LIVE (migration 215): turn "Update open pages live" on or off for the owner's town. Throws when the
 * write is refused or reaches no row (an older database without the switch included), so the switch
 * shows the failure and stays as it was.
 * @param {string} settlementId
 * @param {boolean} on
 * @returns {Promise<boolean>} the stored value
 */
export async function setPartyLiveUpdates(settlementId, on) {
  if (!isConfigured) throw new Error('Supabase not configured');
  const { data, error } = await supabase.from('settlements').update({ party_live: on === true }).eq('id', settlementId).select('party_live');
  const row = Array.isArray(data) ? data[0] : data;
  if (error || !row) throw new Error(error?.message || 'Could not change live updates', { cause: error });
  return row.party_live === true;
}

/**
 * Fetch a single public dossier by its slug. Returns the sanitized
 * settlement payload that OutputContainer can render read-only.
 *
 * V-20: falls back to the unlisted-by-slug read when the public lookup misses,
 * so a party link (/gallery?slug=<unlisted_slug>) opens the world in-app. The
 * unlisted read reuses the SAME server sanitizer, so it leaks no more than a
 * public read. `throwOnError`: a read that failed throws, and is never told as a settlement that is not there.
 */
export async function fetchPublicDossier(slug, { answer = null, throwOnError = false } = {}) {
  // "Preview as reader" (EDIT PAGE 1, U2g): the preview's row, mapped here as this page maps its own; no votes, no view
  if (answer) return loadSettlementDoor().then(() => sanitizeDossier(answer));
  // a sample of the site: the server's row, else its own record, and the page never fails (lib/sampleDossier.js)
  const sample = sampleAt(slug); if (sample) return sampleDossier(sample, { served: isConfigured ? () => servedDossier(slug, { throwOnError: true, link: false }) : null, page: (row) => loadSettlementDoor().then(() => sanitizeDossier(row)) });
  return servedDossier(slug, { throwOnError });
}

/** @param {string} slug @param {{ throwOnError?: boolean, link?: boolean }} options `link`: whether a miss is asked for as a private link */
async function servedDossier(slug, { throwOnError = false, link = true }) {
  if (!isConfigured || !slug || typeof slug !== 'string') return null;

  const { data, error } = (await Promise.all([supabase.rpc('get_gallery_dossier', { dossier_slug: slug }), loadSettlementDoor()]))[0];

  if (error) {
    console.error('[gallery] dossier fetch failed:', error);
    if (throwOnError) throw new Error(error.message || 'Could not read the settlement', { cause: error });
    return null;
  }
  const row = Array.isArray(data) ? data[0] : data;
  // V-20: a public lookup miss may be an UNLISTED party link — resolve it by its unlisted slug.
  if (!row) return link ? fetchPartyLinkDossier(slug, { throwOnError }) : null;

  // Fire-and-forget view bump. We don't want a slow counter write to
  // delay rendering; failure here just leaves the number stale.
  bumpPublicView(slug).catch(() => { /* swallow */ });

  if (!row.data) tellBroken('open.no_record', new Error('missing'), null);

  // THE SETTLEMENT OPENS WITH WHAT ITS ROW SAYS; its likes, its reactions and more by the same maker each come when they come, and one that
  // fails or hangs keeps nothing else waiting. `beside`: each resolves to the fields it brings. UNTIL THEY COME `voteState` and `reactionState`
  // are null, and a signed-in reader's Like and phrases rest: a press turns over what stands. A failed read has a state of its own, free to press.
  const quiet = (/** @type {Promise<Record<string, unknown>>} */ fact, /** @type {Record<string, unknown>} */ unread = {}) => fact.catch(() => unread);
  const page = sanitizeDossier(row); const picksUnread = { counts: null, mine: {} }; // no count is known, which is never "none picked"
  const beside = [
    quiet(fetchGalleryVoteState(row.id).then((voteState) => ({ netVotes: voteState.netVotes, voteState })), { voteState: { netVotes: page.netVotes, voted: false } }),
    quiet(fetchGalleryReactionState(row.id).then((said) => ({ reactionState: said ?? picksUnread })), { reactionState: picksUnread }),
    quiet(fetchMoreByCreator(slug).then((tiles) => veilPublicPayload({ moreByCreator: tiles.map(sanitizeTile) }))),
  ];
  return { ...page, voteState: null, reactionState: null, beside };
}

/**
 * THE PARTY LINK'S READ (V-20; SW-B7 row (b)): the one road the players' page takes, on its first
 * open (fetchPublicDossier's miss) and on every live refresh (LIVE, migration 215). The server
 * already sanitized the dossier; sanitizeDossier's party-link road applies the projection and the
 * veil. No votes / reactions / view-bump (public-gallery features an unlisted world is absent from).
 * @param {string} slug the unlisted slug
 * @param {{ throwOnError?: boolean, answer?: any }} [options] `answer`: the preview's payload (U2g), mapped with no read; `throwOnError`: a failed read throws instead of
 *   reading as a missing link (a live refresh keeps the page on a failure)
 */
export async function fetchPartyLinkDossier(slug, { throwOnError = false, answer = null } = {}) {
  // "Preview as reader" (EDIT PAGE 1, U2g): the preview's payload, mapped here as this page maps its own
  const unlisted = answer || await fetchUnlistedDossier(slug, { throwOnError });
  if (!unlisted || !(await loadSettlementDoor())) return null;
  return {
    ...sanitizeDossier({
      id: unlisted.id,
      name: unlisted.name,
      tier: unlisted.tier,
      public_slug: unlisted.slug,
      data: unlisted.dossier,
      author_name: unlisted.author_name,
      // The veil reaches the players (SW-B7 row (d), migration 209): the read returns
      // the per-member overrides (the veil's deltas ride their reserved key), so the
      // veil hides on the link what it hides on the gallery page. THE PARTY LINK
      // NEVER WIDENS (VEIL-FIX R1, 2026-11-10): this branch is ALWAYS the player view
      // — no full mode by "Reveal DM content", no per-member revealDm restore — so
      // the server's gallery_share_dm is not read here at all.
      gallery_member_overrides: unlisted.gallery_member_overrides,
      pressed: unlisted.pressed === true, // G1: the players' read's signal (225, B1)
    }, { partyLink: true }),
    unlisted: true,
    // The players' page names who shared the town (SW-B7 row (b)); the author's
    // public identity leaves through the one veil seam like every public field.
    // The owner's redirect (SW-B7 row (f)): the server says whether the viewer owns
    // the settlement behind the link (migration 209's is_owner; false for anon).
    isOwner: unlisted.is_owner === true,
    authorName: veilPublicPayload({ authorName: typeof unlisted.author_name === 'string' ? unlisted.author_name : '' }).authorName || '',
    // LIVE (migration 215): the game master turned "Update open pages live" on; the page then
    // polls the link's stamp. Absent (an older server) reads as off.
    liveUpdates: unlisted.live === true,
  };
}

async function bumpPublicView(slug) {
  if (!isConfigured) return;
  // The server knows the reader by the account, else by the address the edge names (migration 257), and does not read
  // the token; a database before 257 still counts a signed-out reader by it.
  const { error } = await supabase.rpc('bump_public_view', { slug, viewer_token: getDeviceToken() });
  if (error && import.meta?.env?.DEV) {
    console.warn('[gallery] bump_public_view failed:', error.message);
  }
}

// "FROM THE MAKER"'s FIRST PAGE (migration 224; the chair's ruling of 11:34 UTC on 2026-12-16): the paged read, 20 most liked and viewed;
// the pages after it are galleryFromMaker.js's. The old read (list_gallery_more_by_creator) is no longer called.
export async function fetchMoreByCreator(slug) {
  if (!isConfigured || !slug) return [];
  const { data, error } = await supabase.rpc('list_gallery_from_maker', { source_slug: slug });
  if (error) {
    console.error('[gallery] more-by-creator failed:', error);
    return [];
  }
  // the rows as served: the dossier's door (sanitizeDossier) cuts each tile once (GALLERY VISITOR 1, unit (53): cut twice, a tile
  // lost its address, the second cut reading the first's `slug` as `public_slug`)
  return withSummaries(data);
}

export async function toggleGalleryVote(settlementId) {
  if (!isConfigured) throw new Error('Supabase not configured');
  const { data, error } = await supabase.rpc('toggle_gallery_vote', { target_settlement_id: settlementId });
  if (error) throw new Error(error.message || 'Your like was not saved. Try again.', { cause: error });
  try { track(EVENTS.GALLERY_ENGAGEMENT, { action: 'vote' }); } catch { /* never affects vote */ }
  const row = Array.isArray(data) ? data[0] : data;
  return { netVotes: Math.max(0, Number(row?.net_votes) || 0), voted: !!row?.voted };
}

export async function fetchGalleryVoteState(settlementId) {
  if (!isConfigured || !settlementId) return { netVotes: 0, voted: false };
  const { data, error } = await supabase.rpc('get_gallery_vote_state', { target_settlement_id: settlementId });
  if (error) return { netVotes: 0, voted: false };
  const row = Array.isArray(data) ? data[0] : data;
  return { netVotes: Math.max(0, Number(row?.net_votes) || 0), voted: !!row?.voted };
}

// ── Structured reactions (GALLERY-2 phase 2, migration 146) ──────────────────
// Six fixed fiction-register phrases (src/data/galleryReactionVocab.js), never
// free text. Same seam shape as votes: a toggle RPC + a state read, both
// normalized through sanitizeReactionState (key-allowlisted, count-clamped)
// because every gallery read re-clamps client-side.

/**
 * Normalize RPC reaction rows ([{ reaction_key, reaction_count, mine }]) into
 * { counts: {key: n}, mine: {key: true} }. Unknown keys are dropped (bounded
 * vocabulary — defense in depth over a drifted row); counts clamp to ≥ 0.
 * Also accepts a jsonb counts object ({ key: n }) — the tile-row shape.
 * @param {Array<Object>|Object|null} raw
 * @returns {{ counts: Record<string, number>, mine: Record<string, boolean> }}
 */
export function sanitizeReactionState(raw) {
  /** @type {Record<string, number>} */ const counts = {};
  /** @type {Record<string, boolean>} */ const mine = {};
  if (Array.isArray(raw)) {
    for (const row of raw) {
      const key = row?.reaction_key;
      if (!REACTION_KEYS.includes(key)) continue;
      counts[key] = Math.max(0, Math.floor(Number(row?.reaction_count)) || 0);
      if (row?.mine === true) mine[key] = true;
    }
  } else if (raw && typeof raw === 'object') {
    for (const key of REACTION_KEYS) {
      const n = Math.max(0, Math.floor(Number(raw[key])) || 0);
      if (n > 0) counts[key] = n;
    }
  }
  return { counts, mine };
}

/**
 * Toggle one of the six fixed reactions on a public settlement. Returns the
 * settlement's full post-toggle reaction state. Auth-required server-side
 * (toggle_gallery_reaction raises for anon/banned/over-velocity callers).
 */
export async function toggleGalleryReaction(settlementId, reactionKey) {
  if (!isConfigured) throw new Error('Supabase not configured');
  if (!REACTION_KEYS.includes(reactionKey)) throw new Error('Unknown reaction');
  const { data, error } = await supabase.rpc('toggle_gallery_reaction', {
    target_settlement_id: settlementId,
    reaction: reactionKey,
  });
  if (error) throw new Error(error.message || 'Reaction failed', { cause: error });
  try { track(EVENTS.GALLERY_ENGAGEMENT, { action: 'reaction' }); } catch { /* never affects the toggle */ }
  return sanitizeReactionState(Array.isArray(data) ? data : []);
}

/** Per-key reaction counts + which the caller gave. Anon-safe (mine stays {}). Null where the read failed. */
export async function fetchGalleryReactionState(settlementId) {
  if (!isConfigured || !settlementId) return { counts: {}, mine: {} };
  const { data, error } = await supabase.rpc('get_gallery_reaction_state', { target_settlement_id: settlementId });
  if (error) return null; // not read: never "none picked"
  return sanitizeReactionState(Array.isArray(data) ? data : []);
}

// One page of a settlement's comments in an order, after a cursor (221; galleryCommentReplies.js holds the page's one shape).
export async function fetchGalleryComments(settlementId, { order = 'top', after = null } = {}) {
  if (!isConfigured || !settlementId) return [];
  // A failed read throws, or the page would say nobody has written when many have (the list-fetch failure contract).
  try {
    return (await fetchGalleryCommentPage(settlementId, { order, after })).comments;
  } catch (error) {
    console.error('[gallery] comments failed:', error);
    throw error; // a failed read is never an empty one (NEW WORDS 4, rows 239 and 240)
  }
}

export async function addGalleryComment(settlementId, body) {
  if (!isConfigured) throw new Error('Supabase not configured');
  const { data, error } = await supabase.rpc('add_gallery_comment', {
    target_settlement_id: settlementId,
    comment_body: body,
  });
  if (error) throw new Error(error.message || 'Comment failed', { cause: error });
  try { track(EVENTS.GALLERY_ENGAGEMENT, { action: 'comment' }); } catch { /* never affects comment */ }
  return data;
}

export async function deleteGalleryComment(commentId) {
  if (!isConfigured) throw new Error('Supabase not configured');
  const { error } = await supabase.rpc('delete_gallery_comment', { target_comment_id: commentId });
  if (error) throw new Error(error.message || 'Delete comment failed', { cause: error });
}

export async function reportGalleryDossier(settlementId, reason = 'other', body = '') {
  if (!isConfigured) throw new Error('Supabase not configured');
  if (!settlementId) throw new Error('Missing settlement id');
  const { data, error } = await supabase.rpc('report_gallery_dossier', {
    target_settlement_id: settlementId,
    report_reason: reason,
    report_body: body,
  });
  if (error) throw new Error(error.message || 'Report failed', { cause: error });
  try { track(EVENTS.GALLERY_ENGAGEMENT, { action: 'report' }); } catch { /* never affects report */ }
  return data;
}

export async function fetchGalleryReports({ status = 'open', limit = 50 } = {}) {
  if (!isConfigured) return [];
  const { data, error } = await supabase.rpc('list_gallery_reports', {
    report_status: status,
    limit_count: limit,
  });
  if (error) throw new Error(error.message || 'The reports did not load. Refresh.', { cause: error });
  return (data || []).map(sanitizeReport);
}

export async function resolveGalleryReport(reportId, status = 'resolved', note = '') {
  if (!isConfigured) throw new Error('Supabase not configured');
  if (!reportId) throw new Error('Missing report id');
  const { error } = await supabase.rpc('resolve_gallery_report', {
    target_report_id: reportId,
    next_status: status,
    resolution_note: note,
  });
  if (error) throw new Error(error.message || 'The report was not updated. Try again.', { cause: error });
}

// ── Sanitizers ────────────────────────────────────────────────────────────
// Defense in depth. Server RPCs already return sanitized data, but this
// keeps unit-test fixtures and older local databases from leaking fields
// if a response shape drifts.

// THE PUBLIC-PAYLOAD VEIL SEAM (§9, VH-1) — see publicSafe.js `veilPublicPayload`.
// Every builder below RETURNS through it. `row.name` is the raw DB display name and
// the one the gallery page actually renders (GalleryDetail's
// `{dossier.name || dossier.settlement?.name}` — the toPublicSafe-veiled copy is only
// the FALLBACK), so before this seam the veil was outrun by the field beside it.
// Veiling at the boundary rather than per-field means a new hoisted column is covered
// on arrival. Cheap: veilDeep returns the SAME references when nothing is flagged.
export function sanitizeTile(row) {
  const data = row.data || {};
  return veilPublicPayload({
    id:           row.id,
    slug:         row.public_slug,
    name:         row.name,
    tier:         row.tier,
    publishedAt:  row.published_at,
    updatedAt:    row.updated_at || row.gallery_updated_at || row.published_at,
    viewCount:    row.view_count ?? 0,
    curated:      row.is_curated ?? false,
    summary:      String(row.gallery_summary || ''), // the maker's plain line (withSummaries)
    description:  sanitizeGalleryHtml(row.gallery_description || ''), // read-path scrub (ported master fix)
    imageUrl:     row.gallery_image_url || '',
    imageAlt:     row.gallery_image_alt || '',
    tags:         sanitizeGalleryTags(row.gallery_tags), // read-path clamp (ported master fix)
    population:   Number(row.population ?? data.population) || null,
    // Terrain goes through THE ONE terrain read (domain/resolveTerrain.js).
    // The facet column (row.terrain) stays FIRST because it is the server's own
    // snapshot, but it coalesces config.terrainOverride verbatim (migrations
    // 063/071/147), so a legacy row can store the 'auto' UI sentinel; terrainOrNull
    // is the guard resolveTerrain.js documents for exactly this column.
    // R-4 lane P-6, DECLARED DISPLAY SHIFT (two effects, measured, each vetoable by
    // restoring the old chain on this line):
    //   1. a legacy blob whose stale config.terrain contradicted its rolled
    //      config.terrainType now reads as the engine value, not the stale one;
    //   2. when the server facet column is null/blank (mocks, older local DBs, the
    //      defense-in-depth path this sanitizer exists for) the fallback previously
    //      read the NEVER-WRITTEN config.terrain and so showed nothing for every
    //      wizard-generated settlement; it now shows the real terrain.
    terrain:      terrainOrNull(row.terrain) || resolveSettlementTerrain(data) || '',
    governmentType: row.government_type || readerGovernmentOf(data),
    magicLevel:   row.magic_level || data?.config?.magicLevel || data?.magicLevel || '',
    stability:    row.stability || data?.viability?.stability || data?.systemState?.stability || data?.stability || '',
    primaryResource: row.primary_resource || data?.config?.nearbyResources?.[0] || data?.nearbyResources?.[0] || '',
    threatLevel:  row.threat_level || data?.threatProfile?.level || data?.defense?.threatLevel || data?.threatLevel || '',
    // Facet snapshot columns (migration 063) — surfaced on the tile so the
    // listing can filter/render culture, prosperity, patron deity and the live
    // at-war flag without touching the payload (ported master fix, W6).
    culture:      row.culture || data?.config?.culture || '',
    prosperity:   row.prosperity || data?.economicState?.prosperity || '',
    primaryDeity: row.primary_deity || data?.config?.primaryDeitySnapshot?.name || '',
    atWar:        row.at_war === true,
    netVotes:     Math.max(0, Number(row.net_votes) || 0),
    commentCount: Math.max(0, Number(row.comment_count) || 0),
    // GALLERY-2 phase 2 (migration 148 tile columns; absent rows read empty/null).
    // reactions: per-key counts as a jsonb object — key-allowlisted + clamped.
    reactions:    sanitizeReactionState(row.reactions || null).counts,
    // aliveness: the publish-time snapshot (0–100 int; null = shared before the
    // score existed — the owner re-shares to stamp it).
    aliveness:    sanitizeAliveness(row.aliveness),
  });
}

// Read-path aliveness clamp = THE shared null-safe clamp (galleryAliveness.js;
// a bare Number(null) would smear "unknown" into 0).
const sanitizeAliveness = clampAliveness;

// Public-safe sanitization is consolidated in domain/display/publicSafe.js
// (toPublicSafe) — a single, named, tested projection of the display spine
// (doc §1k), mirroring the server's _gallery_sanitize_public_json.

// ── Public chronicle allowlist ──────────────────────────────────────────────
// CHRONICLE 1 (the owner's word of 2026-12-23, "Chronicles does not show in shared"): the Gallery's read and the private link serve an EMPTY list;
// what stands here is the shared map's member road's alone (atRestDossier), behind its closed door.
// The get_gallery_dossier RPC shipped the event chronicle as a SEPARATE,
// server-projected column (migration 032) — per-entry allowlist of the keys
// below. It must NOT route through toPublicSafe: its /chronicle/i denylist
// would strip it (correctly — chronicle keys INSIDE the settlement data stay
// private). Instead we re-apply the same allowlist here, defense in depth, so
// a drifted or malicious row can never smuggle extra keys (raw EventLogEntries
// carry before/after state snapshots, faction reactions with adventure seeds,
// and rollback blobs that must never ship). Mirrors _gallery_chronicle_entry.
const CHRONICLE_ENTRY_KEYS = Object.freeze(['id', 'appliedAt', 'timestamp', 'narrativeSummary', 'cause', 'partyCaused']);
const CHRONICLE_EVENT_KEYS = Object.freeze(['id', 'type', 'cause', 'partyCaused']);
const CHRONICLE_LIMIT = 50;

// Only scalar values survive — an object smuggled into an allowlisted key
// (e.g. narrativeSummary) is dropped, not serialized.
function chronicleScalar(value) {
  const t = typeof value;
  return (t === 'string' || t === 'number' || t === 'boolean') ? value : undefined;
}

function sanitizeChronicleEntry(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const out = {};
  for (const key of CHRONICLE_ENTRY_KEYS) {
    const value = chronicleScalar(raw[key]);
    if (value !== undefined) out[key] = value;
  }
  if (raw.event && typeof raw.event === 'object' && !Array.isArray(raw.event)) {
    const event = {};
    for (const key of CHRONICLE_EVENT_KEYS) {
      const value = chronicleScalar(raw.event[key]);
      if (value !== undefined) event[key] = value;
    }
    if (Object.keys(event).length) out.event = event;
  }
  return Object.keys(out).length ? out : null;
}

function sanitizeChronicle(entries) {
  if (!Array.isArray(entries)) return [];
  return entries.map(sanitizeChronicleEntry).filter(Boolean).slice(-CHRONICLE_LIMIT);
}

/**
 * 6h (LL-14 as amended): a road whose server answers NO veil mark (a shared campaign map's
 * members from get_gallery_map). Unmarked there is not a share exported before the veil, so the
 * page projects the DEFAULT veil at rest (the marked-empty veil, what a gallery share prints when
 * its DM has touched no eye) through this same door. A gallery row with no mark never comes here:
 * the gallery read gives it the same default veil (UNMARKED, SERVER-VEIL 18, E-69 point 2 (d)). (THE CLOSE, 2026-12-02: on the working line the party link
 * does NOT come here: its server read, migration 208, returns the share's veil, and
 * sanitizeDossier's `partyLink` road (VEIL-FIX R1, R4) applies it, failing closed to this same
 * default veil when the share is unmarked.)
 * @param {Object} row  a sanitizeDossier row; its own overrides, if any, are not read
 */
export function atRestDossier(row) {
  return sanitizeDossier({ ...row, gallery_member_overrides: writeShareVeil({}, []) }, { memberChronicle: true });
}

/**
 * @param {any} row
 * @param {{ partyLink?: boolean, memberChronicle?: boolean }} [options] `memberChronicle`: a shared map's member, the one road that
 *   is still handed a chronicle; `partyLink`: the players' link (VEIL-FIX R1) —
 *   always the player view: everything that HIDES applies (the projection, the veil's
 *   deltas), nothing that REVEALS (no full mode, no per-member revealDm restore).
 */
function sanitizeDossier(row, { partyLink = false, memberChronicle = false } = {}) {
  const dmFull = !partyLink && row.gallery_share_dm === true;
  const overrides = (row.gallery_member_overrides && typeof row.gallery_member_overrides === 'object' && !Array.isArray(row.gallery_member_overrides))
    ? row.gallery_member_overrides : null;
  // X-24 SNAPSHOT OR LIVE (galleryVeil.js): a snapshot share renders the public copy frozen at
  // export (or at the DM's last refresh); a live share, and every share exported before X-24,
  // renders the saved row, which each save and each advance already rewrites. The frozen copy
  // runs through the same projection and the same veil as the row (defence in depth: the copy
  // is owner-written). ⚠ CLIENT MIRROR: until the owner's migration serves the copy from its
  // own column, get_gallery_dossier still returns the saved row beside it.
  // R4 (VEIL-FIX, 2026-11-10): THE VEIL FAILS CLOSED ON THE PARTY LINK. Only the gallery export
  // writes the veil marker, so a town shared by link alone carried none; with no marker the link
  // takes the DEFAULT veil, built by the export's own writer (writeShareVeil with no deltas, which
  // marks the share so the one default set applies). UNMARKED (SERVER-VEIL 18; the chair's E-69 point 2 (d)): A SHARE THAT
  // CARRIES NO VEIL MARK IS SHOWN, ON EVERY ROAD, AS A SHARE MARKED WITH THE DEFAULT SET, the gallery read's included.
  const veilOverrides = !readShareVeil(row.gallery_member_overrides).marked
    ? writeShareVeil(row.gallery_member_overrides, [])
    : row.gallery_member_overrides;
  const share = readShareMode(overrides);
  const source = share.mode === 'snapshot' && share.snapshot ? share.snapshot : row.data;
  const snapshotAt = share.mode === 'snapshot' && share.snapshot ? share.at : null;
  // THE GALLERY VEIL (X-21; galleryVeil.js) runs AFTER the public projection and only
  // removes: a share marked with a veil (its deltas ride the reserved key inside
  // gallery_member_overrides) is projected through the one default set plus those
  // deltas, so a hidden fact is ABSENT from what renders, the Table View included. A
  // share exported before the veil is unmarked and is projected as a share marked with the
  // default set, on every road (UNMARKED, above).
  // ⚠ CLIENT MIRROR: the server twin (_gallery_apply_veil in get_gallery_dossier) is a
  // migration and the owner's hand; until it lands the stored payload still carries the
  // veiled facts, and this projection is what keeps them off the page.
  // G1 (EDIT PAGE 5): the read's own signal that its copy was pressed under the new rules (225, B1); anything but true is a copy
  // from before, drawn as it stands. On such a copy the twins follow the server's rule (B2); the players' link reveals nothing either way.
  const pressed = row.pressed === true; const kept = !dmFull && (pressed || memberChronicle); // whether what only the GM sees is kept back
  // row 1223: the served record opened last: the record in plain words, and the maker's words beside it by part and field, which
  // leave through the same seam below as every other word
  const shown = projectShareVeil(toPublicSafe(kept ? withReadersWords(source) : source, {
    full: dmFull,
    memberOverrides: partyLink ? null : overrides,
    pressed,
  }), veilOverrides, { pressed, full: dmFull }); const projected = kept ? withVeilMarksOf(shown, readersCopy(shown)) : shown;
  const { settlement: opened, ownWords } = openOwnWords(projected); const settlement = withVeilMarksOf(projected, foldNow(opened, { audience: 'reader' })); // a copy made after the veil keeps its marks
  return veilPublicPayload({
    id:           row.id,
    slug:         row.public_slug,
    name:         row.name,
    tier:         row.tier,
    // Owner opt-in: when gallery_share_dm is set, publish the full DM view
    // unstripped (the server RPC already returns it raw in that case; this keeps
    // the client defense-in-depth from re-stripping what the owner chose to show).
    // Per-member overrides (092/093) reveal/hide individual NPCs regardless of the
    // settlement-level flag; the client projection mirrors the server splice. The veil: above.
    settlement, ownWords,
    fromBefore: !pressed && !memberChronicle, // shared before the rules changed: the page shows what it showed then (new/readerRules.js); below, the mode and when its frozen copy was taken
    galleryMode:  partyLink ? 'live' : (share.mode || 'live'), // the link always serves the saved row
    snapshotAt,
    // No chronicle on a shared page, whatever the answer holds (CHRONICLE 1; the server's twin: 233). A shared map's member alone keeps
    // the event chronicle (separate allowlisted column, migration 032) —
    // deliberately NOT routed through toPublicSafe; see sanitizeChronicle. LL-15 (6n): a
    // line naming a house the page hid whole leaves, and a frozen page prints no line
    // applied after its copy (galleryVeil.js :: veilChronicle). 216's twin masks a held record's hidden names (not under Reveal DM). C1: a closed event card's news line by its id.
    chronicle:    !memberChronicle ? [] : withoutClosedEventNews(veilChronicle(settlement, /** @type {any} */ (dmFull ? sanitizeChronicle(row.chronicle) : maskChronicleHiddenNames(sanitizeChronicle(row.chronicle), source)), snapshotAt), closedEventNewsIds(source, veilOverrides)),
    // Owner opted to reveal DM-private content — the public viewer must render in
    // DM mode (not player view), or the DM tabs/secrets stay hidden despite the
    // data being present. See PublicDossierView.
    shareDm:      dmFull,
    // Owner opt-in: gates the "Import" affordance on the detail page (the
    // import_gallery_dossier RPC is the server-authoritative gate; this only
    // decides whether to SHOW the button). get_gallery_dossier returns this flag
    // (migration 047/071).
    importable:   row.gallery_importable === true,
    publishedAt:  row.published_at,
    updatedAt:    row.updated_at || row.gallery_updated_at || row.published_at,
    viewCount:    row.view_count ?? 0,
    description:  sanitizeGalleryHtml(row.gallery_description || ''), // read-path scrub (ported master fix)
    imageUrl:     row.gallery_image_url || '',
    imageAlt:     row.gallery_image_alt || '',
    tags:         sanitizeGalleryTags(row.gallery_tags), // read-path clamp (ported master fix)
    netVotes:     Math.max(0, Number(row.net_votes) || 0),
    commentCount: Math.max(0, Number(row.comment_count) || 0),
    // §S4 realm-arc digest — written at publish (gallery_realm_arc_summary) but
    // previously never READ back; sanitized+bounded on read (ported master fix).
    realmArcSummary: sanitizeRealmArcSummary(row.gallery_realm_arc_summary),
    // GALLERY-2 phase 2: the publish-time aliveness snapshot (148 dossier column;
    // null for rows shared before the score existed).
    aliveness:    sanitizeAliveness(row.aliveness),
    moreByCreator: Array.isArray(row.moreByCreator) ? row.moreByCreator.map(sanitizeTile) : [],
    // THE MAKER (GALLERY VISITOR 1, unit (53); migration 220): a LISTED settlement's maker, by `publicIdentityOf` alone, from the
    // one name the listed read serves (its `maker_name`, the public name of a maker who opted in; absent or null otherwise). The
    // party link and every other road carry no maker. Nothing else of the row is read for it.
    maker: partyLink ? null : listedMakerFrom(row.maker_name, row.maker_avatar),
  });
}

// NOT veiled, deliberately: the ADMIN report queue. A moderator reviewing a report
// must read the reported name and body VERBATIM — masking them would blind the very
// backstop lane the civility guard's own header names as its second layer. This
// projection is admin-gated (fetchGalleryReports → an admin-only RPC) and never
// reaches a public surface. Exemption, recorded, not an oversight.
function sanitizeReport(row) {
  return {
    id: row.report_id,
    settlementId: row.settlement_id,
    slug: row.public_slug,
    name: row.settlement_name,
    tier: row.tier,
    imageUrl: row.gallery_image_url || '',
    isPublic: row.is_public !== false,
    reason: row.report_reason || 'other',
    body: String(row.report_body || ''),
    status: row.status || 'open',
    createdAt: row.report_created_at,
    updatedAt: row.report_updated_at,
    resolvedAt: row.resolved_at,
    resolutionNote: row.resolution_note || '',
    reporterLabel: row.reporter_label || 'Gallery reader',
    reportCount: Math.max(0, Number(row.report_count) || 0),
  };
}

async function fetchPublicGalleryViaRpc({ page, pageSize, excludeCurated, sort, search, filters, summaries }) {
  const typed = String(search || '').trim(); // a space still being typed is no part of a word
  const { more, later } = await galleryWordsWith(typed);
  const { data, error } = await supabase.rpc('list_gallery_dossiers', {
    page_number: page,
    page_size: pageSize,
    sort_key: sort,
    search_query: typed,
    filters: { ...normalizeGalleryFilters(filters), ...more },
    exclude_curated: excludeCurated,
  });
  // There is nothing to fall back TO: the direct-table read was removed as a
  // privacy boundary (pinned by tests/lib/gallery.test.js and the privacy
  // contract test), so a failed listing IS a failed listing. Throw, per the
  // list-fetch failure contract above.
  if (error) throw new Error(error.message || 'Could not load the gallery', { cause: error });
  const rows = summaries ? await withSummaries(data) : data || [];
  const total = Number(rows[0]?.total_count) || rows.length;
  const items = rows.map(sanitizeTile);
  if (more.related) await markRelated(items, typed, more.words);
  return {
    items,
    hasMore: total > (page + 1) * pageSize,
    total, ...(later ? { later } : {}), // `later`: the words that belong to the typed ones came too late for this answer
  };
}

function normalizeGalleryFilters(filters = {}) {
  const out = {};
  for (const key of FILTER_ARRAY_KEYS) {
    const arr = Array.isArray(filters[key]) ? filters[key].filter(Boolean).map(String) : [];
    if (arr.length) out[key] = arr;
  }
  if (filters.hasImage) out.hasImage = true;
  if (filters.hasComments) out.hasComments = true;
  if (filters.curatedOnly) out.curatedOnly = true;
  // Patron-deity presence facet (gallery_facet_deity, migration 063).
  if (filters.hasDeity && !galleryFilterWithheld('hasDeity')) out.hasDeity = true;
  // At-war facet (gallery_facet_at_war, migration 063). The server honored it
  // all along; forwarded since GALLERY-2 phase 2 (the /gallery/at-war hub).
  if (filters.atWar) out.atWar = true;
  // Owner import opt-in facet (gallery_importable, migration 047; surfaced as a
  // list facet by migration 071). Narrows to dossiers their owner allowed to clone.
  if (filters.importable && !galleryFilterWithheld('importable')) out.importable = true;
  return out;
}

function galleryMetadataPatch(metadata = {}) {
  // MERGE-PATCH semantics (ported master fix, master-merge W6): every field is
  // written ONLY when the caller provided it (!== undefined), like the
  // shareNarrated/shareDm/facet fields below have always been. The old shape
  // wrote description/image/alt/tags unconditionally, so a partial bag (e.g. a
  // caller updating just { importable: true }) silently wiped the published
  // metadata. An explicitly provided empty value still clears its column —
  // omission is what preserves.
  const patch = {
    gallery_updated_at: new Date().toISOString(),
  };
  // Descriptions are sanitized rich-text HTML (§4c). Sanitize ON WRITE (the
  // same idiom as galleryMapMetadataPatch below): there is no server/DB-side
  // scrub of gallery_description, so sanitizing the stored value is what makes
  // it XSS-safe regardless of which consumer renders it. Cap the raw input
  // before sanitizing, then bound the sanitized result to the column budget.
  if (metadata.description !== undefined) {
    // SHARE MODEL (222): the Description holds 4,000 VISIBLE characters (markup not counted), counted by the editor
    // and refused past it by the server; the raw bound (64,000) leaves room for its markup, so a description the
    // editor allows is never cut.
    const description = sanitizeGalleryHtml(String(metadata.description || '').slice(0, 64000)).trim();
    patch.gallery_description = description || null;
  }
  // SHARE MODEL (222): the Summary, plain text, at most 160 characters (the server refuses a longer one).
  if (metadata.summary !== undefined) {
    const summary = Array.from(String(metadata.summary || '').trim()).slice(0, 160).join('');
    patch.gallery_summary = summary || null;
  }
  if (metadata.imageUrl !== undefined) {
    const imageUrl = String(metadata.imageUrl || '').trim().slice(0, 1000);
    patch.gallery_image_url = isSafePublicImageUrl(imageUrl) ? imageUrl : null;
  }
  if (metadata.imageAlt !== undefined) {
    const imageAlt = String(metadata.imageAlt || '').trim().slice(0, 220);
    patch.gallery_image_alt = imageAlt || null;
  }
  if (metadata.tags !== undefined) {
    // The shared clamp (see clampTags below): per-tag length bound + count cap,
    // the same write-path clamp the map twin (galleryMapMetadataPatch) uses.
    patch.gallery_tags = clampTags(metadata.tags);
  }
  // Owners can opt to publish the AI-narrated dossier instead of the raw
  // simulation; the public RPC honors this flag (see migration 025).
  if (metadata.shareNarrated !== undefined) {
    patch.gallery_share_narrated = metadata.shareNarrated === true;
  }
  // Owner opt-in: publish the entire DM view (secrets, plot hooks, NPC goals +
  // relationships, DM notes + compass) unstripped. Off by default; the public
  // gallery RPC honors this flag (see migration 026).
  if (metadata.shareDm !== undefined) {
    patch.gallery_share_dm = metadata.shareDm === true;
  }
  // Per-member visibility overrides (migration 092/093): a keyed map of
  // { revealDm?, allowImport? } that reveals/hides individual member NPCs
  // independent of the settlement-level shareDm flag. Clamped on write (below).
  if (metadata.memberOverrides !== undefined) {
    patch.gallery_member_overrides = clampMemberOverrides(metadata.memberOverrides);
  }
  // Owner opt-in: let other users import (clone) this public dossier into their
  // own library. Off by default; the import RPC honors this flag (migration 047).
  if (metadata.importable !== undefined) {
    patch.gallery_importable = metadata.importable === true;
  }
  // §S4 — the public-safe realm-arc digest (war/pantheon epic). A DERIVED scalar,
  // not the raw chronicle. Sanitized to plain bounded text so the gallery row can
  // never carry markup or an unbounded blob (migration 070).
  if (metadata.realmArcSummary !== undefined) {
    const summary = sanitizeRealmArcSummary(String(metadata.realmArcSummary || ''));
    patch.gallery_realm_arc_summary = summary || null;
  }
  // Facet snapshots (migration 063). Captured at publish/re-share time from the
  // REAL settlement attributes — culture/prosperity/deity from the persisted
  // data, atWar from the owning campaign's LIVE war ledger (which the gallery row
  // cannot recompute on its own). ShareToGallery derives these; clamp + null
  // empties here so a facet column never holds an empty string.
  if (metadata.facetCulture !== undefined) {
    patch.gallery_facet_culture = String(metadata.facetCulture || '').trim().slice(0, 64) || null;
  }
  if (metadata.facetProsperity !== undefined) {
    patch.gallery_facet_prosperity = String(metadata.facetProsperity || '').trim().slice(0, 64) || null;
  }
  if (metadata.facetDeity !== undefined) {
    patch.gallery_facet_deity = String(metadata.facetDeity || '').trim().slice(0, 120) || null;
  }
  if (metadata.facetAtWar !== undefined) {
    patch.gallery_facet_at_war = metadata.facetAtWar === true;
  }
  // GALLERY-2 phase 2 (migration 147). The aliveness snapshot: 0–100 int from
  // the owning campaign's live worldState (src/lib/galleryAliveness.js) —
  // exactly at_war's Path-A posture (client-derived, owner-RLS write). null
  // (no owning campaign) clears the column so a save that LEFT its campaign
  // never keeps a stale liveness claim.
  if (metadata.facetAliveness !== undefined) {
    patch.gallery_facet_aliveness = clampAliveness(metadata.facetAliveness);
  }
  // The sharer-editable gallery title (migration 147): sanitized like the blurb
  // (same DOMPurify pass), then reduced to plain bounded text — a title is a
  // NAME, not rich text. Empty clears the column (the tile helper's coalesce
  // falls back to settlements.name).
  if (metadata.title !== undefined) {
    patch.gallery_title = sanitizeGalleryTitle(metadata.title) || null;
  }
  return patch;
}

const GALLERY_TITLE_LIMIT = 120;

/**
 * Title clamp shared by write + read: the blurb's sanitizer first (moderation
 * parity), then strip any residual markup to inert text, collapse whitespace,
 * bound to GALLERY_TITLE_LIMIT.
 * @param {unknown} value
 * @returns {string}
 */
function sanitizeGalleryTitle(value) {
  if (typeof value !== 'string') return '';
  return sanitizeGalleryHtml(value.slice(0, 1000))
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, GALLERY_TITLE_LIMIT);
}

/**
 * Final shape gate for the gallery_member_overrides column: keep only string keys
 * mapping to an object with boolean revealDm / allowImport, capped at 1000 members
 * so a hand-crafted payload can't bloat the row, plus the gallery veil's reserved
 * key (clamped by galleryVeil.js). Anything malformed collapses to {}.
 * @param {any} raw
 * @returns {Record<string, {revealDm?: boolean, allowImport?: boolean}>}
 */
function clampMemberOverrides(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  /** @type {Record<string, any>} */
  const out = {};
  // THE GALLERY VEIL's delta list rides the reserved key (galleryVeil.js): clamped to
  // grammar-valid, bounded deltas. The server reader only ever reads `overrides -> <npc
  // key>`, so the reserved key is inert there.
  // The share's mode record (X-24: snapshot or live, the publish time, the bounded frozen
  // copy) rides the same key, clamped by galleryVeil.js :: clampShareMode.
  const veil = raw[VEIL_OVERRIDE_KEY];
  if (veil && typeof veil === 'object' && !Array.isArray(veil)) {
    out[VEIL_OVERRIDE_KEY] = { v: VEIL_VERSION, deltas: clampVeilDeltas(veil.deltas), ...clampShareMode(veil) };
  }
  let n = 0;
  for (const [key, val] of Object.entries(raw)) {
    if (key === VEIL_OVERRIDE_KEY) continue;
    if (n >= 1000) break;
    if (typeof key !== 'string' || !key || key.length > 200) continue;
    if (!val || typeof val !== 'object') continue;
    /** @type {Record<string, boolean>} */
    const entry = {};
    if (typeof val.revealDm === 'boolean') entry.revealDm = val.revealDm;
    if (typeof val.allowImport === 'boolean') entry.allowImport = val.allowImport;
    if (Object.keys(entry).length) { out[key] = entry; n += 1; }
  }
  return out;
}

function isSafePublicImageUrl(value) {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

// ── Map-gallery (saved_maps) metadata: share-editor read + edit-after-publish ──
// The saved_maps gallery_* columns (migration 088) carry the map-share editor's
// metadata (cover, alt, tags, description, world-snapshot reveal). No server/DB
// scrub exists for these columns, so every text field is sanitized + bounded on
// write, and read back sanitized too.

const TAG_LENGTH_LIMIT = 40;
const TAG_COUNT_LIMIT = 12;

/**
 * The single tag clamp shared by every gallery path (publish, edit, read) so they
 * can never diverge: lower-case, strip to [a-z0-9 -], bound each tag to
 * TAG_LENGTH_LIMIT, drop empties, cap the count. Accepts an array or a
 * comma-separated string (the editor's raw input shape).
 *
 * @param {string[]|string} tags raw tags (array or comma-separated string)
 * @returns {string[]} the clamped tag list
 */
function clampTags(tags) {
  const list = Array.isArray(tags) ? tags : String(tags || '').split(',');
  return list
    .map(tag => String(tag || '').trim().toLowerCase().replace(/[^a-z0-9 -]+/g, '').slice(0, TAG_LENGTH_LIMIT))
    .filter(Boolean)
    .slice(0, TAG_COUNT_LIMIT);
}

// READ-path clamp: array-only. A non-array stored value is a drifted/malicious
// row, not editor input, so it yields [] rather than being comma-split (the
// write-path behaviour of clampTags). Both share the same per-tag clamp.
function sanitizeGalleryTags(tags) {
  if (!Array.isArray(tags)) return [];
  return clampTags(tags);
}

const REALM_ARC_SUMMARY_LIMIT = 600;

// The public-safe realm-arc digest (§S4) re-clamped to a plain bounded scalar:
// plain text only (strip angle brackets so the digest can never carry markup),
// length-bounded. Defense in depth over a drifted/malicious row.
function sanitizeRealmArcSummary(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/[<>]/g, '').trim().slice(0, REALM_ARC_SUMMARY_LIMIT);
}

// The four realm-share reveal sections the server stores. These keys MUST match
// option keys serializeWorldSnapshotPublic (src/domain/display/worldSnapshotPublic.js)
// gates each section on, and the sections the editor offers (WorldSectionToggles.jsx
// :: WORLD_SECTIONS). A section the editor enables only reaches the public snapshot if
// BOTH this input allowlist and the serializer honour the same key — kept in lockstep
// (tests/security/mapShareStoredSections.test.jsx, the twin pin). The serializer's
// chronicle option is not here: the server refuses a snapshot holding the chronicle's
// key at publish and at save, so a section list naming it is written without it
// (SHARE 2, the chair's ruling for this release; a later lane makes the server take it).
export const WORLD_SECTION_KEYS = Object.freeze([
  'worldClock',
  'pantheon',
  'warNetwork',
  'dashboard',
]);

// The canonical age-band vocabulary (the 147 CHECK constraint mirrors it).
// domain/ageBands.js is a zero-import pure leaf, so this costs nothing.
const WORLD_AGE_BANDS = AGE_BAND_IDS;

/**
 * Build the saved_maps gallery-metadata patch from an editor metadata bag.
 * Mirrors galleryMetadataPatch (settlements) but targets the saved_maps
 * gallery_* columns, plus the map-only world-snapshot trio. Every text field is
 * sanitized + bounded on write (no server/DB scrub exists for these columns).
 *
 * @param {{
 *   description?: string, imageUrl?: string, imageAlt?: string,
 *   tags?: string[]|string, importable?: boolean, realmArcSummary?: string,
 *   memberBand?: string, dominantCulture?: string, tierSpread?: string,
 *   atWar?: boolean, aliveness?: number|null, worldAge?: string|null,
 *   shareWorld?: boolean, worldSections?: string[],
 *   worldSnapshot?: object|null,
 * }} [metadata]
 * @returns {Object} the saved_maps update patch
 */
function galleryMapMetadataPatch(metadata = {}) {
  const description = sanitizeGalleryHtml(String(metadata.description || '').slice(0, 8000)).trim().slice(0, 4000);
  const imageAlt = String(metadata.imageAlt || '').trim().slice(0, 220);
  const patch = {
    gallery_description: description || null,
    gallery_image_alt: imageAlt || null,
    gallery_tags: clampTags(metadata.tags),
    // No gallery_updated_at: saved_maps has no such column (migration 019 added it to
    // settlements alone), so naming it failed every save. The row's own updated_at
    // moves on each save (its set_updated_at_saved_maps trigger).
  };
  // PRESERVE-ON-OMIT: only set gallery_image_url when a non-empty value is
  // provided, so a mis-seed can never null an existing cover.
  const rawImageUrl = String(metadata.imageUrl || '').trim().slice(0, 1000);
  if (rawImageUrl) {
    patch.gallery_image_url = isSafePublicImageUrl(rawImageUrl) ? rawImageUrl : null;
  }
  if (metadata.importable !== undefined) {
    patch.gallery_importable = metadata.importable === true;
  }
  if (metadata.realmArcSummary !== undefined) {
    const summary = sanitizeRealmArcSummary(String(metadata.realmArcSummary || ''));
    patch.gallery_realm_arc_summary = summary || null;
  }
  // CAMPAIGN facet snapshots (migration 088: member_band / dominant_culture /
  // tier_spread / at_war). Clamp + null empties so a facet column never holds ''.
  if (metadata.memberBand !== undefined) {
    patch.gallery_facet_member_band = String(metadata.memberBand || '').trim().slice(0, 64) || null;
  }
  if (metadata.dominantCulture !== undefined) {
    patch.gallery_facet_dominant_culture = String(metadata.dominantCulture || '').trim().slice(0, 64) || null;
  }
  if (metadata.tierSpread !== undefined) {
    patch.gallery_facet_tier_spread = String(metadata.tierSpread || '').trim().slice(0, 64) || null;
  }
  if (metadata.atWar !== undefined) {
    patch.gallery_facet_at_war = metadata.atWar === true;
  }
  // GALLERY-2 phase 2 (147/149): the campaign aliveness + world-age snapshots,
  // mirroring the settlement twin's clamps (null = unknown, never 0).
  if (metadata.aliveness !== undefined) {
    patch.gallery_facet_aliveness = clampAliveness(metadata.aliveness);
  }
  if (metadata.worldAge !== undefined) {
    const band = String(metadata.worldAge || '');
    patch.gallery_facet_world_age = WORLD_AGE_BANDS.includes(band) ? band : null;
  }
  if (metadata.shareWorld !== undefined) {
    patch.gallery_share_world = metadata.shareWorld === true;
  }
  // Which world-snapshot sections the public preview may render. Clamp to the
  // bounded allowlist (drop unknown keys, dedupe) so a drifted row can never
  // name an un-vetted section.
  if (metadata.worldSections !== undefined) {
    const sections = Array.isArray(metadata.worldSections) ? metadata.worldSections : [];
    patch.gallery_world_sections = [...new Set(
      sections
        .map(key => String(key || '').trim())
        .filter(key => WORLD_SECTION_KEYS.includes(key)),
    )];
  }
  // The world snapshot itself — a PUBLIC-SAFE jsonb projection the CALLER built
  // (serializeWorldSnapshotPublic) and already sanitized. Pass-through, or null
  // when absent; reject a non-object so the column never holds a scalar/array.
  if (metadata.worldSnapshot !== undefined) {
    const snap = metadata.worldSnapshot;
    patch.gallery_world_snapshot = (snap && typeof snap === 'object' && !Array.isArray(snap)) ? snap : null;
  }
  return patch;
}

/**
 * Fetch ONLY the saved_maps gallery_* columns for the owner, so the share editor
 * can seed its edit-after-publish draft (cover, alt, importable, world sections)
 * with the values already persisted. FAILS GRACEFULLY: pre-088 the columns are
 * absent and the select errors — we return null and the editor keeps its default
 * draft rather than overwriting a saved cover with an empty one.
 *
 * @param {string} campaignId saved_maps row id (the campaign id)
 * @returns {Promise<{
 *   imageUrl: string, imageAlt: string, importable: boolean,
 *   worldSections: string[]|null, shareWorld: boolean, description: string, tags: string[],
 * }|null>} the seeded gallery fields, or null when unavailable (pre-088 / not found)
 */
export async function fetchCampaignGalleryFields(campaignId) {
  if (!isConfigured || !campaignId) return null;
  if (!UUID_RE.test(String(campaignId))) return null;
  let result;
  try {
    result = await supabase
      .from('saved_maps')
      .select('gallery_image_url, gallery_image_alt, gallery_importable, gallery_world_sections, gallery_share_world, gallery_description, gallery_tags')
      .eq('id', campaignId)
      .maybeSingle();
  } catch {
    // A thrown query (e.g. the columns do not exist pre-088) must never break the
    // editor — fall back to defaults.
    return null;
  }
  const { data, error } = result || {};
  if (error || !data) return null;
  return {
    imageUrl: data.gallery_image_url || '',
    imageAlt: data.gallery_image_alt || '',
    importable: data.gallery_importable === true,
    // null/absent ⇒ "seed unknown" so the editor keeps ALL sections on; an array
    // (even empty) is an explicit owner choice the editor must honour.
    worldSections: Array.isArray(data.gallery_world_sections) ? data.gallery_world_sections : null,
    shareWorld: data.gallery_share_world === true,
    description: sanitizeGalleryHtml(data.gallery_description || ''),
    tags: sanitizeGalleryTags(data.gallery_tags),
  };
}

/**
 * Edit-after-publish for a shared map's gallery metadata. Direct owner-scoped
 * update of the saved_maps gallery_* columns (RLS gates it to the owner),
 * paralleling updateGalleryMetadata for settlements. Returns the applied patch.
 *
 * @param {string} campaignId saved_maps row id
 * @param {Object} [metadata] editor metadata bag (see galleryMapMetadataPatch)
 * @returns {Promise<Object>} the applied patch
 */
export async function updateMapGalleryMetadata(campaignId, metadata = {}) {
  if (!isConfigured) throw new Error('Supabase not configured');
  if (!campaignId) throw new Error('Missing campaign id');
  const patch = galleryMapMetadataPatch(metadata);
  const { error } = await supabase
    .from('saved_maps')
    .update(patch)
    .eq('id', campaignId);
  if (error) throw new Error(error.message || 'It was not saved. Try again.', { cause: error });
  return patch;
}

// DOORS 28 (U3, the chair's ruling E-51 point 5 (d)): a withheld filter is not sent with the listing's query; the one
// question is the sidebar's (components/gallery/galleryUtils.js). At the END, so no cited line moves.
import { galleryFilterWithheld } from '../components/gallery/galleryUtils.js';
import { foldNow, loadSettlementDoor } from './settlementDoor.js';
