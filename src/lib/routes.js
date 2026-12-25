/**
 * lib/routes.js — Path ↔ view routing table.
 *
 * The app's navigation is a single `view` string switched by App's render
 * block. This module is the one place that maps those internal view ids to
 * public URL paths (and back), so the address bar, Back/Forward, refresh,
 * and shared links all line up with what's on screen.
 *
 * Pure data + pure functions — no React, no window access. The `useRoute`
 * hook (src/hooks/useRoute.js) wires this to history; this file is unit-
 * testable in isolation (tests/lib/routes.test.js).
 *
 * Resolution precedence (resolveLocation):
 *   1. Legacy `?view=<id>` query param — back-compat for already-sent
 *      emails and shared links (e.g. /?view=settlements). Highest
 *      precedence so an old link always lands where it used to, then the
 *      hook silently upgrades the URL to the canonical path.
 *   2. Exact path match (/forge, /settlements, …); a renamed path (/create) lands on its new one.
 *   3. Param path match (/settlements/:id).
 *   4. Root "/" → default view (/forge).
 *   5. Unknown path → default view, notFound:true. App keeps the address as typed and shows the page not found
 *      (NOT_FOUND_VIEW below; NOT FOUND 1, unit (n1), the owner's word of 2026-12-16).
 */

import {
  ABOUT_WHAT_VIEW, destinationForLegacyTab, destinationForLegacySearch,
} from './aboutMapping.js';
import { COMPENDIUM_SECTION_SLUGS } from './compendiumSections.js';
import { firstHundredShown } from './launchGate.js';

const SITE_NAME = 'SettlementForge';
const DEFAULT_VIEW = 'generate';

/** THE FIRST HUNDRED'S WINDOW (HUNDRED 2; lib/launchGate.js): once it is over its address is an unknown address. */
const windowClosed = (view) => view === 'first-hundred' && !firstHundredShown();

/**
 * THE PAGE NOT FOUND (NOT FOUND 1, unit (n1); the owner's word of 2026-12-16). Not a route: no address names it, so it is
 * in no table the sitemap or the prerender reads. App shows it in place of the default view whenever resolveLocation
 * says `notFound`, and keeps the address as typed. Its title is the page's own heading, "Page not found".
 */
export const NOT_FOUND_VIEW = 'not-found';
const NOT_FOUND_TITLE = 'Page not found';

