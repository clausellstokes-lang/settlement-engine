/**
 * galleryHubs.test.js — the facet-hub manifest + routing (GALLERY-2 phase 2).
 *
 * Pins:
 *   • the manifest: 13 hubs (7 terrains + 6 tiers; at-war with the Realm's door),
 *     derived from the CANONICAL vocabularies (no fork), frozen, unique paths,
 *     each with a locked query the server honors.
 *   • routing: every hub path resolves to the gallery view with the right hub
 *     params; /gallery/at-war and /gallery/most-alive resolve as HUBS, not as
 *     dossier slugs (the ordering trap); a real slug still resolves as a slug;
 *     viewToPath round-trips every hub.
 *   • crawlability posture: no hub path is guarded or noindexed.
 */
import { describe, it, expect } from 'vitest';
import { vi } from 'vitest';
import { GALLERY_HUBS, HUB_BY_PATH, resolveHub } from '../../src/lib/galleryHubs.js';
import { TERRAIN_OPTIONS, TIER_OPTIONS } from '../../src/components/gallery/galleryUtils.js';
import { resolveLocation, viewToPath } from '../../src/lib/routes.js';
import { NOINDEX_VIEWS, RETIRED_VIEWS } from '../../scripts/generate-sitemap.mjs';

describe('the hub manifest', () => {
  // RE-AIMED (51), the owner's word of 2026-12-16: was "+ the two boolean hubs (15 total)" with most-alive among them.
  // RE-AIMED (NEW WORDS 3, the second pass's row 145): was "+ the one boolean hub, at-war (14 total)"; at-war stands only while the Realm's door is open (the case below).
  it('is exactly the canonical vocabularies (13 total) while the Realm is closed', () => {
    expect(GALLERY_HUBS).toHaveLength(TERRAIN_OPTIONS.length + TIER_OPTIONS.length);
    for (const kind of TERRAIN_OPTIONS) expect(HUB_BY_PATH[`/gallery/terrain/${kind}`]).toBeTruthy();
    for (const tier of TIER_OPTIONS) expect(HUB_BY_PATH[`/gallery/tier/${tier}`]).toBeTruthy();
    expect(HUB_BY_PATH['/gallery/at-war']).toBeUndefined();
    expect(resolveHub({ facet: 'at-war' })).toBeNull();
    expect(HUB_BY_PATH['/gallery/most-alive']).toBeUndefined();
  });

  it('paths are unique and frozen; every hub carries title + blurb + a locked query', () => {
    const paths = GALLERY_HUBS.map(h => h.path);
    expect(new Set(paths).size).toBe(paths.length);
    expect(Object.isFrozen(GALLERY_HUBS)).toBe(true);
    for (const hub of GALLERY_HUBS) {
      expect(Object.isFrozen(hub)).toBe(true);
      expect(hub.title.length).toBeGreaterThan(3);
      expect(hub.blurb.length).toBeGreaterThan(20);
      expect(hub.query.filters || hub.query.sort).toBeTruthy();
    }
  });

  it('the Realm\'s door open: at-war is a collection again, with its locked query (14 total)', async () => {
    vi.resetModules();
    vi.doMock('../../src/lib/underDevelopment.js', async (orig) => ({ ...(await orig()), doorClosed: () => false }));
    const open = await import('../../src/lib/galleryHubs.js');
    expect(open.GALLERY_HUBS).toHaveLength(TERRAIN_OPTIONS.length + TIER_OPTIONS.length + 1);
    expect(open.HUB_BY_PATH['/gallery/at-war'].query.filters).toEqual({ atWar: true });
    expect(open.HUB_BY_PATH['/gallery/at-war'].title).toBe('Settlements at war');
    vi.doUnmock('../../src/lib/underDevelopment.js');
    vi.resetModules();
  });
});

describe('hub routing (the PARAM_ROUTES ordering trap)', () => {
  it('every hub path resolves to the gallery view with hub params, and resolveHub round-trips it', () => {
    for (const hub of GALLERY_HUBS) {
      const { view, params } = resolveLocation(hub.path);
      expect(view, hub.path).toBe('gallery');
      expect(params.hub, hub.path).toBeTruthy();
      expect(params.slug, hub.path).toBeUndefined();
      expect(resolveHub(params.hub)?.id, hub.path).toBe(hub.id);
    }
  });

  // RE-AIMED (51), the owner's word of 2026-12-16: /gallery/most-alive keeps its route as a hub address (never a dossier slug) and resolves to NO hub,
  // so it reaches the hub page's unknown-collection notice.
  it('/gallery/at-war and /gallery/most-alive are HUB ADDRESSES, never dossier slugs; neither names a hub today', () => {
    expect(resolveLocation('/gallery/at-war').params).toEqual({ hub: { facet: 'at-war' } });
    expect(resolveLocation('/gallery/most-alive').params).toEqual({ hub: { facet: 'most-alive' } });
    expect(resolveHub({ facet: 'most-alive' })).toBeNull();
    expect(resolveHub({ facet: 'at-war' })).toBeNull();
  });

  it('a real dossier slug still resolves as a slug', () => {
    const { view, params } = resolveLocation('/gallery/abc123xyz');
    expect(view).toBe('gallery');
    expect(params).toEqual({ slug: 'abc123xyz' });
  });

  it('an unknown hub value resolves to the gallery view with a hub param resolveHub rejects (in-page not-found)', () => {
    const { params } = resolveLocation('/gallery/terrain/lava_fields');
    expect(params.hub).toEqual({ facet: 'terrain', value: 'lava_fields' });
    expect(resolveHub(params.hub)).toBeNull();
  });

  it('viewToPath round-trips every hub (back/forward + canonical URLs)', () => {
    for (const hub of GALLERY_HUBS) {
      const { params } = resolveLocation(hub.path);
      expect(viewToPath('gallery', params)).toBe(hub.path);
    }
  });
});

describe('crawlability posture', () => {
  it('the gallery view is neither guarded, noindexed, nor retired — hubs render for anon crawlers', () => {
    expect(NOINDEX_VIEWS.has('gallery')).toBe(false);
    expect(RETIRED_VIEWS.has('gallery')).toBe(false);
  });
});
