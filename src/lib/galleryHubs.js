/**
 * lib/galleryHubs.js — the programmatic FACET HUB manifest (GALLERY-2 phase 2).
 *
 * Each hub is a crawlable landing page listing the public dossiers matching one
 * high-value facet — a browse-and-index surface per facet value, not a new
 * query engine (each locks existing list_gallery_dossiers filters/sort).
 *
 * THE HUB SET (enumerated from the existing facet machinery):
 *   • terrain kinds  — /gallery/terrain/:kind   (TERRAIN_OPTIONS, 7)
 *   • tiers          — /gallery/tier/:tier      (TIER_OPTIONS, 6)
 *   • at war         — /gallery/at-war          (the gallery_facet_at_war facet; only while the Realm's door is open)
 *   (the 'most alive' collection, /gallery/most-alive, is gone: it ranked by the living world's figure, which no Gallery view
 *   prints (the owner's word of 2026-12-16, "Also remove the living world # from each gallery view and settlement view"; GALLERY VISITOR 1, (51)); its address keeps its route and reaches the hub page's unknown-collection notice)
 * = 13 hubs, 14 with the Realm. The option arrays are imported from the CANONICAL vocabulary
 * module (components/gallery/galleryUtils.js — zero-import, node-safe), so a
 * facet vocabulary change reshapes the hub set automatically.
 *
 * CONSUMERS:
 *   • src/lib/routes.js — PARAM_ROUTES matchers (placed BEFORE the dossier
 *     slug route: /gallery/at-war would otherwise match the slug pattern).
 *   • scripts/generate-sitemap.mjs — emits every hub URL (static +
 *     deterministic — no network, unlike the per-slug gallery fan-out).
 *   • components/gallery/GalleryHubPage.jsx — resolves a hub id to its query
 *     + copy.
 *
 * Pure data. No React, no DOM — importable by the node-side generator.
 */

import { DOOR, doorClosed } from './underDevelopment.js';
import { TERRAIN_LABELS, TERRAIN_OPTIONS, TIER_OPTIONS } from '../components/gallery/galleryUtils.js';
// THE ONE READER OF A SIZE'S WORD (components/new/design.js TIER_LABELS): a size's collection is
// named by its word, never by casing its stored id, which can only give "Thorp" (the chair's
// N-136 point 2 (i); tests/copy/smallestSizeOneWord.test.jsx). The address keeps the id.
import { TIER_LABELS } from '../components/new/design.js';

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, ' ');

// A terrain by its filter's word, the part before " / " ("Plains / Farmland" reads "Plains"), so a collection and the
// tick that filters for it name one terrain alike (STRICT D, D91 and D105).
// Sentence case, as every heading and control (T-49 3 (c)): the tick itself keeps Create's capitals, which a guard holds
// equal (tests/design/galleryFilterNames.census.test.jsx).
const sentence = (s) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
const terrainWord = (kind) => sentence((TERRAIN_LABELS[kind] || cap(kind)).split(' / ')[0]);

// A size's collection is named by the size's own plural: "Settlements" is held by the word (STRICT D, D90).
const TIER_PLURALS = Object.freeze({
  thorp: 'Thorpes', hamlet: 'Hamlets', village: 'Villages', town: 'Towns', city: 'Cities', metropolis: 'Metropolises',
});

/**
 * @typedef {{ id: string, path: string, title: string, link: string, blurb: string,
 *   query: { filters?: Record<string, unknown>, sort?: string } }} GalleryHub
 */

/** @type {ReadonlyArray<GalleryHub>} */
export const GALLERY_HUBS = Object.freeze([
  ...TERRAIN_OPTIONS.map(kind => Object.freeze({
    id: `terrain-${kind}`,
    path: `/gallery/terrain/${kind}`,
    title: `${terrainWord(kind)} settlements`,
    link: terrainWord(kind),
    blurb: `D&D settlements on ${terrainWord(kind).toLowerCase()} terrain, shared by their DMs.`,
    query: Object.freeze({ filters: Object.freeze({ terrain: Object.freeze([kind]) }) }),
  })),
  ...TIER_OPTIONS.map(tier => Object.freeze({
    id: `tier-${tier}`,
    path: `/gallery/tier/${tier}`,
    title: TIER_PLURALS[tier] || `${cap(tier)} settlements`,
    link: TIER_LABELS[tier] || cap(tier),
    blurb: `D&D settlements of ${(TIER_LABELS[tier] || tier).toLowerCase()} size, shared by their DMs.`,
    query: Object.freeze({ filters: Object.freeze({ tier: Object.freeze([tier]) }) }),
  })),
  // Only the Realm sets a settlement at war: while its door is closed nothing new can reach this collection, so it is no
  // collection (as the filter "With a patron deity" is withheld, galleryUtils' `galleryFilterWithheld`); both come back with the door.
  ...(doorClosed(DOOR.REALM) ? [] : [Object.freeze({
    id: 'at-war',
    path: '/gallery/at-war',
    title: 'Settlements at war',
    link: 'Settlements at war',
    blurb: 'D&D settlements whose campaign was at war when they were shared.',
    query: Object.freeze({ filters: Object.freeze({ atWar: true }) }),
  })]),
]);

/** path → hub lookup (frozen). */
export const HUB_BY_PATH = Object.freeze(
  Object.fromEntries(GALLERY_HUBS.map(h => [h.path, h])),
);

/**
 * Resolve the hub for a route params.hub descriptor ({ facet, value? }).
 * @param {{ facet?: string, value?: string } | null | undefined} hubParam
 * @returns {GalleryHub | null}
 */
export function resolveHub(hubParam) {
  if (!hubParam || typeof hubParam !== 'object') return null;
  const { facet, value } = hubParam;
  const path = value ? `/gallery/${facet}/${value}` : `/gallery/${facet}`;
  return HUB_BY_PATH[path] || null;
}
