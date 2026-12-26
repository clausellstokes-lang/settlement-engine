/**
 * seo.js — per-route document head for the client-rendered SPA.
 *
 * index.html carries the site-level defaults + the home canonical; this refines
 * title / description / canonical / OG / Twitter per route (and marks private +
 * app + auth routes noindex) for JS-capable crawlers. Imperative DOM upserts,
 * mirroring the pattern CompendiumPanel already uses — Compendium keeps owning
 * its richer per-TAB description/canonical refinement on top of the base set
 * here.
 *
 * Three layers of social metadata live here:
 *   1. Per-route OG + Twitter cards (title / description / image) so every
 *      public route unfurls coherently, not just the landing.
 *   2. A DYNAMIC per-gallery-item og:image: a shared /gallery/:slug link points
 *      its og:image at the og-image edge function (?slug=…), which renders that
 *      settlement's own card. The shared artifact becomes the advertisement.
 *   3. JSON-LD structured data: the site-level WebSite + SoftwareApplication
 *      graph on every route, plus a per-item CreativeWork for a shared dossier
 *      (emitted by setSharedDossierMeta once the gallery page has its data).
 *
 * NOTE: descriptions/titles authored here are user/crawler-facing copy, so they
 * follow the house voice (no em dash) even though the voiceMechanics guard does
 * not scan this file.
 */
import { NOT_FOUND_VIEW, titleForView, viewToPath } from './routes.js';
import { DOOR, doorClosed } from './underDevelopment.js';

export const ORIGIN = 'https://settlementforge.com';
export const SITE_NAME = 'SettlementForge';
// 116 characters (RULED-10 N8; 152 before, 162 before that), and Google truncates a SERP snippet past ~155, so
// the tail ("for game masters") was cut on the one string that stands in for
// every route without its own. The sentence is the same claim, shorter.
export const DEFAULT_DESCRIPTION = doorClosed(DOOR.REALM) ? 'Living tabletop-RPG settlements with economies, powers, NPCs and history.' : 'Living tabletop-RPG settlements with economies, powers, NPCs and history, simulated as a world that keeps running.';

// The site-default unfurl card (1200×630 PNG). Raster, because Facebook, X,
// LinkedIn, Slack, Discord et al. do not rasterize SVG.
// The card of a link (scripts/derive-brand-marks.mjs, THE CARD): the name, the motto and
// the seal on a sheet of the site's paper, matching the static og:image in index.html.
// It kept this path through every new look on purpose: og-craft.png is the URL every
// unfurl cache in the wild already holds, and moving it would blank them.
export const OG_IMAGE_DEFAULT = `${ORIGIN}/og-craft.png`;
export const OG_IMAGE_ALT_DEFAULT = 'SettlementForge: Living Worlds For Game Masters. Freedom, Consequence, Exploration. Our Towns Hold Together. Yours Can Too.';