// ── The canonical table ─────────────────────────────────────────────────────
// `view`  — internal id used by App's render switch + nav arrays.
// `path`  — public URL.
// `title` — document.title fragment: the page's own heading, in its own case
//           (P30, 2026-12-06; tests/ui/routeTitleContract.test.jsx).
// `guard` — 'auth' (signed-in) | 'elevated' (developer/admin) | undefined.
// `feedback` — false when route chrome must suppress the floating support widget.
// `nav`   — top-nav metadata `{ label, order }` for the views that appear in the
//           primary navigation. The single source of truth for the nav bar:
//           App derives its NAV array from these (see the NAV export below), so
//           adding/relabelling/reordering a nav tab is a one-place edit here
//           instead of a parallel array that can silently drift.
export const ROUTES = Object.freeze([
  { view: 'generate',              path: '/forge',                 title: 'Forge a settlement',            nav: { label: 'Forge',      order: 20 } },
  // The Welcome front door: a hero over the same generation flow as /forge.
  // A bare root visit ('/') canonicalizes here for everyone, signed in or not (NOT
  // FOUND 1, unit (n3), the owner's word of 2026-12-16), via App's front-door
  // effect (it rewrites only '/', not deep links).
  //
  // NO `nav` BLOCK: OWNER DIRECTIVE, 2026-08-03 (lane FL), and still true of the
  // painted arrow header that replaced the ribbon (owner orders 2026-09-16). The
  // arrow's nock and logo plate are the home control at every width
  // (components/nav/ArrowHeader.jsx, accessible name "SettlementForge home"), and the
  // painting has six words, none of them Welcome, so a Welcome tab would be a second
  // door to the same room with no painted word to stand on. The ROUTE is
  // untouched — /home still resolves, still titles, still canonicalizes from '/' —
  // only its top-nav metadata is retired, which is what removes it from NAV and so
  // from every surface that derives from NAV. The mobile bottom nav never carried it
  // (it derives from NAV too — `barNav` below), so this is a desktop-only change by
  // construction rather than by a second exclusion list. One
  // consequence is deliberate: on the landing page NO nav cell is active, because no
  // cell claims that view.
  { view: 'home',                  path: '/home',                  title: SITE_NAME },
  // UX Phase 4 — `settlements` keeps its view id + /settlements path (back-compat),
  // but the nav LABEL becomes "Library" (via the nav.label below).
  { view: 'settlements',           path: '/settlements',           title: 'Library',                       nav: { label: 'Library',    order: 30 } },
  // UX Phase 4 — the Realm hub: the simulation's new IA home (World Map + Pulse +
  // Chronicle + Pantheon as one destination). The old World Map lives here as the
  // Map sub-tab. `/map` (and `?view=map`) redirect into `/realm` — see
  // LEGACY_VIEW_ALIASES + App's redirect effect.
  { view: 'realm',                 path: '/realm',                 title: 'Realm',                         nav: { label: 'Realm',      order: 40 } },
  { view: 'map',                   path: '/map',                   title: 'Realm' },
  { view: 'compendium',            path: '/compendium',            title: 'Compendium',                    nav: { label: 'Compendium', order: 50 } },
  // ── THE ABOUT FAMILY (docs/DESIGN_ABOUT_PAGES.md) ─────────────────────────
  // The old single About page (`howto` at /how-to, an accordion of two
  // collapsibles) SPLIT into the two pages its dropdown always named. The
  // parent `/about` and the whole legacy `/how-to[?tab=…]` grammar stay
  // resolvable and bounce to the right new page + anchor (`redirectForView`
  // below, reading lib/aboutMapping.js — the one mapping writer), so no link
  // already in the world 404s or lands on the wrong half.
  { view: 'about',                 path: '/about',                 title: 'About' },
  { view: 'about-what-this-is',    path: '/about/what-this-is',    title: 'About',                         nav: { label: 'About',      order: 70 } },
  // The Practical Guide. FOOTER-LINKED as of 2026-09-18 (components/footer/
  // LegalRibbonRow.jsx, key footer.guide): before that it had no inbound link
  // anywhere outside this table, so the only ways in were the sitemap and typing
  // the URL. No top-nav block (About holds the family's one cell), no guard.
  { view: 'about-guide',           path: '/about/guide',           title: 'Guide' },
  // Retired: the pre-split About page. Kept so old links resolve; the redirect
  // effect forwards it (with its ?tab= deep link translated to an anchor).
  { view: 'howto',                 path: '/how-to',                title: 'About' },
  { view: 'workshop',              path: '/workshop',              title: 'Forge a settlement' },
  { view: 'account',               path: '/account',               title: 'Account',                       guard: 'auth' },
  { view: 'admin',                 path: '/admin',                 title: 'Admin panel',                   guard: 'elevated' },
  { view: 'pricing',               path: '/pricing',               title: 'Pricing' },
  { view: 'gallery',               path: '/gallery',               title: 'Gallery',                       nav: { label: 'Gallery',    order: 60 } },
  // THE FOUNDERS' HALL — thirty numbered chairs, all by invitation, none ever
  // sold (docs/DESIGN_FOUNDERS_HALL.md). Public + indexable, no top-nav block, no
  // guard. IT IS NOT FOOTER-LINKED, and this line said it was until 2026-09-18:
  // its real inbound links are the About page's covenant band and the First
  // Hundred roll, both of which name it in prose. Lazy route; the chair read is
  // fail-closed
  // (components/founders/FoundersHallPage.jsx). The PATH stays /founders on
  // purpose — the page's design changed, its address did not, so every link and
  // index entry already in the world still lands.
  { view: 'founders',              path: '/founders',              title: 'The Founders’ Hall' },
  // The First Hundred: the founding-cohort honor roll (an unpriced acknowledgment of
  // early members, distinct from the Founder chairs, which are given and never sold).
  // Public + indexable, no top-nav block, no guard. LINKED FROM THE FOUNDERS' HALL
  // since 2026-09-18 — the cross-link ran one way (this page named the Hall, the Hall
  // said nothing back), so the roll had no inbound link outside this table. Lazy
  // route; renders only the committed opted-in roll.
  { view: 'first-hundred',         path: '/first-hundred',         title: 'The First Hundred' },
  // The public roadmap: rendered only from the committed vNext ledger. Public +
  // indexable, no top-nav block, no guard. FOOTER-LINKED as of 2026-09-18
  // (LegalRibbonRow, key footer.roadmap); before that it had no inbound link
  // outside this table. Lazy route.
  { view: 'roadmap',               path: '/roadmap',               title: 'Roadmap' },
  // Legal / trust pages. Public + indexable (no nav block — they live in the
  // footer, not the top nav; no guard — anyone can read them). Content is
  // derived from the actual product behavior (see components/legal/*).
  { view: 'terms',                 path: '/terms',                 title: 'Terms of service' },
  { view: 'privacy',               path: '/privacy',               title: 'Privacy policy' },
  { view: 'refunds',               path: '/refunds',               title: 'Refunds' },
  // K1 (POP-UPS 7, unit (5)): feedback and support, a page where it was a corner panel. Linked from the footer's
  // "Feedback & support"; titled by its heading. Noindex (seo.js): a form, no content of its own to index.
  { view: 'feedback',              path: '/feedback',              title: 'Support' },
  // The search of the whole site (the owner, 2026-12-25), linked from the footer. Noindex (seo.js): its words stand on other pages.
  { view: 'search',                path: '/search',                title: 'Search' },
  // RETIRED (the words rulings, RULED-4 1.2): the Portability Covenant and the
  // Contradiction Bounty pages are gone. The paths stay so an old link lands:
  // redirectForView forwards /covenant to the Privacy page (export and deletion)
  // and /bounty to About (its close carries the bounty's one sentence). Each title
  // is its destination's, for the one pre-redirect frame.
  { view: 'covenant',              path: '/covenant',              title: 'Privacy policy' },
  { view: 'bounty',                path: '/bounty',                title: 'About' },
  // V-18 — the DM Screen: an at-the-table DM tool (letter + dossier +
  // ledger + auspice) with a player-safe face. Reads the active settlement/
  // campaign; degrades to a placeholder when nothing is open. Noindex app tool
  // (in NOINDEX_VIEWS: seo.js + generate-sitemap.mjs), no guard — noindex because
  // it has no stable content of its own to index, NOT because it is internal. It
  // is a real DM-facing surface, and the Practical Guide's navigation reference
  // has linked it since 2026-09-18 (it had no inbound link before that).
  { view: 'screen',                path: '/screen',                title: 'DM Screen' },
  // The dedicated competitor pages were deleted; App's redirect effect bounces
  // every `compare*` view to the "How We Compare" section of What this Is
  // (`/about/what-this-is#how-we-compare` — the About split moved the
  // positioning ladder to the conceptual page; see aboutMapping.js). The path
  // entries stay so old/SEO links still resolve instead of 404ing, but the
  // titles are retired to the destination ('About') so the one-frame
  // pre-redirect document.title matches where the GM lands — no flash of a
  // named-competitor title for a page that no longer exists.
  { view: 'compare',               path: '/compare',               title: 'About' },
  { view: 'compare-chatgpt',       path: '/compare/chatgpt',       title: 'About' },
  { view: 'compare-worldographer', path: '/compare/worldographer', title: 'About' },
  { view: 'compare-kanka',         path: '/compare/kanka',         title: 'About' },
  // Titled by its function: its heading, "Welcome back", is a greeting, not a name (P30).
  { view: 'signin',                path: '/signin',                title: 'Sign in',             feedback: false },
  { view: 'register',              path: '/register',              title: 'Create account', feedback: false },
  { view: 'reset-password',        path: '/reset-password',        title: 'Reset password', feedback: false },
  // The recovery-link landing: completes a forgot-password reset. The auth-
  // recovery edge function redirects its emailed link here; the page detects the
  // recovery session and shows the set-new-password form.
  { view: 'set-new-password',      path: '/set-new-password',      title: 'Set a new password',  feedback: false },
  { view: 'verify-email',          path: '/verify-email',          title: 'Confirm your email',   feedback: false },
  // Titled as it opens, while the link is checked; the page names "Email confirmed"
  // through lib/seo.js setViewStateTitle once it is (P30).
  { view: 'confirm-email',         path: '/confirm-email',         title: 'Confirm your email',   feedback: false },
  { view: 'dossier-success',       path: '/checkout/success',      title: 'Confirming your purchase…', feedback: false },
]);

