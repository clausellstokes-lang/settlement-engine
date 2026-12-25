/**
 * seoCompendium.js — per-ENTRY Compendium document head (the V-19 long tail).
 *
 * The Compendium is the organic search funnel: 289 named entries (tiers,
 * archetypes, deities, operations, systems …), each a stable path route
 * (/compendium/:entryId) that both the build-time prerender
 * (scripts/prerender-routes.mjs) and the lazy CompendiumPanel refine to that
 * entry's OWN <head> — its term, category, canonical, and a DefinedTerm JSON-LD
 * node linked to the compendium DefinedTermSet.
 *
 * Split out of the eager first-paint path (like seoDossier.js): the prerender
 * imports it in Node at build time, and CompendiumPanel imports it lazily, so
 * none of this reaches first paint. PURE — no DOM, no env — so the prerender's
 * baked head is byte-for-byte the SPA's runtime head (the prerender pins verify).
 *
 * House voice: the copy authored here is crawler-facing, so it follows the
 * no-em-dash register even though the voiceMechanics guard does not scan lib/.
 */
import { ORIGIN, SITE_NAME, VIEW_DESCRIPTIONS, upsertMeta, upsertJsonLd, cardTitleOf } from './seo.js';
import { tabForSectionSlug } from './compendiumSections.js';

/** The compendium's own hub — the DefinedTermSet every entry belongs to. */
const COMPENDIUM_URL = `${ORIGIN}/compendium`;
const COMPENDIUM_SET_NAME = 'SettlementForge Compendium';

/** Canonical path for a single Compendium entry id. */
export function compendiumEntryPath(id) {
  return `/compendium/${encodeURIComponent(id)}`;
}

/**
 * The PURE per-entry head projection. Same input entry (from
 * domain/compendium/searchIndex.js COMPENDIUM_INDEX) always yields the same
 * head, so build and runtime cannot drift.
 *
 * @param {{ id: string, term: string, category: string, tab?: string,
 *   anchor?: string, text?: string }} entry
 * @returns {{ title: string, description: string, canonical: string,
 *   ogType: string, jsonLd: object }}
 */
export function compendiumEntryHead(entry) {
  const term = String(entry?.term || '').trim();
  const category = String(entry?.category || '').trim();
  const id = String(entry?.id || '').trim();
  const canonical = `${ORIGIN}${compendiumEntryPath(id)}`;

  // Honest, receipt-true one-liner: the term, its category, and that it renders
  // from the engine's own registries (the compendium's whole promise). The
  // entry's own text stands in the prerendered body, not the meta description.
  const lead = category
    ? `${term} (${category}) in the ${COMPENDIUM_SET_NAME}`
    : `${term} in the ${COMPENDIUM_SET_NAME}`;
  const description = `${lead}, read from the same lists every settlement is forged from.`;

  return {
    title: `${term} · Compendium · ${SITE_NAME}`,
    description,
    canonical,
    ogType: 'article',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'DefinedTerm',
      name: term,
      description,
      termCode: id,
      url: canonical,
      inDefinedTermSet: {
        '@type': 'DefinedTermSet',
        name: COMPENDIUM_SET_NAME,
        url: COMPENDIUM_URL,
      },
      isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: `${ORIGIN}/` },
    },
  };
}

/**
 * Apply a Compendium entry's head at runtime (the SPA half). A JS-rendering
 * crawler that lands on /compendium/<id> would otherwise see App's generic
 * compendium head overwrite the prerendered entry head; this refines it back to
 * the entry so the rendered DOM matches the baked HTML (bar 14: nothing findable
 * lies). Mirrors seoDossier.setSharedDossierMeta. Safe no-op without a document.
 * @param {{ id: string, term: string, category: string }} entry
 */
export function setCompendiumEntryMeta(entry) {
  if (typeof document === 'undefined' || !entry) return;
  const h = compendiumEntryHead(entry);
  document.title = h.title;
  upsertMeta('name', 'description', h.description);
  upsertMeta('property', 'og:title', cardTitleOf(h.title));
  upsertMeta('property', 'og:description', h.description);
  upsertMeta('property', 'og:type', h.ogType);
  upsertMeta('property', 'og:url', h.canonical);
  upsertMeta('name', 'twitter:title', cardTitleOf(h.title));
  upsertMeta('name', 'twitter:description', h.description);
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', h.canonical);
  upsertJsonLd('ld-compendium-entry', h.jsonLd);
}

