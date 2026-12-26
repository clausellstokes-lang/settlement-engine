/**
 * theme.js — Backward-compat shim. Canonical tokens live in `src/design/tokens.js`.
 *
 * History: this file used to be the single source for flat constants
 * (GOLD, INK, MUTED, etc.) and was imported by ~80 components. It's now
 * a re-export shim so those imports keep working unchanged while the
 * actual values come from the new token system.
 *
 * Values intentionally shift to the UI Redesign palette (parchment-50,
 * ink-900, gold-500, etc.) — same NAMES, refreshed VALUES. That's the
 * whole point of the shim: re-skin the app without touching 80 files.
 *
 * New code should import from `src/design/tokens.js` directly:
 *   import { color, semantic, type, space, radius } from '@/design/tokens';
 *
 * Or read the CSS custom properties (emitted at app boot by
 * `emitCssTokens()`):
 *   color: var(--color-gold-500);
 *   color: var(--sem-text-body);
 *   padding: var(--space-4);
 */

import { legacy as L, named, swatch as SWATCH, GOLD_TXT as GOLD_TXT_DAY, GOLD_TXT_PAINTED as GOLD_TXT_PAINTED_DAY, GOLD_SOFT as GOLD_SOFT_DAY, BORDER_STRONG as BORDER_STRONG_DAY } from '../design/tokens.js';
import { ARROW_CLEAR } from '../lib/chromeInsets.js';

// ── Colors ──────────────────────────────────────────────────────────────────
/**
 * THE COLOURS THAT STAY: a ground that is dark by day and by night (the site's ribbon, the phone's bar, the home page's pictures, the
 * waiting films) and the letters on it. They are values and no names, so the night sheet (styles/night.css) does not reach them.
 */
export const STAYS = Object.freeze({ INK: L.INK, INK_DEEP: L.INK_DEEP, PARCH: L.PARCH, PARCH_100: L.PARCH_100, GOLD: L.GOLD, BORDER: L.BORDER });

export const GOLD     = named('color-gold-500', L.GOLD);
export const GOLD_B   = named('color-gold-400', L.GOLD_B);
export const GOLD_BG  = named('flat-gold-bg', L.GOLD_BG);

// §14 — "sparkling gold" tint marking a dossier row as the user's own custom
// content (source === 'custom'). A subtle shimmering gold gradient + gold left
// edge. Merge into a row's style. Keyframes `sf-goldShimmer` live in index.css.
export const GOLD_TINT = Object.freeze({
  background: named('gold-tint', 'linear-gradient(110deg, rgba(255,248,225,0.85) 0%, rgba(253,233,183,0.95) 45%, rgba(255,248,225,0.85) 80%)'),
  backgroundSize: '220% 100%',
  animation: 'sf-goldShimmer 3.8s ease-in-out infinite',
  borderColor: L.GOLD,
});
export const INK      = named('color-ink-900', L.INK);
export const INK_DEEP = named('color-ink-800', L.INK_DEEP);
export const MUTED    = named('color-muted-500', L.MUTED);
// BODY — WCAG-passing body-copy color (ink-600). Use this for prose,
// description text, helper text, paragraph body. MUTED is too light
// for body and fails 4.5:1; keep MUTED only for chrome (eyebrows,
// subtitles, hint text in card headers).
export const BODY     = named('color-ink-600', L.BODY);
export const SECOND   = named('color-ink-800', L.SECOND);
export const BORDER   = named('sem-card-border', L.BORDER);
export const BORDER2  = named('flat-border-2', L.BORDER2);
export const CARD     = named('flat-card', L.CARD);
export const PARCH    = named('color-parchment-50', L.PARCH);
export const CARD_ALT = named('flat-card-alt', L.CARD_ALT);
export const CARD_HDR = named('flat-card-hdr', L.CARD_HDR);