// Param routes — matched after exact paths, IN ORDER. Each declares a matcher
// regex and a builder that turns the capture groups into a params object.
//
// The gallery FACET HUBS (GALLERY-2 phase 2; manifest src/lib/galleryHubs.js)
// must precede the dossier slug route: /gallery/at-war and /gallery/most-alive
// would otherwise match the slug pattern. Unknown hub values still resolve to
// the gallery view — GalleryHubPage renders its own not-found state.
const PARAM_ROUTES = Object.freeze([
  { view: 'settlements', re: /^\/settlements\/([^/]+)$/, build: m => ({ id: decodeURIComponent(m[1]) }) },
  // "PREVIEW AS READER" ON THE SETTLEMENT'S OWN PAGE (EDIT PAGE 6, (V7)): the settlement's own address with /preview after it.
  { view: 'settlements', re: /^\/settlements\/([^/]+)\/preview$/, build: m => ({ id: decodeURIComponent(m[1]), preview: true }) },
  // A VERSION'S PREVIEW (VERSIONS): the same way, with /version after it; which version is not in the address.
  { view: 'settlements', re: /^\/settlements\/([^/]+)\/version$/, build: m => ({ id: decodeURIComponent(m[1]), version: true }) },
  // Per-ENTRY Compendium routes (V-19 the long tail): /compendium/<entry-id>
  // (kebab-case ids like `tier-thorp`, `arch-plague-of-beasts`, `deity-…`). The
  // exact `/compendium` overview is matched first (PATH_TO_ROUTE); this fans the
  // 289 named entries into their own indexable path routes. The sitemap +
  // prerender enumerate the ids from the committed compendium index, so this ONE
  // pattern carries the whole tail without a 289-line eager route table.
  // The Compendium SECTION pages (the owner, 2026-11-10: each landing box opens its
  // own page). Their slugs are RESERVED (lib/compendiumSections.js) and matched
  // BEFORE the per-entry pattern below, which would otherwise swallow them.
  { view: 'compendium', re: new RegExp(`^/compendium/(${COMPENDIUM_SECTION_SLUGS.join('|')})$`), build: m => ({ section: m[1] }) },
  { view: 'compendium', re: /^\/compendium\/([a-z0-9][a-z0-9-]*)$/, build: m => ({ entry: m[1] }) },
  { view: 'gallery', re: /^\/gallery\/(terrain|tier)\/([a-z0-9_-]+)$/, build: m => ({ hub: { facet: m[1], value: m[2] } }) },
  { view: 'gallery', re: /^\/gallery\/(at-war|most-alive)$/, build: m => ({ hub: { facet: m[1] } }) },
  // A PERSON'S SETTLEMENTS (MAKERS 1, (a)): /gallery/by/<public name>, before the settlement's own address. The name as
  // typed; one that breaks the public name's rule (isPublicName) is a name not found, never sent to the server.
  { view: 'gallery', re: /^\/gallery\/by\/([^/]+)$/, build: m => ({ maker: m[1] }) },
  { view: 'gallery', re: /^\/gallery\/([^/]+)$/, build: m => ({ slug: decodeURIComponent(m[1]) }) },
]);

