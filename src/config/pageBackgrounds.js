/**
 * config/pageBackgrounds.js — which painted background each page shows.
 *
 * Files live at public/backgrounds/<name>.{jpg,webp}. Each painting ships in
 * two formats: the original JPEG and a smaller WebP twin built by
 * scripts/optimize-backgrounds.mjs (~23% off the ~4 MB set). This module maps
 * view ids + generation modes to image URLs AND picks the best format the
 * running engine supports — the legibility overlays live in src/index.css (so
 * no raw colors leak into JS and trip the visual-budget lint). Components set
 * the URL via the `--page-bg` / `--card-bg` CSS custom properties.
 *
 * Mechanic:
 *   - Each top-level view gets its own page painting.
 *   - On the Create page (view 'generate'), the three mode cards show a
 *     scaled-down settlement scene (basic→thorpe, advanced→village,
 *     custom→city). Choosing a mode blows that scene up into the full
 *     background for the wizard AND the resulting dossier output, until
 *     the user navigates to a different top-level page.
 *
 * Disciplined backgrounds (P5 / P12): a painting earns its place on every page,
 * but a working/reading surface must never be scanned through texture. So the
 * CLEAN_VIEWS paint BELOW a flat-cream header band (`.page-painted`, art-
 * directed by SCRIM_PROFILES); `home` is the OPPOSITE polarity — a dark ink
 * hero (`.hero-dark`) that its own component owns, so it paints nothing at the
 * page level.
 */

const BASE = '/backgrounds';

// ── WebP capability probe ──────────────────────────────────────────────────
// We pick ONE format per engine up front so only one file is ever fetched (no
// double-download) and the CSS background + its <link rel="preload"> always
// agree. The probe is a synchronous canvas encode test, cached after first
// use: document.createElement('canvas').toDataURL('image/webp') returns a
// `data:image/webp` URI only where the engine can ENCODE WebP — which implies
// it can decode it. No network, no flash. Trade-off: Safari <17 decodes WebP
// but can't encode it, so it false-negatives to the (still-shipped) JPEG —
// correct and safe, just not the byte win. In non-DOM contexts (SSR, the
// vitest node env) there's no canvas, so we also fall back to JPEG.
let _bgExt = null;
function bgExt() {
  if (_bgExt === null) {
    _bgExt = 'jpg';
    try {
      if (typeof document !== 'undefined' && document.createElement) {
        const canvas = document.createElement('canvas');
        if (canvas && canvas.toDataURL
          && canvas.toDataURL('image/webp').startsWith('data:image/webp')) {
          _bgExt = 'webp';
        }
      }
    } catch {
      _bgExt = 'jpg';
    }
  }
  return _bgExt;
}

/** MIME type matching the chosen background format (for <link rel="preload">). */
function bgMime() {
  return bgExt() === 'webp' ? 'image/webp' : 'image/jpeg';
}

/** Bare URL (no `url(...)`) for a background basename, in the best format. */
export function backgroundHref(name) {
  return `${BASE}/${name}.${bgExt()}`;
}

/**
 * The best extension this engine can decode, for a .webp/<fallback> twin pair
 * shipped OUTSIDE public/backgrounds — today the landing's realm photograph
 * (public/landing-maps/realm-cnocby.{webp,png}, ODQ §934.32 addendum).
 *
 * ⛔ IT REUSES THE PROBE ABOVE, AND THAT IS THE WHOLE POINT. The alternative for
 * a CSS background is a comma-separated `url(webp), url(png)` list, which is NOT
 * a fallback: CSS LAYERS background images, so a capable engine would fetch and
 * composite BOTH twins — more bytes to the engines the twin exists to save them
 * for. One probe, one cached answer, one file, exactly as the paintings do it.
 *
 * @param {string} [fallback] the non-WebP extension of the pair ('jpg', 'png')
 * @returns {string}
 */
export function preferredImageExt(fallback = 'jpg') {
  return bgExt() === 'webp' ? 'webp' : fallback;
}