// Supabase project URL, inlined at build. The dynamic OG endpoint is a
// verify_jwt=false edge function, so an unfurl bot fetches it keyless (the same
// posture the Stripe webhook relies on). Read at call time so a misconfigured
// build degrades gracefully rather than capturing '' at module load.
function supabaseUrl() {
  return (import.meta?.env?.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
}

/**
 * The dynamic OG-card URL for a shared dossier. Points at the og-image edge
 * function, which renders that settlement's coarse public projection as a JPEG.
 * Falls back to the static default when the project URL is unavailable.
 * Exported for the lazy per-dossier enricher (seoDossier.js).
 */
export function galleryCardImage(slug) {
  const base = supabaseUrl();
  if (base && slug) {
    return `${base}/functions/v1/og-image?slug=${encodeURIComponent(slug)}`;
  }
  return OG_IMAGE_DEFAULT;
}

// Hand-written descriptions for the public content routes. Everything else falls
// back to the site default (and the private routes below get noindex regardless).
export const VIEW_DESCRIPTIONS = {
  // /home is the Welcome page and the site's front door ('/' canonicalizes here
  // for logged-out visitors), and it was the ONE route deliberately shipping the
  // generic site fallback — so the page a searcher is most likely to meet first
  // described the product in the abstract instead of saying what it offers. It
  // gets the landing's own promise: free, no account, tonight.
  home:       'Forge a settlement for your tabletop RPG: its economy, powers, people and history. Free, no account needed.',
  generate:   'Forge a settlement for your tabletop RPG: its economy, powers, NPCs, institutions and history.',
  // SB4: description copy is kept at SERP length (~120-160 chars — Google
  // truncates past ~160) AND byte-lean: seo.js is first-paint EAGER and the
  // closure budget has only a few hundred bytes of headroom. Trim, never pad.
  compendium: 'What a settlement is forged from: its size, land, trade routes, institutions, powers, magic and crises, and what the words on its pages mean.',
  // THE DOORS (lib/underDevelopment.js, the owner's order of 2026-12-06): the clause that
  // sells the Realm is withheld while its door is closed.
  pricing:    doorClosed(DOOR.REALM)
    ? 'Plans and prices: forge and save settlements free; credits pay for enhancements, and Cartographer is a monthly plan.'
    : 'Plans and prices: forge and save settlements free; Cartographer, the Realm and AI tasks are paid.',
  // THE ABOUT SPLIT: the trust page keeps the old /how-to description (it kept
  // the content); the Practical Guide gets its own, task-shaped one. `howto`
  // stays keyed for the retired route's one pre-redirect frame.
  'about-what-this-is': 'What SettlementForge is: settlements forged from the conditions you set, in a dossier that says what they rest on.',
  'about-guide': doorClosed(DOOR.REALM) ? 'How to forge, keep and share settlements in SettlementForge.' : 'How to forge, keep and share settlements in SettlementForge, from a first settlement to the living world.',
  howto:      'What SettlementForge is: settlements forged from the conditions you set, in a dossier that says what they rest on.',
  gallery:    doorClosed(DOOR.SHARE_MAPS) && doorClosed(DOOR.SHARE_CAMPAIGN) ? 'Browse settlements shared by the SettlementForge community.' : 'Browse settlements and realms shared by the SettlementForge community.',
  // The Hall is an invitation, never an offer — the description must not read as
  // a sales blurb for something that cannot be bought (DESIGN_FOUNDERS_HALL §1).
  founders:   'The Founders’ Hall: thirty chairs, given by invitation.',
  terms:      'The SettlementForge terms of service: your account, acceptable use, plans, cancellation and refunds.',
  privacy:    'The SettlementForge privacy policy: what is collected, what you can turn off, and how to ask for deletion.',
  // /refunds is a back-compat alias that renders the Terms "Refunds and
  // cancellation" section — kept so a shared /refunds link still unfurls with an
  // accurate refund-policy description, even though the URL is noindex (below).
  refunds:    'The SettlementForge refund policy: how to return a pack of credits, what happens when an enhancement fails, and how to cancel a plan.',
  // SB4 (SEO bar 14): the public content routes below previously fell back to
  // DEFAULT_DESCRIPTION, so sharing /roadmap unfurled with the
  // whole-product tagline. Copy is receipt-true to each page's actual content.
  // Guarded by the
  // every-indexable-route-has-its-own-description pin in prerenderRoutes.test.js.
  // `world` is DELIBERATELY absent: the seed-post family is noindex (below) and
  // its scraper-facing card is built by api/_metaShell.js from the decoded code.
  roadmap:    'The SettlementForge roadmap: what is available, what comes at launch, what is under development and what is being explored.',
  'first-hundred': 'The First Hundred: a roll of thanks to the first hundred people to sign in to SettlementForge.',
};

// Private / app / transient routes that must never index. Mirrors robots.txt.
// The primary legal/trust routes (terms/privacy) are DELIBERATELY absent — they
// are public, indexable pages. `refunds` IS here: the standalone refund page was
// retired into the Terms "Refunds and cancellation" section, so /refunds now
// renders the same content as /terms; noindex avoids indexing a duplicate while
// keeping the old URL working.
//
// SB4: this set is the SINGLE SOURCE for the whole noindex posture — the sitemap
// generator (scripts/generate-sitemap.mjs) and the prerender derive from it via
// import (previously a hand-copied twin that could silently drift). Exported for
// them + the identity pin in tests/build/sitemap.test.js.
export const NOINDEX_VIEWS = new Set([
  'settlements', 'realm', 'map', 'workshop', 'account', 'admin',
  'signin', 'register', 'reset-password', 'set-new-password',
  'verify-email', 'confirm-email', 'dossier-success',
  'refunds',
  // K1 (POP-UPS 7): the feedback page is a form with no content of its own to index.
  'feedback',
  // The search of the whole site finds what stands on other pages; it has no content of its own.
  'search',
  // V-18 — the DM Screen is an at-the-table app tool (reads active state),
  // not indexable content.
  'screen',
  // THE COMPARE FAMILY (2026-09-18). The dedicated competitor pages were deleted
  // and every /compare* URL now REDIRECTS to /about/what-this-is#how-we-compare
  // (routes.js redirectForView). The sitemap already excluded them as RETIRED, but
  // the runtime head did not: a JS-executing crawler landing on /compare/kanka got
  // one indexable frame carrying the generic site description, for a path whose
  // content is a section of another page. Four near-duplicate soft-200s of one
  // anchor is soft-200 duplicate content, the class this set exists for.
  'compare', 'compare-chatgpt', 'compare-worldographer', 'compare-kanka',
  // RULED-4 1.2: the retired Covenant and Bounty pages redirect (routes.js redirectForView).
  'covenant', 'bounty',
]);

// Exported so the lazy per-dossier enricher (seoDossier.js) reuses one
// implementation without dragging its code into the first-paint entry.
export function upsertMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function setRobotsNoindex(noindex) {
  const existing = document.head.querySelector('meta[name="robots"]');
  // Private / app / auth routes: keep them out of the index entirely.
  // Public routes: no noindex, but PRESERVE the AI-training reservation
  // (noai, noimageai) that ships statically in index.html — otherwise this
  // per-route pass would STRIP it the moment the SPA mounts, leaving a
  // JS-executing crawler with no meta signal on the very pages (gallery,
  // pricing, compendium) that are crawlable content. The site-wide
  // X-Robots-Tag: noai, noimageai response header (vercel.json) carries the
  // reservation on every response regardless; this keeps the meta coherent.
  const content = noindex ? 'noindex, nofollow' : 'noai, noimageai';
  if (existing) existing.setAttribute('content', content);
  else upsertMeta('name', 'robots', content);
}

/** Upsert a JSON-LD <script> keyed by a stable id, so re-renders replace it. */
export function upsertJsonLd(id, obj) {
  let el = document.head.querySelector(`script[type="application/ld+json"]#${id}`);
  if (!el) {
    el = document.createElement('script');
    el.setAttribute('type', 'application/ld+json');
    el.id = id;
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(obj);
}

function removeJsonLd(id) {
  const el = document.head.querySelector(`script[type="application/ld+json"]#${id}`);
  if (el) el.remove();
}

// The site-wide identity graph. Ported from the reference index.html so JSON-LD
// coverage no longer depends on a static block our index.html does not carry.
// Exported so the build-time prerender (scripts/prerender-routes.mjs) bakes the
// SAME graph a non-JS crawler sees into every static route's <head>.
export function siteGraph() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', name: SITE_NAME, url: `${ORIGIN}/` },
      {
        '@type': 'SoftwareApplication',
        name: SITE_NAME,
        applicationCategory: 'GameApplication',
        operatingSystem: 'Web',
        url: `${ORIGIN}/`,
        description: DEFAULT_DESCRIPTION,
      },
    ],
  };
}

