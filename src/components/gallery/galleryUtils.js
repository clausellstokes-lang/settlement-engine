// The world-fact option sets have one home (EM-P3); the gallery reads them
// through their stable DOMAIN address rather than spelling them again here.
import { TERRAINS, CHOSEN_CULTURES as CANONICAL_CULTURES } from '../../domain/worldFactOptions.js'; // CULTURES WIRE 1: the chosen list (the eleven, then the new)
import { CULTURE_PROFILES } from '../../domain/cultureProfiles.js';
import { TERRAIN_LABELS } from '../../config/tierFacts.js';
import { formatCount } from '../../domain/formatNumber.js';
import { orderByName } from '../../design/organic/lookOrder.js';

// Facet vocabularies aligned to what the engine ACTUALLY persists AND what the
// server list RPC filters on (migration 063/071). 'capital' is dropped — the
// generator never emits it (TIER_ORDER stops at metropolis).
export const TIER_OPTIONS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
// config.terrainType vocabulary (resolveConfig + getTerrainType). The old list
// used display synonyms (coast/river/mountains) that never matched the stored
// values, so those chips filtered to nothing; the canonical pool is the source.
export const TERRAIN_OPTIONS = [...TERRAINS];
// P12 (2026-12-06): a chip names a value as Create names it. Create's terrain words
// are its own <option> lines (ConfigurationPanel.jsx), held equal to these by
// tests/design/galleryFilterNames.census.test.jsx (their home is config/tierFacts.js); its culture words are the
// profiles' own labels, read from their one home.
export { TERRAIN_LABELS };
export const CULTURE_LABELS = Object.freeze(Object.fromEntries(
  CANONICAL_CULTURES.map((key) => [key, CULTURE_PROFILES[key]?.label || key]),
));
// getMagicLevel emits exactly these four bands — 'wild'/'forbidden' never persist.
export const MAGIC_OPTIONS = ['none', 'low', 'medium', 'high'];
/** The magic levels as a tick prints and speaks them (STRICT D, D43: the spoken name is the printed word). */
export const MAGIC_LABELS = Object.freeze({ none: 'None', low: 'Low', medium: 'Medium', high: 'High' });
// The cultures a maker may choose: the eleven the generator rolls from, then the new (CULTURES WIRE 1).
export const CULTURE_OPTIONS = [...CANONICAL_CULTURES];
// economicState.prosperity vocabulary (generateEconomicNarrative LABELS).
export const PROSPERITY_OPTIONS = ['Struggling', 'Poor', 'Moderate', 'Comfortable', 'Prosperous', 'Wealthy'];

/** The line under every report's form: where it goes. */
export const REPORTS_GO = 'Reports go to the site\u2019s team.';

export const REPORT_REASON_OPTIONS = [
  ['unsafe_content', 'Abuse or unsafe content'],
  ['private_information', 'Private information'],
  ['spam', 'Spam'],
  ['copyright', 'Copyright concern'],
  ['other', 'Something else'],
];
/** As both report forms draw them: A to Z by the words printed, "Something else" last (LISTS 137). A form opens on its own reason, by its key. */
export const REPORT_REASONS_DRAWN = [...orderByName(REPORT_REASON_OPTIONS.filter(([id]) => id !== 'other'), ([, label]) => label), ...REPORT_REASON_OPTIONS.filter(([id]) => id === 'other')];

export const GALLERY_RESPONSIVE_CSS = `
  .gallery-main-layout {
    grid-template-columns: 260px minmax(0, 1fr);
    grid-template-rows: auto 1fr;
    grid-template-areas: "side top" "side main";
  }

  /* The search strip is written FIRST in each tab (P11, 2026-12-06: it was keyboard
     stop 53 of 86, after every filter) and set back in its place by area, so the
     page looks as it did and the keyboard reaches the search box first. */
  .gallery-main-layout > .gallery-topbar { grid-area: top; }
  .gallery-main-layout > main { grid-area: main; }
  .gallery-main-layout > :not(.gallery-topbar):not(main) { grid-area: side; }

  .gallery-sidebar-panel {
    position: sticky;
    top: calc(var(--sf-arrow-clear, 0px) + 16px);
  }

  .gallery-topbar {
    grid-template-columns: minmax(0, 1fr) minmax(170px, 230px);
  }

  .gallery-detail-hero {
    grid-template-columns: minmax(0, 1.1fr) minmax(260px, 0.9fr);
  }

  .gallery-detail-body {
    grid-template-columns: minmax(0, 1fr) minmax(260px, 330px);
  }

  @media (max-width: 860px) {
    .gallery-main-layout,
    .gallery-topbar,
    .gallery-detail-hero,
    .gallery-detail-body {
      grid-template-columns: 1fr;
    }

    .gallery-sidebar-panel {
      position: static;
    }

    .gallery-main-layout {
      grid-template-rows: auto;
      grid-template-areas: "top" "side" "main";
    }
  }

  /* The specimen plate hovers by INKING its frame darker in place (motion
     grammar: oc-m-inkdarken, on the card), never by lifting or shadowing.
     Curated plates ink toward the deep gold entry tone, keeping their gold
     identity; the rest ink toward strong ink. Reduced-motion collapses the
     transition to its instant end state (the global rule in organic.css). */
  .sf-gallery-card:hover { border-color: var(--oc-ink-strong); }
  .sf-gallery-card--curated:hover { border-color: var(--oc-entry); }
`;