/** view id → background image basename. */
export const PAGE_BACKGROUNDS = Object.freeze({
  generate:           'create',
  settlements:        'settlements',
  // The world-map surface is the 'realm' view now (routes.js — `/map` redirects
  // to `/realm`). Key both: 'realm' for the live view, 'map' for the brief
  // pre-redirect frame at `/map`.
  realm:              'world-map',
  map:                'world-map',
  compendium:         'compendium',
  // THE ABOUT FAMILY (docs/DESIGN_ABOUT_PAGES.md): the split's two pages share
  // the About painting; `howto` keeps its key for the one pre-redirect frame.
  'about-what-this-is': 'about',
  'about-guide':      'about',
  howto:              'about',      // retired pre-split About page (redirects)
  'not-found':        'about',      // the page not found stands on About's painting (NOT FOUND 1, unit (n1))
  gallery:            'gallery',
  pricing:            'pricing',
  account:            'account',
  admin:              'account',
  'dossier-success':  'create',
  'verify-email':     'create',
});

/** generation mode → settlement scene (card thumbnail + blown-up flow bg). */
export const MODE_BACKGROUNDS = Object.freeze({
  basic:    'thorpe',
  advanced: 'village',
  custom:   'city',
});

/**
 * Clean views paint BELOW a flat-cream header band: the page header
 * (eyebrow / title / subtitle) sits on solid cream, which then fades into the
 * per-image painting that fills the content region. The cards stay opaque, so
 * every dense reading surface keeps its calm parchment.
 *
 * `home` is special: its hero band carries the OPPOSITE polarity (a dark ink
 * scrim, .hero-dark) rather than the cream page treatment, so it paints nothing
 * at the page level.
 */
export const CLEAN_VIEWS = Object.freeze(new Set([
  'home',         // marketing landing — its hero band carries the dark scrim
  'settlements',  // Library
  'compendium',
  'gallery',
  'pricing',
  'account',
  'admin',
  'about-what-this-is',  // About — What this Is
  'about-guide',         // About — Practical Guide
  'howto',        // retired pre-split About page (one pre-redirect frame)
  'not-found',    // the page not found, on About's painting (NOT FOUND 1, unit (n1))
  'terms',        // legal — flat reading surfaces
  'privacy',
  'refunds',
  'feedback',     // K1 (POP-UPS 7): feedback and support, a page; the legal pages' ground
  'search',       // the search of the whole site; the legal pages' ground
]));

/**
 * view id → scrim profile (art-direction class). Drives index.css
 * `.page-painted.scrim-<profile>`. PROFILES, not colors, live here — the
 * colors are all in index.css so no raw color leaks into JS (visual-budget
 * lint). Profiles come from the per-image art-direction assessment:
 *   - busy: edge-to-edge clutter, no calm region → strongest cream scrim.
 *   - dark: uniformly dark image → cream scrim reads naturally, show more.
 *   - calm: a light calm region where cream-on-light fails → hold cream high.
 */
export const SCRIM_PROFILES = Object.freeze({
  settlements: 'busy',   // settlements.jpg — busy edge-to-edge
  gallery:     'busy',   // gallery.jpg     — busy edge-to-edge
  compendium:  'dark',   // compendium.jpg  — uniformly dark
  pricing:     'calm',   // pricing.jpg     — light calm region
  account:     'calm',   // account.jpg
  admin:       'calm',   // shares account.jpg
  'about-what-this-is': 'calm',   // about.jpg — light calm region
  'about-guide':        'calm',
  howto:       'calm',   // about.jpg       — light calm region
  'not-found': 'calm',   // about.jpg, as About (NOT FOUND 1, unit (n1))
  terms:       'calm',   // legal pages share the About painting family
  privacy:     'calm',
  refunds:     'calm',
  feedback:    'calm',   // K1 (POP-UPS 7): as the legal pages
  search:      'calm',   // as the legal pages
});

/**
 * THE WASH: the ground of a rebuilt page (the owner's rulings U-9, U-11; the sixteenth chair's W-63, W-70,
 * W-107 (1); the seventeenth chair's T-25). The page keeps its own painting under ONE even veil of the paper's
 * own tone (its strength is one named value in src/styles/siteWash.css), and that tone rises to flat paper
 * under the content along an uneven outline seeded by the page's name. Which views stand on it is said HERE,
 * never found by a selector that looks inside the page.
 *
 * WASH_NAMES is the ONE list of outline names: scripts/generate-wash-outlines.mjs writes
 * src/styles/wash/wash-<name>.css for each (`--check` fails on any drift; tests/build/washOutlines.test.js).
 * A page lane adds its own name here with its page, then runs the generator.
 * `home` is no view's ground: Home's lower part lays each cream scene on one sheet of paper cut by it (CURES LOOK 4, (h1)(a)).
 * `forging` is no view's ground: the forging screen's paper over the journey film (generate/PipelineReveal.jsx; the
 * twenty-second chair's Y-22 and Y-23), its edge tighter by settings of its own in the generator.
 */