// Old view ids that have since been renamed map here (old → new). The single
// forward-compat seam so a rename only edits one place instead of hunting
// through email templates and old links.
//
// UX Phase 4: the World Map moved INTO the Realm hub. A legacy `?view=map`
// link now resolves straight to `realm` (the Map sub-tab is the Realm's
// default body). The `/map` PATH still resolves to the `map` view in ROUTES,
// which App's redirect effect bounces to `realm` — so both legacy seams land
// in the same place without a 404.
const LEGACY_VIEW_ALIASES = Object.freeze({
  map: 'realm',
});

// Old PATHS that have since been renamed map here (old → new canonical path). An old
// link resolves to the new path's view with `legacy: true`, so App's canonical-URL
// upgrade rewrites the address to the new path (its query kept). "Create" became
// "Forge" by the owner's word (2026-12-16: "so the url should also be /forge instead
// of /create"); /create still lands.
const LEGACY_PATH_ALIASES = Object.freeze({
  '/create': '/forge',
});

// ── Fast lookups (built once) ───────────────────────────────────────────────
const VIEW_TO_ROUTE = Object.freeze(
  ROUTES.reduce((acc, r) => { acc[r.view] = r; return acc; }, /** @type {Record<string, typeof ROUTES[number]>} */ ({})),
);
const PATH_TO_ROUTE = Object.freeze(
  ROUTES.reduce((acc, r) => { acc[r.path] = r; return acc; }, /** @type {Record<string, typeof ROUTES[number]>} */ ({})),
);