/** Set the OG + Twitter image trio (image, dimensions, type, alt) in one place. */
export function setSocialImage(image, alt) {
  upsertMeta('property', 'og:image', image);
  upsertMeta('property', 'og:image:type', image.includes('/og-image?') ? 'image/jpeg' : 'image/png'); // the drawn card is a JPEG
  upsertMeta('property', 'og:image:width', '1200');
  upsertMeta('property', 'og:image:height', '630');
  upsertMeta('property', 'og:image:alt', alt);
  upsertMeta('name', 'twitter:image', image);
}

/**
 * Apply the per-route head for `view`. Called from App on every route change.
 * Home keeps the canonical '/' (matching the static tag and the '/'-to-/home
 * front door); every other route canonicalizes to its own path — and, for
 * entity routes like /gallery/:slug, to the per-entity path (so each shared
 * dossier gets its own canonical rather than collapsing onto the index).
 *
 * A gallery item page (`view === 'gallery'` with a slug) additionally points its
 * og:image at the dynamic OG endpoint for that slug, so the share unfurls with
 * the settlement's OWN card. setSharedDossierMeta later upgrades the title and
 * emits a CreativeWork once the page has the dossier's name.
 * @param {string} view
 * @param {{ slug?: string, id?: string }} [params] route params (e.g. gallery slug)
 */