export const WASH_NAMES = Object.freeze(['terms', 'privacy', 'signin', 'first-hundred', 'about', 'roadmap', 'guide', 'create', 'dossier', 'pricing', 'compendium', 'gallery', 'library', 'account', 'home', 'forging']);

/** The widths of a sheet: the grammar's reading 666 px box and working 1040 px box, and `dossier`, a settlement's page,
 *  whose paper is the dossier's own and whose box is its host's (styles/siteWash.css, section 6). */
export const WASH_WIDTHS = Object.freeze(['reading', 'working', 'dossier']);

/*
 * THE RULE FOR NARROW AND WIDE (the owner, 2026-12-19: "I would ask that you set consistent rules on what pages get narrow
 * layout/format vs wide"; the twenty-third chair's rule, Z-14 point 5). Each row of VIEW_GROUNDS below takes its width by it.
 * (a) NARROW, `reading`: a page that is READ: one column of words, one form, one entry, one roll of names.
 * (b) WIDE, `working`: a page WORKED ON OR LOOKED ACROSS: cards in a grid, a table of several columns, a tool with a panel beside it.
 * (c) THE TEST: at desk width, does anything on the page need to stand side by side? Yes, wide; no, narrow.
 * (d) A wide paper is filled side to side; narrow text never stands on wide paper.
 * (e) One page, one width, top to foot, never by how much stands on it. (f) All pages of one kind take one width.
 * (g) A settlement's page keeps its own width (`dossier`), the landing its own; at a phone's width the two are the same.
 * Held on the site at 1,440 by e2e/page-widths-rule.spec.js.
 */

/**
 * view id -> { wash: a name in WASH_NAMES, width: 'reading' | 'working' } (the whole view), or, for a view that
 * renders more than one page, { pages: { <page>: { wash, width }, ... } }: the pages it names take the wash and
 * every other page of the view keeps today's ground (the page's name is viewPage's, below). A view not listed keeps
 * TODAY'S ground, byte for byte (tests/config/viewGrounds.test.js and viewPages.test.js hold that). App.jsx gives the
 * painted wrapper of a page on the wash the class `page-wash` and the attributes `data-wash` and `data-sheet`.
 */