/** Remove the per-entry DefinedTerm JSON-LD when leaving an entry (cleanup). */
export function clearCompendiumEntryMeta() {
  if (typeof document === 'undefined') return;
  const el = document.head.querySelector('script[type="application/ld+json"]#ld-compendium-entry');
  if (el) el.remove();
}

// ── THE SECTION PAGES (/compendium/<section-slug>; lib/compendiumSections.js) ──
// Each section page carries its own head. These are the per-tab titles and
// descriptions the panel set under `?tab=` (Tier 8.7), moved here unchanged so the
// prerender bakes the same head the lazy panel refines to. `custom` had none under
// `?tab=`; it composes the section label into the same title pattern and reuses the
// compendium's own route description, so no new copy is written for it.
/** @type {Readonly<Record<string, { title: string, desc: string }>>} keyed by tab id. */
export const COMPENDIUM_SECTION_META = Object.freeze({
  tiers:        { title: 'Size and region · Compendium · SettlementForge',
                  desc: 'Every settlement size from Thorpe to Metropolis, and what the trade route, the regional threat, and the terrain do to a settlement.' },
  economy:      { title: 'Economy · Compendium · SettlementForge',
                  desc: 'How a settlement’s economy works: its goods and prices, resources, prosperity, food, trade, and supply chains.' },
  power:        { title: 'Powers and people · Compendium · SettlementForge',
                  desc: 'Which powers can hold the seat in a settlement, how each of them governs, what makes its rule legitimate, and how far crime has a hold on it.' },
  arcane:       { title: 'Magic and religion · Compendium · SettlementForge',
                  desc: 'How much magic there is in a settlement’s world, how the law treats it, what it can make up for, and its people’s cultural tradition.' },
  living:       { title: 'Living world · Compendium · SettlementForge',
                  desc: 'What happens in a campaign’s realm as time passes: the pressures on its settlements, the systems that run, and the presets that choose among them. Under development.' },
  stress:       { title: 'Crises and safety · Compendium · SettlementForge',
                  desc: 'Famine, siege, disease, and every other crisis a settlement can live through, and what the words for its health, safety, and defence mean.' },
  neighbour:    { title: 'Neighbours · Compendium · SettlementForge',
                  desc: 'How two settlements of one campaign can stand to each other, from allied to hostile, and what passes between them. Under development.' },
  institutions: { title: 'Institutions · Compendium · SettlementForge',
                  desc: 'Every institution a settlement can hold, with the powers it backs, the services it can offer, and what it needs and makes.' },
  operations:   { title: 'Operations · Compendium · SettlementForge',
                  desc: 'Every change that can be made to your settlements, campaigns, and account, with its class (canon, macro, mechanical), its scope, its receipt, and whether it can be undone.' },
  calamity:     { title: 'Calamity · Compendium · SettlementForge',
                  desc: 'What a calamity does to a settlement, the kinds it comes in, and how severe it can be. Under development.' },
  az:           { title: 'A–Z index · Compendium · SettlementForge',
                  desc: 'Every Compendium entry in one alphabetical index, each a link to its page.' },
  custom:       { title: 'Custom content · Compendium · SettlementForge',
                  desc: VIEW_DESCRIPTIONS.compendium },
});

/**
 * The PURE head of a section page (prerender and runtime share it).
 * @param {string} slug a reserved section slug
 * @returns {{ title: string, description: string, canonical: string, ogType: string }|null}
 */
export function compendiumSectionHead(slug) {
  const tab = tabForSectionSlug(slug);
  const meta = tab ? COMPENDIUM_SECTION_META[tab] : undefined;
  if (!meta) return null;
  return {
    title: meta.title,
    description: meta.desc,
    canonical: `${ORIGIN}/compendium/${encodeURIComponent(slug)}`,
    ogType: 'website',
  };
}

/** Apply a section page's head at runtime (the SPA half). Safe no-op without a document. */
export function setCompendiumSectionMeta(slug) {
  if (typeof document === 'undefined') return;
  const h = compendiumSectionHead(slug);
  if (!h) return;
  document.title = h.title;
  upsertMeta('name', 'description', h.description);
  upsertMeta('property', 'og:title', cardTitleOf(h.title));
  upsertMeta('property', 'og:description', h.description);
  upsertMeta('property', 'og:type', h.ogType);
  upsertMeta('property', 'og:url', h.canonical);
  upsertMeta('name', 'twitter:title', cardTitleOf(h.title));
  upsertMeta('name', 'twitter:description', h.description);
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', h.canonical);
}