// Flat aliases for dashed-key palette colors (P120 / V-2 color burn-down).
export const SLATE    = named('color-slate-500', L.SLATE);
export const SLATE_BG = named('color-slate-100', L.SLATE_BG);
// SLATE_DEEP / AMBER_DEEP — legible TEXT foregrounds for the AI-slate/amber tint
// surfaces (the -500 fills as text fail AA on their -100 tint). SLATE_DEEP
// re-exports the reference token so THE SLATE CONVERSION (C13) has one value
// source; this is a token DEFINITION file, exempt from no-raw-color.
// (VIOLET*→SLATE* rename completed at fold batch 2, 2026-07-19 — no aliases.)
export const SLATE_DEEP = named('color-slate-700', L.SLATE_DEEP); // AI text on slate-100 (== color['slate-700'])
// THE LAUNCH REGISTER (the owner, 2026-11-01, ODQ §934.103; X-36, X-39): the teaser tabs and
// every launch-locked control wear `launchSkin`, defined in tokens.js with its measured pairs.
// The eight flat LAUNCH_* aliases left this eager shim on 2026-11-02: no app module read them,
// and the first-paint closure paid for every one.
export { launchSkin, seenThrough } from '../design/tokens.js';
export const AMBER_DEEP  = named('color-amber-700', '#8A5212'); // amber text on amber-100 (== color['amber-700'])
export const GREEN_DEEP = named('color-green-700', L.GREEN_DEEP); // legible green text on green-100 tints (== color['green-700'])
export const RED       = named('color-red-600', L.RED);
export const RED_BG    = named('color-red-100', L.RED_BG);
export const GREEN     = named('color-green-600', L.GREEN);
export const GREEN_BG  = named('sem-success-bg', L.GREEN_BG);
export const AMBER     = named('color-amber-500', L.AMBER);
export const AMBER_BG  = named('color-amber-100', L.AMBER_BG);
export const BLUE      = named('sem-info', L.BLUE);
export const BLUE_BG   = named('sem-info-bg', L.BLUE_BG);
export const GOLD_DEEP = named('color-gold-700', L.GOLD_DEEP);
export const PARCH_100 = named('color-parchment-100', L.PARCH_100);

/**
 * THE HOUSE BLOOM — one recipe, read by the arrow's glow (nav/ArrowControl.jsx) and, from
 * EM-D0c, by the editor's halo. Design §20.1: "ARROW_GLOW is lifted to a shared token beside
 * the rail's gold, and both the arrow and the editor read it."
 *
 * A radial light at the CENTRE of its box and none at its edge, through the house color-mix
 * idiom — never a translucent literal, never a new hex. It returns a BACKGROUND value and
 * never a shadow: print has no z-axis (src/design/organic/ink.js), so the halo built on this
 * recipe is LIGHT and cannot become an elevation by accident.
 *
 * @param {string} tone a house colour token (PARCH_100, GOLD, …)
 * @returns {string} a CSS background value
 */
export function houseBloom(tone) {
  return `radial-gradient(closest-side, color-mix(in srgb, ${tone} 34%, transparent), transparent)`;
}

/**
 * THE EDITOR'S GROUND — the warm umber the forge's pop-up is laid over. Design §3 halo (2):
 * "THE GROUND is warm umber and near-opaque, never pure black … darker than today's dialog
 * scrims (0.58 on PortablePopup, 0.46 on BottomSheet), which is also what makes the editor
 * known at a glance". It mixes the SAME ink token organic.css's `.oc-m-warmdim` mixes at 58%,
 * through the house color-mix idiom — never a new hex, never a second recipe.
 */
export const EDITOR_GROUND = 'color-mix(in srgb, var(--stay-dark) 76%, transparent)';

// GOLD_TXT / GOLD_SOFT / BORDER_STRONG are re-exported from their standalone
// (tree-shakeable) token definitions — NOT the first-paint `legacy` object — so
// the Realm/map chrome that consumes them keeps them in the lazy map chunk and
// off the first-paint closure budget. See design/tokens.js.
export const GOLD_TXT = named('color-gold-800', GOLD_TXT_DAY);
export const GOLD_TXT_PAINTED = named('color-gold-900', GOLD_TXT_PAINTED_DAY);
export const GOLD_SOFT = named('color-gold-100', GOLD_SOFT_DAY);
export const BORDER_STRONG = named('flat-border-strong', BORDER_STRONG_DAY);