/**
 * The PURE per-route head projection — no DOM, no env — so the build-time
 * prerender (scripts/prerender-routes.mjs) bakes byte-for-byte the SAME head a
 * non-JS crawler needs that applyDocumentHead applies at runtime. This is the
 * single source of truth for both; the prerender pins verify the two agree.
 * @param {string} view
 * @param {{ slug?: string, id?: string }} [params]
 * @returns {{ title: string, description: string, canonical: string|null,
 *   ogType: string, image: string, imageAlt: string, isGalleryItem: boolean,
 *   noindex: boolean, jsonLd: object }}
 */
export function headForView(view, params) {
  const title = titleForView(view);
  const description = VIEW_DESCRIPTIONS[view] || DEFAULT_DESCRIPTION;
  const path = view === 'home' ? '/' : (viewToPath(view, params) || '/');
  // THE PAGE NOT FOUND names no canonical (NOT FOUND 1, unit (n1)): any canonical would point elsewhere.
  const canonical = view === NOT_FOUND_VIEW ? null : ORIGIN + path;
  const isGalleryItem = view === 'gallery' && !!(params && params.slug);
  // The dynamic per-settlement card for a shared dossier, else the site-default.
  const image = isGalleryItem ? galleryCardImage(params.slug) : OG_IMAGE_DEFAULT;
  return {
    title,
    description,
    canonical,
    ogType: isGalleryItem ? 'article' : 'website',
    image,
    imageAlt: OG_IMAGE_ALT_DEFAULT,
    isGalleryItem,
    noindex: NOINDEX_VIEWS.has(view) || view === NOT_FOUND_VIEW,
    jsonLd: siteGraph(),
  };
}

// ⛔ THE TITLE FOLLOWS THE PAGE (P6, the sixteenth chair's site-defects lane A,
// 2026-12-06). A route's title is fixed in the routing table, so /checkout/success
// read "Purchase Complete" over "We couldn’t verify this dossier". A page whose head
// depends on its own state names that state here, in its own words; App's per-route
// pass (which runs AFTER the page's effects, and again on later renders) reads it
// instead of the table's word, and a change while the page is open applies at once.
// The page clears it on unmount. tests/ui/checkoutTitleContract.test.jsx.
const stateTitles = new Map();
let headView = null;
let headParams;

// A PAGE THAT SHOWS THE PAGE NOT FOUND (NOT FOUND 1, unit (n2); the chair's X-18 point 1 (g)): a view whose address
// names nothing it has (the Gallery's unknown collection) says what the page not found says in its head while it shows
// it: robots noindex, no canonical, no og:url. The page names its state here and clears it on unmount, as a title.
const stateNotFound = new Set();

/**
 * Name the page's state as "not found" (`false` gives the route's own head back).
 * @param {string} view the route view the page renders for
 * @param {boolean} notFound
 */