export function human(value) {
  return String(value || '').replace(/_/g, ' ');
}

export function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getDate()} ${SHORT_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

// the site's day form (the owner's sheet, 2026-12-21): day, short month, year, "12 Dec 2026"
const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatNumber(value) {
  const n = Number(value) || 0;
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}m`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(Math.max(0, Math.round(n)));
}

// P24 (2026-12-06): one form for a population, the settlement's own page's ("population
// 2,392"), on the card and the frame alike; and a count of votes in
// words ("1 vote", "0 votes"), so the vote box says what it counts.
export function populationLabel(value) {
  return `population ${formatCount(value)}`;
}

export function voteCountLabel(value) {
  const n = Math.max(0, Number(value) || 0);
  return `${n} ${n === 1 ? 'like' : 'likes'}`;
}

export function fallbackInitial(name) {
  return String(name || '?').trim().charAt(0).toUpperCase() || '?';
}

/**
 * THE THREE LISTS THAT COME WHOLE (their reads take no search, no sort and no other filter): the one ticked that is listed, in
 * the order the page asks for them (hooks/useGalleryPageState.js, loadList), or null. While one is ticked it is the only filter
 * applied, so it alone is counted and named.
 * @param {any} filters
 * @returns {'unlistedMine' | 'featuredOnly' | 'mine' | null}
 */
export function wholeListKey(filters = {}) {
  return filters.unlistedMine ? 'unlistedMine' : filters.featuredOnly ? 'featuredOnly' : filters.mine ? 'mine' : null;
}

export function activeFilterCount(filters = {}) {
  if (wholeListKey(filters)) return 1;
  return Object.entries(filters).reduce((sum, [key, value]) => {
    if (galleryFilterWithheld(key)) return sum;
    if (Array.isArray(value)) return sum + value.length;
    return sum + (value ? 1 : 0);
  }, 0);
}

/** Public URL for a gallery dossier slug (matches ShareToGallery's link form), in the look that stands at the press. */
export const galleryUrlFor = sharedAddress;

/**
 * V-13 FEATURED — HIDDEN-UNTIL-OCCUPIED (the no-fake-names honesty): a Featured
 * section renders ONLY when it holds at least one item. An empty featured set
 * (nothing admin-featured yet) renders nothing — never an empty band. Pinned by
 * tests/components/galleryFeaturedVisible.test.js.
 * @param {unknown} items the featured tiles for a section
 * @returns {boolean}
 */
export function featuredSectionVisible(items) {
  return Array.isArray(items) && items.length > 0;
}

/**
 * Share a gallery dossier (§7): Web Share API when available, else copy the
 * public URL to clipboard. Never throws — returns { ok, method } so callers can
 * show success/failure feedback. A cancelled native share sheet is { ok:false,
 * cancelled:true } (not an error to surface).
 * @param {{ slug?: string, name?: string }} [item] the tile/dossier being shared
 */
export async function shareGalleryDossier({ slug, name } = {}) {
  if (!slug) return { ok: false, method: null };
  const url = galleryUrlFor(slug);
  const title = name ? `${name} · SettlementForge` : 'SettlementForge dossier';
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text: title, url });
      return { ok: true, method: 'share' };
    } catch (err) {
      if (err && err.name === 'AbortError') return { ok: false, method: 'share', cancelled: true };
      // fall through to clipboard
    }
  }
  if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(url);
      return { ok: true, method: 'copy' };
    } catch {
      return { ok: false, method: 'copy' };
    }
  }
  return { ok: false, method: null };
}

/**
 * THE DOORS (lib/underDevelopment.js; the chair's ruling E-51 point 5 (d), row U3): a filter whose only road is a closed
 * door is not drawn, and A FILTER THAT IS NOT DRAWN IS NOT APPLIED. "Has patron deity" while the Realm and custom
 * content are both closed (DOORS 26's measure (b): no open road gives a town a patron deity). The one question the
 * sidebar, the count and the listing's query (lib/gallery.js) ask; either door opened, the filter is as before.
 * "Importable" is withheld while no Import line is drawn, by the switch that draws that line (lib/launchGate.js purchasesOpen).
 * @param {string} key a gallery filter's key
 * @returns {boolean}
 */
export function galleryFilterWithheld(key) {
  if (key === 'importable') return !purchasesOpen();
  return key === 'hasDeity' && doorClosed(DOOR.REALM) && doorClosed(DOOR.CUSTOM_CONTENT);
}

// DOORS 28 (U3): at the END, so no cited line moves.
import { DOOR, doorClosed } from '../../lib/underDevelopment.js';
import { purchasesOpen } from '../../lib/launchGate.js';
// The one maker of the addresses the site hands out: with the mark of the dark look where that stands (lib/cardMark.js).
import { sharedAddress } from '../../lib/publicAddress.js';