// swatch — exact-value migration swatchbook (see design/tokens.js). Routes the
// long tail of raw inline hex colors through the token system with zero visual
// change so no-raw-color can go to error.
/** A value from a table that draws no element itself (a rule's own colour, a category's), as an element reads it. @param {string} day @returns {string} */
export const inked = (day) => (/^#[0-9a-f]{6}$/i.test(day) ? named(`sw-${day.slice(1).toUpperCase()}`, day) : day);
export const swatch = Object.freeze(Object.fromEntries(Object.entries(SWATCH).map(([key, day]) => [key, inked(day)])));

// ── Typography ──────────────────────────────────────────────────────────────
export const sans   = L.sans;
export const serif_ = L.serif_;

// ── Spacing scale (px) ──────────────────────────────────────────────────────
export const SP = L.SP;

// ── Border-radius scale (px) ────────────────────────────────────────────────
export const R = L.R;

// ── Font-size scale (px) ────────────────────────────────────────────────────
export const FS = L.FS;

// ── Elevation scale (box-shadow) ─────────────────────────────────────────────
// ELEV[1] default cards · ELEV[2] hover/sticky · ELEV[3] modals/popovers.
export const ELEV = L.ELEV;

// ── Layout (page content widths) ─────────────────────────────────────────────
// Shared caps so pages stop inventing their own narrow columns. PAGE_MAX for
// content/reference/marketing pages, PROSE_MAX for reading columns inside a
// wide page, FORM_MAX for genuine forms (auth/success) that stay narrow.
export const PAGE_MAX    = L.PAGE_MAX;
export const PROSE_MAX   = L.PROSE_MAX;
// LANDING_MAX — the compact landing/hero frame (narrower than PAGE_MAX). The
// Create hero + empty-state column share it so the landing reads as one framed
// composition rather than sprawling full-bleed (P12).
export const LANDING_MAX = L.LANDING_MAX;
export const FORM_MAX    = L.FORM_MAX;

// ── Display fallbacks ────────────────────────────────────────────────────────
// One source for "this fact is absent/unknown". Render this (an em-dash) instead
// of an empty string or an ad-hoc literal so every surface shows the same
// placeholder for a missing value.
export const EMPTY_VALUE = '—';

// ── Chrome heights + mobile safe-area clearance ──────────────────────────────
// One frozen source for the fixed-chrome pixel heights the layout paints, so
// map/mobile surfaces stop re-deriving them with local constants. Mobile
// clearances fold in the iOS/Android safe-area inset via `bottomClearance()` so
// fixed content never tucks under the home indicator OR the bottom nav.
//
// THE HEADER IS NOT HERE ANY MORE (owner orders 2026-09-16: the header is the
// owner's arrow painting). Its height scales with the page, so it is not a
// constant: components/nav/ArrowHeader.jsx writes the painted lengths onto the
// document element before first paint (--sf-header-h, --sf-arrow-hang,
// --sf-arrow-clear, --sf-arrow-barb-clear, --sf-bottom-nav-h; lib/chromeInsets.js
// names them) and every sticky or fixed surface composes them through the var()
// strings re-exported below (HEADER_H, ARROW_HANG, ARROW_CLEAR, ARROW_BARB_CLEAR,
// BOTTOM_NAV_H). The retired headerMobile / headerDesktop / scrollPadDesktop /
// mapShellOffset tokens described bars that no longer exist;
// tests/lint/arrowHeaderRetirement.test.js keeps them gone.
//
//   toolbarHeight: the dossier toolbar that pins under the header (~64px).
//   bottomNav: the bottom nav row (44px tap floor + borders); it shows below
//     1024 px, with five seats on phones and six from 640.
//   mapShellMin: the map shell's minimum height floor.
//   fabLift / nudgeLift: how far fixed bottom overlays sit above the bottom nav.
//   footerPadMobile / mainPadMobile: bottom padding clearing the fixed nav.
//   stickyTop: the sticky-aside breathing gap below the painted arrow.
export const CHROME = Object.freeze({
  toolbarHeight:   64,
  bottomNav:       57,
  mapShellMin:     500,
  fabLift:         70,
  nudgeLift:       92,
  footerPadMobile: 88,
  mainPadMobile:   100,
  stickyTop:       12,
});

/**
 * ANCHOR_OFFSET — the scroll-margin-top an in-page `#anchor` target must carry.
 *
 * The header is `position:'sticky', top:0`, and the painted arrow's feather hangs
 * below it on a sticky layer of its own, so a fragment jump (a link click, a
 * translated deep link, or a programmatic `scrollIntoView`) would park the target
 * heading UNDERNEATH the painting unless the target names a scroll margin. DERIVED
 * from the painted lengths rather than copied: the header plus the whole hang
 * (ARROW_CLEAR) plus SP.xxl of air, so a landed heading clears the feather at every
 * width and the landing moves with the arrow's scale.
 *
 * ⚠️ NEVER PIN THE SUM. Every assertion about this value must assert the derivation
 * (`calc(${ARROW_CLEAR} + ${SP.xxl}px)`) and not a number it happens to evaluate to
 * at one width. (V2 directive §1.)
 *
 * It lives here because more than one page family needs it: the About family's two
 * pages, the Compendium's registry and catalog hubs, and the dossier's entity
 * anchors all read this one export, so the estate has ONE anchor offset.
 */
export const ANCHOR_OFFSET = `calc(${ARROW_CLEAR} + ${SP.xxl}px)`;

/**
 * bottomClearance — safe-area-aware bottom offset for fixed/sticky mobile
 * overlays. Adds the device home-indicator inset to a base px clearance so a
 * FAB, nudge, footer, or scroll control always sits clear of BOTH the bottom
 * nav and the safe area. On desktop, pass the plain px value instead.
 *
 * @param {number} basePx - base clearance in px above the viewport bottom.
 * @returns {string} a CSS calc() expression, e.g. 'calc(70px + env(safe-area-inset-bottom))'.
 */
export const bottomClearance = (basePx) =>
  `calc(${basePx}px + env(safe-area-inset-bottom))`;

/**
 * THE PINNED FOOTER'S BAND AND TUCK (owner orders 2026-09-16: the footer stays put
 * "the same way on every page", the way the header does, but only its links row floats
 * at the viewport bottom; the rest shows when the user scrolls all the way down). The
 * names are DEFINED in the pure leaf src/lib/chromeInsets.js, which
 * src/hooks/useChromeInsets.js also reads, and re-exported here beside CHROME and
 * bottomClearance so every surface keeps importing its chrome vocabulary from theme.js:
 *
 *   FOOTER_INSET_VAR      the pinned band's measured height ('0px' when not pinned)
 *   FOOTER_TUCK_VAR       the footer's height below the band ('0px' when not pinned)
 *   HEADER_HEIGHT_VAR     the painted header band's height (ArrowHeader writes it)
 *   FOOTER_LINKS_ATTR     the stable hook on the footer's links row
 *   FOOTER_INSET          var(--sf-footer-inset, 0px), for calc() compositions
 *   FOOTER_TUCKED_BOTTOM  the footer's own sticky bottom offset (minus the tuck)
 *   aboveFooter(base)     lifts a bottom offset above the pinned band
 *
 * and beside them THE PAINTED ARROW'S LENGTHS (their names, the var() strings with a
 * 0px fallback, and aboveBottomNav(px), which lifts a desktop-branch bottom offset over
 * the bottom bar that shows from 640 to 1023 px); see the CHROME note above. And:
 *
 *   BOTTOM_NAV_ATTR       the stable hook on App.jsx's fixed bottom bar, so a
 *                         measurement can tell the bar's own seats from the page's
 *                         controls without guessing at its markup
 *
 * The leaf exists because theme.js sits outside the full-tree typecheck include,
 * and a hook under src/hooks importing theme.js directly would pull this file (and
 * its colour maths) into that gate.
 *
 * @enforced-by tests/lint/bottomAnchoredChrome.walker.test.js
 */
export {
  FOOTER_INSET_VAR, FOOTER_TUCK_VAR, HEADER_HEIGHT_VAR, FOOTER_LINKS_ATTR, FOOTER_INSET, FOOTER_TUCKED_BOTTOM, aboveFooter,
  ARROW_HANG_VAR, ARROW_CLEAR_VAR, ARROW_BARB_CLEAR_VAR, BOTTOM_NAV_H_VAR, ARROW_VARS,
  HEADER_H, ARROW_HANG, ARROW_CLEAR, ARROW_BARB_CLEAR, BOTTOM_NAV_H, aboveBottomNav, BOTTOM_NAV_ATTR,
} from '../lib/chromeInsets.js';
