/**
 * api/_metaShell.js — the DYNAMIC unfurl seam (V-19 deliverable 2).
 *
 * WHY: some shareable artifacts cannot prerender at build time because they are
 * per-item and created after deploy — a shared gallery world (public via
 * /gallery/:slug, AND unlisted via /gallery?slug=<crypto-slug>). (The /world/<code>
 * seed post is RETIRED, point 129, 2026-12-01: the product takes no seed from a person.) The existing api/gallery-meta.js already stamps a per-slug
 * card into the served index.html for the PUBLIC gallery path. This module
 * generalizes that into a ROUTE-PATTERN-KEYED resolver so ONE meta-shell function
 * (api/meta-shell.js) can serve every dynamic unfurl kind, and the fold connects
 * V-E's route (the /gallery?slug= unlisted rewrite) without new serving infrastructure — it reuses Vercel serverless
 * functions, exactly like gallery-meta.
 *
 * PURE + deploy-independent (no fetch, no fs, no env) so it unit-tests in
 * isolation (tests/build/metaShell.test.js) and the noindex + card guarantees are
 * PINNED. The `_` filename prefix keeps Vercel from routing it as its own
 * function. The route CLASSIFICATION keys off the query flags the fold's rewrites
 * set (Vercel merges the original query into the rewrite destination), so the
 * handler never depends on seeing the original pathname.
 *
 * THE CONTRACT WITH THE FOLD (report these rewrites):
 *   { source: '/gallery',       destination: '/api/meta-shell?gallery=1' }
 * A `/gallery?slug=X` request merges to `?gallery=1&slug=X` -> unlisted (noindex), or, where X is a
 * settlement of the Gallery (the site's own button copies this form for it too), that settlement's Gallery card.
 * Bare `/gallery` -> the gallery index card.
 *   { source: '/:path((?!.*\\.).*)', has: [{ type: 'query', key: 'card', value: 'dark' }],
 *     destination: '/api/meta-shell?site=1&path=:path&card=dark' }
 * A page of the site shared in the dark look (src/lib/cardMark.js) -> the page's shell with the site's card by night. What this
 * relies on, as Vercel says and does (docs/project-configuration/vercel-json; its package routing-utils turns the file into routes):
 *   - `has` reads one part of the query by its key; the documents leave open whether the plain value is met whole, so the resolver
 *     below reads the mark again and serves the shell unchanged for anything else.
 *   - a named part of the source goes into the destination (as /gallery/:slug does); the function sees the destination's address.
 *     That the visitor's own query is added to it is not written in the documents: this destination says `card=dark` itself and does
 *     not need it; the two gallery rewrites do need it, for the mark as for the ?slug= of a private link.
 *   - A FILE COMES BEFORE EVERY REWRITE. A page with a prerendered file of its own (/forge, /pricing, /compendium, /about/...;
 *     scripts/prerender-routes.mjs) is served as that file, mark or none, with the card by day. /home has no file of its own.
 * The PUBLIC /gallery/:slug path keeps its own gallery-meta rewrite (unchanged).
 */
import {
  buildGalleryMeta,
  isValidGallerySlug,
  ORIGIN,
  siteCard,
  SITE_NAME,
} from './_galleryMeta.js';
import { hasCardMark } from '../src/lib/cardMark.js';
/**
 * Classify a request into a meta-shell KIND from its path + query. The fold's
 * rewrites encode the pattern into query flags (gallery=1); the
 * original path is honored too so the same resolver works for direct tests.
 *
 * @param {{ pathname?: string, searchParams?: URLSearchParams | string }} req
 * @returns {{ kind: 'gallery-index'|'gallery-unlisted'|'site-dark'|'none',
 *   slug?: string, path?: string, noindex: boolean }}
 */