const DOSSIER = Object.freeze({ wash: 'dossier', width: 'dossier' });
export const VIEW_GROUNDS = Object.freeze({
  terms: Object.freeze({ wash: 'terms', width: 'reading' }), // narrow: one column
  refunds: Object.freeze({ wash: 'terms', width: 'reading' }), // narrow: one column
  feedback: Object.freeze({ wash: 'terms', width: 'reading' }), // narrow: one form (K1, POP-UPS 7)
  search: Object.freeze({ wash: 'terms', width: 'working' }), // wide: the pages side by side, a result's name beside its line
  privacy: Object.freeze({ wash: 'privacy', width: 'reading' }), // narrow: one column
  // /signin, /register and /reset-password left this list with SITE-PAGE SIGNIN 12, step 3: they draw the landing under
  // the sign-in pop-up, and App resolves their ground as the landing's (`home`). The mail pages keep the sign-in wash.
  'set-new-password': Object.freeze({ wash: 'signin', width: 'reading' }), // narrow: one form
  'verify-email': Object.freeze({ wash: 'signin', width: 'reading' }), // narrow: one form
  'confirm-email': Object.freeze({ wash: 'signin', width: 'reading' }), // narrow: one form
  'first-hundred': Object.freeze({ wash: 'first-hundred', width: 'reading' }), // narrow: one roll
  // The Founders' Hall (CURES LOOK B 3, unit (60), the owner's word "The founders hall needs to be redesigned"): on the
  // house's paper over its painting, as its sister roll stands, under that roll's outline (no new outline generated).
  founders: Object.freeze({ wash: 'first-hundred', width: 'reading' }), // narrow: one roll
  'about-what-this-is': Object.freeze({ wash: 'about', width: 'reading' }), // narrow: one column
  // The page not found (NOT FOUND 1, unit (n1)): About's paper outline at the reading width.
  'not-found': Object.freeze({ wash: 'about', width: 'reading' }), // narrow: one column
  roadmap: Object.freeze({ wash: 'roadmap', width: 'reading' }), // narrow: one column
  'about-guide': Object.freeze({ wash: 'guide', width: 'reading' }), // narrow: one column
  // Create's pages, BY THEIR PAGES (site-ground STATE, "HOW A VIEW LISTS ITS PAGES" item 7): the two forms, `basic`
  // and `advanced`, stand on the wash; and `first`, the first screen (no mode, no settlement), takes the paper ground
  // like the forms (the owner's ruling of 2026-12-09 on the pictures, SITE-PAGE CREATE FIRST 4). `settlement` (the
  // wait and a made settlement) keeps today's ground; the painting under a form stays the mode's scene.
  generate: Object.freeze({ pages: Object.freeze({
    first: Object.freeze({ wash: 'create', width: 'working' }), // wide: cards side by side
    basic: Object.freeze({ wash: 'create', width: 'working' }), // wide: fields in columns
    advanced: Object.freeze({ wash: 'create', width: 'working' }), // wide: fields in columns
    settlement: DOSSIER,
  }) }),
  // A SETTLEMENT'S PAGE (DOSSIER GROUND 1, the twentieth chair's T-30): every page that shows a dossier, the made
  // settlement above, a saved one, and the public frame (a shared page and the players' link).
  // The Library's shelf (LIBRARY SHEET 1; the twenty-first chair's X-5 point 2 (i)): one sheet at the working width.
  settlements: Object.freeze({ pages: Object.freeze({
    list: Object.freeze({ wash: 'library', width: 'working' }), // wide: a grid of cards
    settlement: DOSSIER,
  }) }),
  pricing: Object.freeze({ wash: 'pricing', width: 'working' }), // wide: plans side by side, tables of columns
  // The Account on the paper sheet (ACCOUNT SHEET 1): its own outline at the working width, on its own painting.
  account: Object.freeze({ wash: 'account', width: 'working' }), // wide: its parts' list beside its content
  // The Compendium by its pages (SITE-PAGE COMPENDIUM, the chair's ruling of 2026-12-08): the front page, a
  // section and an entry; the custom content page (`custom`) is not named and keeps today's ground. Each page is long
  // or narrow, never narrow text on wide paper (the owner, 2026-12-19: "We should have each page in long format or
  // narrow"): the front page stays long; a section and an entry stand on the reading sheet, as About and Terms do.
  compendium: Object.freeze({ pages: Object.freeze({
    hub: Object.freeze({ wash: 'compendium', width: 'working' }), // wide: a grid of tiles
    section: Object.freeze({ wash: 'compendium', width: 'reading' }), // narrow: one roll
    entry: Object.freeze({ wash: 'compendium', width: 'reading' }), // narrow: one entry
    // the custom content page, once its door is open (row 1447): on the same paper, wide: a form and its lists
    ...(doorClosed(DOOR.CUSTOM_CONTENT) ? {} : { custom: Object.freeze({ wash: 'compendium', width: 'working' }) }),
  }) }),
  // The Gallery's list (SITE-PAGE GALLERY 3) and its hubs (SITE-PAGE GALLERY 10, the hubs' form: the list's outline at
  // the working width); the public frame on the dossier's wash (DOSSIER GROUND 1, above). One row for both sides' pages.
  gallery: Object.freeze({ pages: Object.freeze({
    list: Object.freeze({ wash: 'gallery', width: 'working' }), // wide: a grid of tiles
    hub: Object.freeze({ wash: 'gallery', width: 'working' }), // wide: a grid of tiles
    frame: DOSSIER,
  }) }),
  // CURES LOOK B 3, units (57) and (58): the purchase's result page (every state it has) and the DM screen with no
  // settlement open stand on the house's reading sheet. Each borrows an outline the list already holds (no new outline
  // generated): the purchase Create's, whose painting it shows; the screen the Library's, where its one line sends the
  // reader. The screen with a settlement open (`settlement`) keeps today's ground.
  'dossier-success': Object.freeze({ wash: 'create', width: 'reading' }), // narrow: one column
  screen: Object.freeze({ pages: Object.freeze({
    empty: Object.freeze({ wash: 'library', width: 'reading' }), // narrow: one line
  }) }),
});

