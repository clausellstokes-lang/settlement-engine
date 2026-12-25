/**
 * sitemap.test.js — the committed public/sitemap.xml must stay in lockstep with
 * the router.
 *
 * The generator (scripts/generate-sitemap.mjs) derives the indexable URL set
 * from src/lib/routes.js. This guard asserts:
 *   1. Freshness — the committed file byte-matches a fresh generation, so adding
 *      or renaming a public route without regenerating fails CI.
 *   2. Coverage — every indexable public route is present.
 *   3. Exclusion — no noindex / guarded / retired route leaks in.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { ROUTES } from '../../src/lib/routes.js';
import { GALLERY_HUBS } from '../../src/lib/galleryHubs.js';
import { COMPENDIUM_INDEX } from '../../src/domain/compendium/searchIndex.js';
import { COMPENDIUM_SECTIONS } from '../../src/lib/compendiumSections.js';
import { buildSitemap, staticUrls, galleryHubUrls, sampleUrls, compendiumEntryUrls, NOINDEX_VIEWS, RETIRED_VIEWS } from '../../scripts/generate-sitemap.mjs';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

// The per-slug gallery fan-out is ON by default (GALLERY-2 phase 2) but needs
// Supabase credentials to contribute anything. Pin it OFF here so the
// byte-match below is deterministic even in an environment where credentials
// happen to be exported — the committed file is the offline artifact (static
// routes + facet hubs); slugs are appended at deploy where the env has creds.
process.env.SITEMAP_INCLUDE_GALLERY = '0';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const committed = readFileSync(join(ROOT, 'public', 'sitemap.xml'), 'utf8');

describe('public/sitemap.xml', () => {
  // SB4: the noindex set used to exist TWICE (seo.js + a hand-copied twin here)
  // under a comment that falsely claimed test-enforced lockstep. It is now
  // single-sourced: generate-sitemap.mjs re-exports seo.js's set. This pin makes
  // a re-fork (someone reintroducing a local copy) fail by IDENTITY, not value.
  it('the sitemap noindex set IS seo.js NOINDEX_VIEWS — one writer, same object', async () => {
    const { NOINDEX_VIEWS: seoSet } = await import('../../src/lib/seo.js');
    expect(NOINDEX_VIEWS).toBe(seoSet);
  });

  it('is byte-identical to a fresh generation (regenerate after route changes)', async () => {
    const fresh = await buildSitemap();
    expect(
      committed,
      'public/sitemap.xml is stale — run `node scripts/generate-sitemap.mjs`',
    ).toBe(fresh);
  });

  it('covers every indexable public route', () => {
    const locs = staticUrls().map((u) => u.loc);
    for (const route of ROUTES) {
      const indexable = route.path && !route.guard && !NOINDEX_VIEWS.has(route.view) && !RETIRED_VIEWS.has(route.view);
      if (!indexable) continue;
      const expected = route.view === 'home' ? 'https://settlementforge.com/' : `https://settlementforge.com${route.path}`;
      expect(locs, `route ${route.view} (${route.path}) missing from sitemap`).toContain(expected);
    }
  });

  it('excludes noindex, guarded, and retired routes', () => {
    // EXACT-PATH comparison, never a substring scan of the joined blob. A
    // retired path can be a PREFIX of a live one — THE ABOUT SPLIT retired
    // `/about` (the redirecting parent) while publishing `/about/what-this-is`
    // and `/about/guide` — and a substring check reads the live children as a
    // leak of the retired parent. The exclusion claim is about whole URLs.
    const paths = new Set(staticUrls().map((u) => new URL(u.loc).pathname));
    for (const view of [...NOINDEX_VIEWS, ...RETIRED_VIEWS]) {
      const route = ROUTES.find((r) => r.view === view);
      if (!route?.path) continue;
      expect(paths.has(route.path), `noindex/retired route ${view} (${route.path}) leaked into sitemap`).toBe(false);
    }
    // Guarded routes too.
    expect(paths.has('/account')).toBe(false);
    expect(paths.has('/admin')).toBe(false);
  });

  // The owner's word of 2026-11-10 made every compendium section its own page
  // (/compendium/<slug>); the old ?tab= URLs redirect there, so the sitemap lists the
  // eleven catalog section pages (My Custom Content is per-reader) and no ?tab= URL.
  // The twelfth old ?tab= URL was the dead `deities` section, which this re-key drops.
  // RE-AIMED (CURES AFTER 16, item (32)): eleven section pages before; the Operations section is listed only while the build
  // draws it (lib/compendiumOperationsGate.js compendiumOperationsShown), hidden as the build stands, so ten, and it is absent.
  // AND NINE SINCE 2026-12-25: the owner's order hides the Calamity section by its own switch (compendiumCalamityShown).
  it('canonicalizes home to / and fans the compendium out to its 9 catalog section pages', () => {
    const locs = staticUrls().map((u) => u.loc);
    expect(locs).toContain('https://settlementforge.com/');
    expect(locs).not.toContain('https://settlementforge.com/home');
    const sections = COMPENDIUM_SECTIONS.filter((x) => x.tab !== 'custom' && x.tab !== 'operations' && x.tab !== 'calamity').map((x) => `https://settlementforge.com/compendium/${x.slug}`);
    expect(sections).toHaveLength(9);
    expectAbsentWithAnchor(locs, 'https://settlementforge.com/compendium/calamity', 'https://settlementforge.com/compendium/tiers', 'sitemap section pages');
    expectAbsentWithAnchor(locs, 'https://settlementforge.com/compendium/operations', 'https://settlementforge.com/compendium/tiers', 'sitemap section pages');
    expectAbsentWithAnchor(locs, 'https://settlementforge.com/compendium/calamity', 'https://settlementforge.com/compendium/tiers', 'sitemap section pages');
    expect([...committed.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).filter((l) => /\/calamity/.test(l)), 'nor any entry of it (the Living world\'s row on calamities, system-calamity, stays)').toEqual([]);
    for (const loc of sections) expect(locs, loc).toContain(loc);
    expect(locs.filter((l) => l.includes('/compendium?tab='))).toEqual([]);
    expectAbsentWithAnchor(locs, 'https://settlementforge.com/compendium/custom', 'https://settlementforge.com/compendium/tiers', 'sitemap section pages');
    for (const loc of sections) expect(committed, loc).toContain(`<loc>${loc}</loc>`);
  });

  // Owner order 2026-09-16: the Map Lenses and Facets pages left the Compendium, so the
  // committed sitemap lists neither section URL nor any of the five lens entry pages.
  // Read beside pages that are listed: Neighbours and the thorp (the Calamity page, the anchor before, is hidden since 2026-12-25).
  it('lists no URL for the removed Map Lenses and Facets pages', () => {
    const locs = [...committed.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    const O = 'https://settlementforge.com';
    for (const tab of ['lenses', 'facets']) {
      expectAbsentWithAnchor(locs, `${O}/compendium/${tab}`, `${O}/compendium/neighbours`, 'committed sitemap sections');
      expectAbsentWithAnchor(locs, `${O}/compendium?tab=${tab}`, `${O}/compendium/neighbours`, 'committed sitemap sections');
    }
    for (const id of ['lens-parchment', 'lens-watercolor', 'lens-darkfantasy', 'lens-vtt', 'lens-accessible']) {
      expectAbsentWithAnchor(locs, `${O}/compendium/${id}`, `${O}/compendium/tier-thorp`, 'committed sitemap entries');
    }
  });

  // GALLERY-2 phase 2 — the facet hubs (src/lib/galleryHubs.js).
  it('fans the gallery out to every facet hub — one URL per manifest entry, committed', () => {
    const hubLocs = galleryHubUrls().map((u) => u.loc);
    // One URL per hub, no dupes, all under /gallery/.
    expect(hubLocs).toHaveLength(GALLERY_HUBS.length);
    expect(new Set(hubLocs).size).toBe(hubLocs.length);
    for (const hub of GALLERY_HUBS) {
      const loc = `https://settlementforge.com${hub.path}`;
      expect(hubLocs).toContain(loc);
      expect(committed, `hub ${hub.id} missing from the committed sitemap`).toContain(`<loc>${loc}</loc>`);
    }
    // The hub set = 7 terrains + 6 tiers (RE-AIMED (51), the owner's word of 2026-12-16: most-alive is gone, was 15; then
    // NEW WORDS 3, the second pass's row 145: at-war only while the Realm's door is open, was 14). A vocabulary
    // change legitimately reshapes this — regenerate the sitemap with it.
    expect(GALLERY_HUBS).toHaveLength(13);
    expect(committed).not.toContain('/gallery/at-war'); // anchored: every hub's own line is found in it above
  });

  it('the per-slug fan-out contributes nothing when suppressed or credential-less (deterministic committed file)', async () => {
    // The suite-level pin sets SITEMAP_INCLUDE_GALLERY='0'; a fresh build must
    // therefore be exactly static + hubs + the per-entry compendium fan, and since 2026-12-25 the site's own samples, whose
    // addresses open with or without a server (SAMPLE WORDS I).
    const fresh = await buildSitemap();
    const urlCount = fresh.match(/<url>/g)?.length ?? 0;
    expect(urlCount).toBe(
      staticUrls().length + galleryHubUrls().length + sampleUrls().length + compendiumEntryUrls().length,
    );
  });

  // V-19 the long tail — the per-entry Compendium fan (src/domain/compendium/
  // searchIndex.js). Every named entry becomes an indexable /compendium/<id>.
  it('fans the compendium to one URL per named entry — the enumeration-deep long tail', () => {
    const entryLocs = compendiumEntryUrls().map((u) => u.loc);
    // One URL per index entry, all unique, all under /compendium/.
    expect(entryLocs).toHaveLength(COMPENDIUM_INDEX.length);
    expect(new Set(entryLocs).size).toBe(entryLocs.length);
    for (const loc of entryLocs) {
      expect(loc.startsWith('https://settlementforge.com/compendium/')).toBe(true);
    }
    // A representative slice is present in the committed sitemap (freshness above
    // proves the whole set; this names a couple so the intent is legible).
    for (const id of ['tier-thorp', 'arch-beset-by-creatures']) {
      expect(committed, `entry ${id} missing from the committed sitemap`).toContain(
        `<loc>https://settlementforge.com/compendium/${id}</loc>`,
      );
    }
    // The bare /compendium overview stays a distinct URL, not swallowed by the fan.
    expect(entryLocs).not.toContain('https://settlementforge.com/compendium');
  });
});