export function resolveMetaRoute(req = {}) {
  const pathname = req.pathname || '';
  const p =
    req.searchParams instanceof URLSearchParams
      ? req.searchParams
      : new URLSearchParams(req.searchParams || '');

  // The gallery family (bare index + unlisted ?slug=). The fold's rewrite sets
  // gallery=1; a direct /gallery path is honored too.
  const onGallery =
    p.get('gallery') === '1' || pathname === '/gallery' || pathname === '/gallery/';
  const slug = p.get('slug') || '';
  if (slug && (onGallery || p.get('unlisted') === '1')) {
    // Unlisted = reachable only by exact link: unfurls, but never indexed (V-20).
    return { kind: 'gallery-unlisted', slug, noindex: true };
  }
  if (onGallery) return { kind: 'gallery-index', noindex: false };
  if (p.get('site') === '1' && hasCardMark(p)) return { kind: 'site-dark', path: p.get('path') || '', noindex: false };

  return { kind: 'none', noindex: false };
}

/**
 * The same address read as a settlement of the Gallery: the site's own button copies /gallery?slug=<slug> for both, so the handler asks
 * for this route once the private read has found nothing. Its card, its address and its place in a search are those of /gallery/<slug>.
 * @param {{ slug?: string }} route @returns {{ kind: 'gallery-public', slug: string, noindex: false } | null}
 */
export function publicRouteOf(route) {
  return isValidGallerySlug(route.slug) ? { kind: 'gallery-public', slug: /** @type {string} */ (route.slug), noindex: false } : null;
}

/**
 * Build the OG/Twitter meta for a resolved route. `data` is the (possibly null)
 * sanitized item record the handler fetched — a nameless/absent record degrades
 * to a generic but still per-item card, never leaking anything. Image + URL never
 * need the record.
 *
 * @param {{ kind: string, slug?: string, path?: string, code?: string, noindex: boolean }} route
 * @param {object|null} data
 * @param {{ origin?: string, supabaseUrl?: string, dark?: boolean }} [opts]  dark: the address carries the mark of the dark look
 * @returns {{ title?: string, description?: string, image: string, url: string,
 *   type?: string, noindex: boolean, dark?: boolean, keepCanonical?: boolean } | null}
 */
export function buildMetaForKind(route, data, opts = {}) {
  const origin = opts.origin || ORIGIN;
  const supabaseUrl = opts.supabaseUrl || '';
  const dark = opts.dark === true;

  switch (route.kind) {
    case 'gallery-index':
      return {
        title: `Gallery · ${SITE_NAME}`,
        description:
          doorClosed(DOOR.SHARE_MAPS) && doorClosed(DOOR.SHARE_CAMPAIGN) ? 'Browse settlements shared by the SettlementForge community.' : 'Browse living settlements and realms shared by the SettlementForge community.',
        image: siteCard(dark),
        url: `${origin}/gallery`,
        type: 'website',
        noindex: false,
        dark,
      };

    case 'site-dark': {
      // The shell this page is served by today, with the site's card by night and its own marked address; its words and its canonical stay.
      const page = new URL(origin);
      page.pathname = `/${String(route.path || '').replace(/^\/+/, '')}`;
      return { image: siteCard(true), url: page.href, noindex: false, dark: true, keepCanonical: true };
    }

    case 'gallery-unlisted': {
      // Reuse the public per-slug card builder (name + coarse facts + per-slug
      // og-image), then force the unlisted URL shape + noindex.
      const m = buildGalleryMeta(route.slug, data, { origin, supabaseUrl, dark });
      return {
        ...m,
        url: `${origin}/gallery?slug=${encodeURIComponent(route.slug)}`,
        noindex: true,
      };
    }

    case 'gallery-public':
      return { ...buildGalleryMeta(route.slug, data, { origin, supabaseUrl, dark }), noindex: false };

    default:
      return null;
  }
}

// THE DOORS (src/lib/underDevelopment.js, the owner's order of 2026-12-06): the bare Gallery's sentence takes the
// Gallery's ruled line while both share doors are closed (row 5, the chair's ruling of 00:58 UTC on 2026-12-14). The
// registry is a leaf that imports nothing. At the END, so no cited line moves.
import { DOOR, doorClosed } from '../src/lib/underDevelopment.js';