const DEFAULT_BG = 'create';

/** Safest (most cream) profile if a clean view is ever left unmapped. */
const DEFAULT_PROFILE = 'calm';

/** A CSS `url(...)` value for a background basename, in the best format. */
export function backgroundImageUrl(name) {
  return `url('${backgroundHref(name)}')`;
}

/**
 * Does this view paint the painting AT PAGE LEVEL?
 *
 * App.jsx's wrapper carries exactly two painting classes, and they are the whole
 * answer: `.page-bg` when the view is not clean, and `.page-painted` when it is
 * clean but paints below the header band. A view that lands neither sets
 * `--page-bg` on a wrapper nothing reads, so its painting is resolved, preloaded
 * and never shown.
 *
 * `home` is that view, and today it is the only one: it was meant to ride an
 * OPPOSITE-polarity dark hero, but `.hero-dark` — the one rule in index.css that
 * would have consumed `--page-bg` there — is applied by NO component. HomeLanding
 * paints its own `--sf-scene` from /media/journey-legs instead. So the landing
 * page, the most important page in the app, was preloading a full-size painting
 * it cannot display.
 *
 * This is THE predicate, not a second list of view ids: it reads the same two
 * fields the classes read, so a view can never paint and not preload, or preload
 * and not paint. tests/config/pageBackgrounds.test.js pins both directions.
 *
 * @param {{ clean?: boolean, paintedBelowHeader?: boolean }} bg
 *        a resolveViewBackground() result
 */
export function paintsPageBackground(bg) {
  return !bg?.clean || Boolean(bg?.paintedBelowHeader);
}

/**
 * Resolve the full-page background for the current view + generation state.
 *
 * Fields:
 *   - url:    the CSS `url(...)` for the painting (always resolved).
 *   - href/type: the bare URL + MIME of the CHOSEN format, feeding the active-
 *             view <link rel="preload"> in App.jsx (same format, so paint and
 *             preload agree and nothing downloads twice).
 *   - isFlow: a generation flow → the `.page-bg.is-flow` lighter scrim.
 *   - clean:  a clean view (CLEAN_VIEWS) — App suppresses the full-page
 *             `.page-bg` painting for it (the painted-below-header treatment or,
 *             for home, the component's own dark hero, owns the surface instead).
 *   - paintedBelowHeader: a clean view that paints below a flat header band via
 *             `.page-painted`. False for `home` (dark hero) and the legal pages'
 *             plain reading surface may still opt in via SCRIM_PROFILES.
 *   - scrimProfile: the art-direction class suffix (`busy|dark|calm`), or null.
 *   - ground: 'wash' for a view listed in VIEW_GROUNDS, else 'today'.
 *   - washName / width: the listed view's outline name and sheet width ('reading' | 'working'); null for today's.
 *
 * @param {{ view?: string, wizardMode?: string|null, settlement?: any, params?: object|null, search?: string }} args
 *        `params` and `search`: the route's params and the address's query, which name the page (viewPage).
 * @param {object} [grounds] the table of grounds; VIEW_GROUNDS (a test may hand its own).
 * @returns {{ url: string, href: string, type: string, isFlow: boolean,
 *             clean: boolean, paintedBelowHeader: boolean,
 *             scrimProfile: string|null, ground: 'today'|'wash',
 *             washName: string|null, width: 'reading'|'working'|null }}
 */
export function resolveViewBackground(
  { view, wizardMode = null, settlement = null, params = null, search = '' } = {},
  grounds = VIEW_GROUNDS,
) {
  const today = resolveTodayBackground({ view, wizardMode, settlement });
  // THE WASH (VIEW_GROUNDS above): only a listed view, or a named page of a view listed by its pages. THE FLOW GUARD:
  // a page of the generation flow takes the wash only where a `pages` entry names it; a whole-view entry never washes
  // the flow. The painting fields stay today's (the flow's chosen scene). Every other page resolves exactly as before.
  const listed = Object.hasOwn(grounds, view) ? grounds[view] : null;
  const entry = listed && (listed.pages || !today.isFlow) ? listed : null;
  const page = entry && entry.pages ? viewPage({ view, params, search, wizardMode, settlement }) : null;
  const g = !entry ? null
    : !entry.pages ? entry
      : page !== null && Object.hasOwn(entry.pages, page) ? entry.pages[page] : null;
  return g
    ? { ...today, ground: 'wash', washName: g.wash, width: g.width }
    : { ...today, ground: 'today', washName: null, width: null };
}