/**
 * The primary top-nav destinations, derived from the ROUTES `nav` metadata and
 * sorted by `nav.order`. The single source of truth for App's nav bar — a new
 * nav tab is added by giving its ROUTES entry a `nav` block, not by editing a
 * parallel array in App.jsx (which historically drifted out of sync).
 * @type {ReadonlyArray<{ id: string, label: string, order: number }>}
 */
export const NAV = Object.freeze(
  ROUTES
    .filter(r => r.nav)
    .map(r => ({ id: r.view, label: r.nav.label, order: r.nav.order }))
    .sort((a, b) => a.order - b.order),
);

/**
 * THE CREATE FLOW — which destination each nav tab FEEDS. Create feeds the
 * Library (a forged settlement is kept there); the Library feeds the Realm (a
 * kept settlement is placed on the map). This is nav metadata, so it lives
 * beside NAV rather than inside the chrome that draws it — one place declares
 * the sequence, every surface reads it.
 *
 * THE ADJACENCY GUARD (why this is a relation, not an ordering): the chrome
 * draws its flow mark ONLY when the successor named here is the tab actually
 * rendered next ON THAT SURFACE. On the TABLET bar (640 to 1023 px) that is
 * Create · Library · Realm, so both marks draw. On the PHONE the Realm is not a
 * destination at all (§934.26, `barNav` below), so Library's successor there is
 * Compendium and the second mark correctly does not draw — the guard handles the
 * owner's order with no edit, which is why it is written as a relation. An arrow
 * pointing at the wrong neighbour teaches a false lesson about where the work
 * goes, and a hairline after the working pair takes its place. The painted arrow
 * header (1024 px and up) draws no flow mark: its words are the owner's painting,
 * and NAV's order is pinned to the painted order instead
 * (tests/components/arrowGeometry.test.js). See components/nav/NavFlowArrow.jsx.
 * @type {Readonly<Record<string, string>>}
 */
export const NAV_FLOW = Object.freeze({
  generate: 'settlements',
  settlements: 'realm',
});

/**
 * ⛔ WHAT THE PHONE'S BAR LEAVES OUT (the owner, ODQ §934.26: "I would remove the realm
 * from the phone. No realm view for phone but it can be viewed on a tablet").
 *
 * The Realm is a desktop map-editing canvas. Below the estate's mobile breakpoint it is
 * not a destination at all — no seat in the bar, no plate in the header — and /realm
 * answers with an honest notice instead (components/map/RealmPhoneNotice.jsx). From the
 * breakpoint up (tablet, then desktop) it is a first-class destination again.
 *
 * SIGN IN IS NOT LISTED HERE AND CANNOT BE: the owner's order says the bar filters "Realm
 * and Sign In", and Sign In is filtered BY CONSTRUCTION — it is an auth route with no
 * `nav` block, so it never enters NAV in the first place. The walker asserts that rather
 * than trusting this comment (tests/lint/phoneBarOrder.walker.test.js).
 * @type {ReadonlyArray<string>}
 */
export const PHONE_NAV_EXCLUDED = Object.freeze(['realm']);

