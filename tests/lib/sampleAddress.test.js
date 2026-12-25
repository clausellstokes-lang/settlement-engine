/** @vitest-environment node */
/**
 * tests/lib/sampleAddress.test.js: EACH SAMPLE OF THE SITE HAS AN ADDRESS OF ITS OWN IN THE GALLERY (SAMPLE WORDS I, 2026-12-25): /gallery/cnocby,
 * /gallery/mossgate, /gallery/black-crag. Everything that reads such an address takes it as it takes one the server made: the routes, the site map, the
 * card of a shared link, the counted name of a page; and none of them is a word the Gallery keeps for its own lists.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SAMPLE_NAMES } from '../../src/data/samples/names.js';
import { GALLERY_HUBS } from '../../src/lib/galleryHubs.js';
import { resolveLocation, viewToPath } from '../../src/lib/routes.js';
import { pagePattern } from '../../src/lib/batchFacts.js';
import { buildSitemap, sampleUrls } from '../../scripts/generate-sitemap.mjs';
import { buildGalleryMeta, isValidGallerySlug, sampleCardFacts } from '../../api/_galleryMeta.js';
import galleryMeta from '../../api/gallery-meta.js';
import metaShell from '../../api/meta-shell.js';

afterEach(() => vi.unstubAllGlobals());

describe('the address of a sample', () => {
  it('is the three\'s, and opens the Gallery at it', () => {
    expect(SAMPLE_NAMES.map(({ slug }) => slug).slice(0, 3)).toEqual(['cnocby', 'mossgate', 'black-crag']);
    for (const { slug } of SAMPLE_NAMES) {
      expect(resolveLocation(`/gallery/${slug}`)).toMatchObject({ view: 'gallery', params: { slug } });
      expect(viewToPath('gallery', { slug })).toBe(`/gallery/${slug}`);
      expect(isValidGallerySlug(slug)).toBe(true);
      expect(pagePattern(`/gallery/${slug}`)).toBe('/gallery/:id');
    }
  });

  it('is no word the Gallery keeps for its lists, and none a made address can be', () => {
    const kept = ['terrain', 'tier', 'by', 'at-war', 'most-alive', ...GALLERY_HUBS.map((h) => h.path.split('/')[2])];
    for (const { slug } of SAMPLE_NAMES) {
      expect(kept).not.toContain(slug);
      expect(slug, 'a made address is twelve hex signs (008)').not.toMatch(/^[0-9a-f]{12}$/);
    }
    expect(new Set(SAMPLE_NAMES.map(({ slug }) => slug)).size).toBe(SAMPLE_NAMES.length);
  });

  it('stands in the site map, once', async () => {
    process.env.SITEMAP_INCLUDE_GALLERY = '0';
    const map = await buildSitemap();
    for (const { loc } of sampleUrls()) expect(map.split(`<loc>${loc}</loc>`)).toHaveLength(2);
  });
});

describe('the card of a shared link', () => {
  it('names the sample and shows its picture where the server has no row there', () => {
    const meta = buildGalleryMeta('black-crag', sampleCardFacts('black-crag'));
    expect(meta.title).toContain('Black Crag');
    expect(meta.url).toBe('https://settlementforge.com/gallery/black-crag');
    expect(meta.image).toMatch(/city/);
    expect(sampleCardFacts('0123456789ab')).toBeNull();
  });

  it.each([['the address', galleryMeta, 'https://site.test/api/gallery-meta?slug=cnocby'], ['the older form of it', metaShell, 'https://site.test/api/meta-shell?gallery=1&slug=cnocby']])('%s: so do the site\'s two handlers', async (_, handler, url) => {
    vi.stubGlobal('fetch', vi.fn(async (/** @type {any} */ at) => (String(at).endsWith('/index.html') ? new Response('<html><head><title>x</title></head><body></body></html>') : new Response('[]'))));
    const page = await (await handler(new Request(url))).text();
    expect(page).toContain('Cnocby');
    expect(page).toContain('https://site.test/gallery/cnocby');
    expect(page).not.toMatch(/noindex/);
  });
});