/**
 * THE PAGE A VIEW SHOWS, named from the address (the route's params and its query) and, for `generate`, from the two
 * store values App already reads, so that the first render decides it: no effect, no new subscription, no fetch. Only
 * the views that render more than one page name one; every other view is null. What tells the pages apart (measured
 * in the site ground's STATE, SITE-GROUND 4):
 *   gallery:    `hub` (params.hub: /gallery/terrain/<v>, /gallery/at-war, ...); `frame` (params.slug, or a `?slug=`
 *               query: the public frame over a shared settlement, and on the same address the players' link and the
 *               notice for a dead address, which only the fetch tells apart); `list` (every other address).
 *   compendium: `custom` (the section `custom`: every page behind the custom content door); `section`
 *               (params.section); `entry` (params.entry); `hub` (the front page; a legacy query that a later effect
 *               moves elsewhere still shows the front page first).
 *   generate:   `settlement` (a settlement in the store: the wait and a made settlement); `basic`, `advanced` (the
 *               mode's form); `first` (no mode: the first screen). A mode the UI cannot reach (`custom`) names no page.
 *   settlements: `settlement` (params.id: a saved settlement's page); `list` (the Library's shelf).
 *   screen:     `settlement` (a settlement in the store: the DM screen's tools); `empty` (no settlement open).
 * @param {{ view?: string, params?: object|null, search?: string, wizardMode?: string|null, settlement?: any }} args
 * @returns {string|null}
 */
export function viewPage({ view, params = null, search = '', wizardMode = null, settlement = null } = {}) {
  if (view === 'generate') {
    if (settlement) return 'settlement';
    if (!wizardMode) return 'first';
    return wizardMode === 'basic' || wizardMode === 'advanced' ? wizardMode : null;
  }
  const p = params || {};
  if (view === 'settlements') return p.id ? 'settlement' : 'list';
  if (view === 'gallery') {
    if (p.slug || new URLSearchParams(search || '').get('slug')) return 'frame';
    return p.hub ? 'hub' : 'list';
  }
  if (view === 'compendium') {
    if (p.section) return p.section === 'custom' ? 'custom' : 'section';
    return p.entry ? 'entry' : 'hub';
  }
  if (view === 'screen') return settlement ? 'settlement' : 'empty';
  return null;
}

/** Today's ground for a view: the painting and its scrim, as every view had it before the wash. */
function resolveTodayBackground({ view, wizardMode = null, settlement = null }) {
  // Generation flow: once a mode is picked, its settlement scene backs the
  // wizard config and the dossier output (both live in the 'generate' view).
  if (view === 'generate' && (wizardMode || settlement)) {
    const name = MODE_BACKGROUNDS[wizardMode] || MODE_BACKGROUNDS.basic;
    return {
      url: backgroundImageUrl(name), href: backgroundHref(name), type: bgMime(),
      isFlow: true, clean: false, paintedBelowHeader: false, scrimProfile: null,
    };
  }
  // Clean views paint BELOW a flat-cream header band (except home, which owns
  // the dark-hero variant inside its own component).
  if (CLEAN_VIEWS.has(view)) {
    const name = PAGE_BACKGROUNDS[view] || DEFAULT_BG;
    return {
      url: backgroundImageUrl(name), href: backgroundHref(name), type: bgMime(),
      isFlow: false,
      clean: true,                          // back-compat; not "unpainted"
      paintedBelowHeader: view !== 'home',  // home uses the dark-hero path
      scrimProfile: SCRIM_PROFILES[view] || DEFAULT_PROFILE,
    };
  }
  const name = PAGE_BACKGROUNDS[view] || DEFAULT_BG;
  return {
    url: backgroundImageUrl(name), href: backgroundHref(name), type: bgMime(),
    isFlow: false, clean: false, paintedBelowHeader: false, scrimProfile: null,
  };
}
import { DOOR, doorClosed } from '../lib/underDevelopment.js'; // at the end of the file, so no cited line moves