/**
 * ⭐ THE BOTTOM BAR'S DESTINATIONS, FROM THE ONE ORDER THERE IS.
 *
 * The owner's §934.26 ADDENDUM: "i swap compendium before gallery because that is also
 * how it is on the desktop arrow" — one order everywhere, built from ONE constant so the
 * painted header and the phone bar cannot drift. That constant is NAV (above), which is
 * itself derived from the ROUTES table's `nav.order` and is what the painting's hit
 * regions are pinned to (tests/components/arrowGeometry.test.js).
 *
 * ⛔ THIS REPLACED AN EXPLICIT PRIORITY ARRAY IN App.jsx. `MOBILE_NAV_PRIORITY` named
 * five or six ids in a hand-kept order and sliced them; it existed so that About, and
 * only About, was the seat evicted at the five-seat cap. With the Realm off the phone
 * there is nothing to evict — five destinations for five seats — so the eviction device
 * and the second order it carried both go, and the drift they made possible goes with
 * them. Its one visible consequence is declared: the TABLET's bar now reads Compendium
 * before Gallery, as the painting does, where the retired priority array had them the
 * other way round.
 *
 * @param {boolean} phone true below the estate's mobile breakpoint (useIsMobile()).
 * @returns {ReadonlyArray<{ id: string, label: string, order: number }>}
 */
export function barNav(phone) {
  return phone ? NAV.filter((item) => !PHONE_NAV_EXCLUDED.includes(item.id)) : NAV;
}

/** True if `view` is a declared view id. */
export function isKnownView(view) {
  return Object.prototype.hasOwnProperty.call(VIEW_TO_ROUTE, view);
}

function normalizeLegacyView(v) {
  return LEGACY_VIEW_ALIASES[v] || v;
}

/** The public name's rule (migration 075): letters, digits and the underscore, 3 to 24 long. */
const PUBLIC_NAME = /^[A-Za-z0-9_]{3,24}$/;

/** True when `name` keeps the public name's rule; a name that breaks it is a name not found (MAKERS 1, (a)). */
export function isPublicName(name) {
  return typeof name === 'string' && PUBLIC_NAME.test(name);
}

/** The account's Messages opened at a new message to this public name (MESSAGES 3): the name is filled in, nothing is sent. @param {string} name */
export const writeToPath = (name) => `/account?section=messages&to=${encodeURIComponent(name)}`;

/**
 * view (+ optional params) → canonical path string. Unknown views fall
 * back to the default (/forge) rather than producing a broken URL.
 */
export function viewToPath(view, params) {
  // A person's settlements by their public name (MAKERS 1, (a)).
  if (params && params.maker && view === 'gallery') {
    return `/gallery/by/${encodeURIComponent(params.maker)}`;
  }
  if (params && params.slug && view === 'gallery') {
    return `/gallery/${encodeURIComponent(params.slug)}`;
  }
  // Facet-hub URLs (GALLERY-2 phase 2): /gallery/<facet>[/<value>].
  if (params && params.hub && params.hub.facet && view === 'gallery') {
    const { facet, value } = params.hub;
    return value
      ? `/gallery/${encodeURIComponent(facet)}/${encodeURIComponent(value)}`
      : `/gallery/${encodeURIComponent(facet)}`;
  }
  if (params && params.id && view === 'settlements') {
    if (params.preview === true) return `/settlements/${encodeURIComponent(params.id)}/preview`; // EDIT PAGE 6, (V7)
    if (params.version === true) return `/settlements/${encodeURIComponent(params.id)}/version`;
    return `/settlements/${encodeURIComponent(params.id)}`;
  }
  // A Compendium section page (/compendium/<section-slug>).
  if (params && params.section && view === 'compendium') {
    return `/compendium/${encodeURIComponent(params.section)}`;
  }
  // Per-entry Compendium path (V-19 long tail).
  if (params && params.entry && view === 'compendium') {
    return `/compendium/${encodeURIComponent(params.entry)}`;
  }
  const r = VIEW_TO_ROUTE[view];
  return r ? r.path : VIEW_TO_ROUTE[DEFAULT_VIEW].path;
}

/**
 * Resolve a location string (a bare path, "path?query#hash", or a full
 * href) to { view, params, notFound?, legacy? }.
 */