export function setViewStateNotFound(view, notFound) {
  if (notFound) stateNotFound.add(view);
  else stateNotFound.delete(view);
  if (view === headView) applyDocumentHead(headView, headParams);
}

/** A card names the site on a line of its own, so its title leaves the name off a tab's end. @param {string} title */
export const cardTitleOf = (title) => title.replace(` · ${SITE_NAME}`, '');

function applyTitle(title) {
  document.title = title;
  upsertMeta('property', 'og:title', cardTitleOf(title));
  upsertMeta('name', 'twitter:title', cardTitleOf(title));
}

/**
 * Name the page's current state as its title (`null` returns it to the route's).
 * @param {string} view the route view the page renders for
 * @param {string|null} title the page's own heading for its state
 */
export function setViewStateTitle(view, title) {
  if (title) stateTitles.set(view, title);
  else stateTitles.delete(view);
  if (typeof document !== 'undefined' && view === headView) {
    applyTitle(title ? `${title} · ${SITE_NAME}` : titleForView(view));
  }
}

export function applyDocumentHead(view, params) {
  if (typeof document === 'undefined') return;
  const h = headForView(view, params);
  headView = view;
  headParams = params;
  if (stateNotFound.has(view)) { h.canonical = null; h.noindex = true; }
  if (stateTitles.has(view)) h.title = `${stateTitles.get(view)} · ${SITE_NAME}`;

  // A per-entry Compendium route (/compendium/<id>) carries its OWN title / OG /
  // description — baked by the prerender and refined by CompendiumPanel's lazy
  // setCompendiumEntryMeta. This eager pass runs with only the generic compendium
  // copy (the entry data is lazy), so it must NOT clobber those entry-owned
  // fields: it would otherwise overwrite the baked "Thorp" head with "Compendium"
  // whenever it re-runs (params identity churns each render). It still owns the
  // site-level bits below, and the canonical is already the entry path (viewToPath
  // handles params.entry).
  // A Compendium SECTION page (/compendium/<section-slug>) owns its head the same
  // way (seoCompendium.compendiumSectionHead, baked by the prerender and applied by
  // the lazy panel), so this eager pass leaves those fields alone there too.
  const entryOwned = view === 'compendium' && !!(params && (params.entry || params.section));

  if (!entryOwned) {
    applyTitle(h.title);
    upsertMeta('name', 'description', h.description);
    upsertMeta('property', 'og:type', h.ogType);
    upsertMeta('property', 'og:description', h.description);
    upsertMeta('name', 'twitter:description', h.description);
    // Image: the dynamic per-settlement card for a shared dossier, else the
    // site-default card. setSharedDossierMeta refines the alt text once named.
    setSocialImage(h.image, h.imageAlt);
  }

  // Site-level bits — always correct regardless of route kind.
  upsertMeta('property', 'og:site_name', SITE_NAME);
  upsertMeta('name', 'twitter:card', 'summary_large_image');
  if (h.canonical) {
    upsertMeta('property', 'og:url', h.canonical);
    upsertCanonical(h.canonical);
  } else {
    document.head.querySelector('meta[property="og:url"]')?.remove();
    document.head.querySelector('link[rel="canonical"]')?.remove();
  }
  setRobotsNoindex(h.noindex);

  // Site-level structured data on every route (it describes the site, not the
  // page). A shared dossier layers a CreativeWork on top via setSharedDossierMeta
  // (lib/seoDossier.js, loaded lazily with the gallery); leaving a route clears
  // any stale item graph.
  upsertJsonLd('ld-site', h.jsonLd);
  // The item graph stands only while it describes THIS route: a gallery item whose canonical is the node's own address. Going from one
  // settlement's address to another's (or to one that opens nothing) must not leave the first one's name and facts in the head.
  let itemStands = false;
  if (h.isGalleryItem && h.canonical) {
    try { itemStands = JSON.parse(document.head.querySelector('script[type="application/ld+json"]#ld-gallery-item')?.textContent || 'null')?.url === h.canonical; } catch { itemStands = false; }
  }
  if (!itemStands) removeJsonLd('ld-gallery-item');
}