export function resolveLocation(location) {
  let url;
  try {
    // Base host lets us parse a bare path like "/forge?x=1#h".
    url = new URL(String(location ?? '/'), 'http://localhost');
  } catch {
    return { view: DEFAULT_VIEW, params: {}, notFound: true };
  }

  // 1. Legacy ?view= (back-compat for already-sent links).
  const legacy = url.searchParams.get('view');
  if (legacy) {
    const v = normalizeLegacyView(legacy);
    if (isKnownView(v) && !windowClosed(v)) {
      const params = {};
      const slug = url.searchParams.get('slug');
      if (slug) params.slug = slug;
      if (v === 'account') {
        const section = url.searchParams.get('section');
        const message = url.searchParams.get('message');
        const to = url.searchParams.get('to');
        if (section) params.section = section;
        if (message) params.message = message;
        if (isPublicName(to)) params.to = to;
      }
      return { view: v, params, legacy: true };
    }
  }

  // 2 + 3. Path.
  let path = url.pathname.replace(/\/+$/, '');
  if (path === '') path = '/';

  if (path === '/') return { view: DEFAULT_VIEW, params: {} };

  const renamed = LEGACY_PATH_ALIASES[path];
  if (renamed && PATH_TO_ROUTE[renamed]) return { view: PATH_TO_ROUTE[renamed].view, params: {}, legacy: true };

  const exact = PATH_TO_ROUTE[path];
  if (exact && !windowClosed(exact.view)) {
    const params = {};
    // Account subsections are real deep links: preserve their query state so
    // Back/Forward and links from email/client chrome resolve to one panel.
    if (exact.view === 'account') {
      const section = url.searchParams.get('section');
      const message = url.searchParams.get('message');
      const to = url.searchParams.get('to');
      if (section) params.section = section;
      if (message) params.message = message;
      if (isPublicName(to)) params.to = to;
    }
    return { view: exact.view, params };
  }

  for (const pr of PARAM_ROUTES) {
    const m = path.match(pr.re);
    if (m) return { view: pr.view, params: pr.build(m) };
  }

  return { view: DEFAULT_VIEW, params: {}, notFound: true };
}

/**
 * Per-route document title. Create is titled by its heading like every other page
 * (P30, 2026-12-06: it was the bare site name); an unknown view gets SITE_NAME, and so
 * does the landing, whose title is the site's name alone (X-3 4 (a) (iii), 2026-12-15).
 */
export function titleForView(view) {
  if (view === NOT_FOUND_VIEW) return `${NOT_FOUND_TITLE} · ${SITE_NAME}`;
  const r = VIEW_TO_ROUTE[view];
  if (!r || r.title === SITE_NAME) return SITE_NAME;
  return `${r.title} · ${SITE_NAME}`;
}

/**
 * The route's own SHORT label — the table's `title` without the site suffix that
 * `titleForView` composes for the document head.
 *
 * ⛔ IT EXISTS SO A SENTENCE CAN NAME A PAGE WITHOUT TYPING ITS NAME (REVIEW-P F10).
 * The sign-in surface tells a bounced visitor which page is waiting for them, and the
 * only honest source for that word is the routing table the guard itself reads: a
 * hand-typed "your account" would go stale the day a route is renamed, and
 * `titleForView` is the wrong shape there ("Account · SettlementForge" mid-sentence).
 * `undefined` for an unknown view, so a caller must decide what to do about it rather
 * than printing a raw view id at a reader.
 *
 * @param {string} view
 * @returns {string|undefined}
 */
export function routeLabelForView(view) {
  return VIEW_TO_ROUTE[view] ? VIEW_TO_ROUTE[view].title : undefined;
}

/** Guard requirement for a view ('auth' | 'elevated' | undefined). */
export function guardForView(view) {
  return VIEW_TO_ROUTE[view] ? VIEW_TO_ROUTE[view].guard : undefined;
}

/**
 * Whether route chrome may show the global floating support affordance.
 *
 * Auth, recovery, and purchase-completion routes opt out in the canonical
 * route table so App does not maintain a parallel list that can drift.
 */
export function allowsFloatingFeedback(view) {
  return VIEW_TO_ROUTE[view]?.feedback !== false;
}

/**
 * DEMOTED DESTINATIONS — where a retired view forwards.
 *
 * The route entries for these stay in ROUTES so their URLs still resolve (old
 * links, SEO, already-sent email) instead of 404ing; this function is the one
 * place that says where each one now lands, and App's redirect effect performs
 * it. Keeping the decision here rather than in the shell means the routing table
 * and the forwarding rules read as one thing.
 *
 *   - workshop  → the Workshop was removed; its work happens on Create.
 *   - map       → the World Map moved INTO the Realm hub.
 *   - about     → the parent path lands on the split's default page (design §4).
 *   - howto     → the pre-split About page. Its ONLY real deep-link grammar was
 *                 `?tab=<id>`, so the tab is translated to the anchor of whichever
 *                 section absorbed it (lib/aboutMapping.js is the single writer —
 *                 the rendered section ids come from the same manifest, so the
 *                 redirect and the anchors cannot drift apart).
 *   - compare*  → the retired competitor pages; the positioning ladder now lives
 *                 in the What this Is page's "How We Compare" section.
 *   - covenant  → the retired Portability Covenant; the Privacy page states export
 *                 and deletion (RULED-4 1.2).
 *   - bounty    → the retired Contradiction Bounty; About's close carries its line.
 *   - screen    → the DM Screen is HIDDEN FOR RELEASE (CURES LOOK B 3, unit (63); the chair's ruling of 11:18 UTC on
 *                 2026-12-16 on the owner's question, his to strike): its address leads to the Library, where its one
 *                 line sent the reader. Its route entry and its code stay, so lifting this line restores it.
 *
 * @param {string} view              the resolved view id
 * @param {string} [search]          the current location.search (for `howto`)
 * @returns {{ view: string, hash: string }|null}  null when nothing to do
 */
export function redirectForView(view, search = '') {
  if (view === 'workshop') return { view: DEFAULT_VIEW, hash: '' };
  if (view === 'map') return { view: 'realm', hash: '' };
  if (view === 'about') return { view: ABOUT_WHAT_VIEW, hash: '' };
  if (view === 'howto') return destinationForLegacySearch(search);
  if (view.startsWith('compare')) return destinationForLegacyTab('compare');
  if (view === 'covenant') return { view: 'privacy', hash: '' };
  if (view === 'bounty') return { view: ABOUT_WHAT_VIEW, hash: '' };
  if (view === 'screen') return { view: 'settlements', hash: '' };
  return null;
}

/**
 * THE THREE SIGN-IN ADDRESSES (SITE-PAGE SIGNIN 12, step 3; the owner's pick of 2026-12-09: the pop-up is the one
 * container for signing in, creating an account and asking for a reset). Each address stays valid, keeps its title, and
 * opens the pop-up over the landing in the form named here (AuthPanel's modes).
 * @type {Readonly<Record<string, 'signin'|'signup'|'reset'>>}
 */
export const SIGNIN_ADDRESS_MODE = Object.freeze({ signin: 'signin', register: 'signup', 'reset-password': 'reset' });

/**
 * True if `path` is a safe internal destination for a post-auth redirect
 * (the `?next=` param). Blocks protocol-relative (//evil.com) and absolute
 * (http://…) URLs so the redirect can't be used as an open redirect.
 * SIGNIN 18: and a link this refuses lands where a refused link lands, never on the error screen.
 * SIGNIN 19: and a path not already in its plainest form is refused, so this check alone keeps a person on this site.
 */
export function isSafeNextPath(path) {
  return (
    typeof path === 'string' &&
    path.startsWith('/') &&
    !path.startsWith('//') &&
    !path.startsWith('/\\') &&
    ![...path].some((ch) => ch.charCodeAt(0) < 0x20 || ch.charCodeAt(0) === 0x7f) &&
    !/^[^?#]*?(?:[\\/](?:\.|%2e){1,2}(?=[\\/?#]|$)|[^?#][\\/]{2})/i.test(path)
  );
}

/**
 * WHAT A SIGN-IN SERVICE, OR AN EMAILED LINK, REFUSED (NEW WORDS 13, row 892). The refusal comes back in the address, in its
 * query or its hash. 'expired': an emailed link that no longer works. 'refused': anything else. The service's own words are
 * never printed; each page that a return can land on has its own line.
 * @param {{ search?: string, hash?: string } | null} [at]
 * @returns {'expired' | 'refused' | null}
 */
export function authReturnRefusal(at = typeof window === 'undefined' ? null : window.location) {
  if (!at) return null;
  const read = [new URLSearchParams(at.search || ''), new URLSearchParams(String(at.hash || '').replace(/^#/, ''))];
  const has = (/** @type {string} */ name) => read.map((p) => p.get(name)).find(Boolean) || '';
  if (!has('error') && !has('error_code') && !has('error_description')) return null;
  return has('error_code') === 'otp_expired' ? 'expired' : 'refused';
}
