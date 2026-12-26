/** @vitest-environment jsdom */
/**
 * seo.test.js — per-route document head, dynamic OG image, and JSON-LD.
 *
 * Pins the share-loop head contract:
 *   - every public route emits a coherent OG + Twitter large-image card;
 *   - a gallery item points og:image at the DYNAMIC per-slug endpoint;
 *   - the site-level WebSite/SoftwareApplication JSON-LD ships on every route;
 *   - setSharedDossierMeta names the share (title + CreativeWork) from the
 *     PUBLIC projection only — no seed/secret from the settlement blob ever
 *     reaches a meta tag or the JSON-LD.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { applyDocumentHead, DEFAULT_DESCRIPTION, VIEW_DESCRIPTIONS } from '../../src/lib/seo.js';
import { setSharedDossierMeta } from '../../src/lib/seoDossier.js';

const meta = (attr, key) =>
  document.head.querySelector(`meta[${attr}="${key}"]`)?.getAttribute('content') ?? null;
const jsonLd = (id) =>
  document.head.querySelector(`script[type="application/ld+json"]#${id}`)?.textContent ?? null;

beforeEach(() => {
  document.head.innerHTML = '';
  document.title = '';
});
afterEach(() => {
  vi.unstubAllEnvs();
});

describe('applyDocumentHead — per-route OG + Twitter', () => {
  it('a public route emits the default card + a large-image twitter card', () => {
    applyDocumentHead('pricing');
    expect(meta('property', 'og:type')).toBe('website');
    expect(meta('property', 'og:image')).toBe('https://settlementforge.com/og-craft.png');
    expect(meta('property', 'og:image:width')).toBe('1200');
    expect(meta('property', 'og:image:height')).toBe('630');
    expect(meta('property', 'og:image:type')).toBe('image/png');
    expect(meta('name', 'twitter:card')).toBe('summary_large_image');
    expect(meta('name', 'twitter:image')).toBe('https://settlementforge.com/og-craft.png');
    expect(meta('name', 'twitter:title')).toBeTruthy();
  });

  it('the site-level WebSite + SoftwareApplication JSON-LD ships on every route', () => {
    applyDocumentHead('home');
    const graph = JSON.parse(jsonLd('ld-site'));
    const types = graph['@graph'].map((n) => n['@type']);
    expect(types).toContain('WebSite');
    expect(types).toContain('SoftwareApplication');
  });

  it('a private route is marked noindex', () => {
    applyDocumentHead('account');
    expect(meta('name', 'robots')).toBe('noindex, nofollow');
  });

  // ⛔ EVERY /compare* PATH REDIRECTS to /about/what-this-is#how-we-compare
  // (routes.js redirectForView): the dedicated competitor pages were deleted and
  // the path entries survive only so old links resolve. The sitemap already
  // excluded them as RETIRED, but the runtime head did not, so a JS-executing
  // crawler got one INDEXABLE frame per path, all four carrying the generic site
  // description, for content that is a section of another page.
  it('a retired compare path is marked noindex, not left as a soft duplicate', () => {
    for (const view of ['compare', 'compare-chatgpt', 'compare-worldographer', 'compare-kanka', 'covenant', 'bounty']) {
      applyDocumentHead(view);
      expect(meta('name', 'robots'), `${view} is indexable`).toBe('noindex, nofollow');
    }
    // Control: the arm above is not passing because everything is noindex now.
    applyDocumentHead('about-what-this-is');
    expect(meta('name', 'robots')).toBe('noai, noimageai');
  });

  // The site's front door carried the generic fallback until 2026-09-18 — the one
  // deliberate DEFAULT_DESCRIPTION user, on the page a searcher meets first.
  it('/home ships its own description, not the site fallback', () => {
    applyDocumentHead('home');
    const d = meta('name', 'description');
    expect(d).toBeTruthy();
    expect(d).not.toBe(DEFAULT_DESCRIPTION);
    // X-3 4 (a) (iv), 2026-12-15: the description as the chair worded it; the tab is the site's name alone (iii).
    expect(d).toBe('Forge a settlement for your tabletop RPG: its economy, powers, people and history. Free, no account needed.');
    expect(document.title).toBe('SettlementForge');
    expect(d.length, 'a SERP snippet is truncated past ~155 characters').toBeLessThanOrEqual(155);
    expect(DEFAULT_DESCRIPTION.length, 'the site fallback is itself over the SERP limit').toBeLessThanOrEqual(155);
  });

  it('a gallery item points og:image at the DYNAMIC per-slug endpoint', () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://proj.supabase.co');
    applyDocumentHead('gallery', { slug: 'ashford-9f2' });
    expect(meta('property', 'og:type')).toBe('article');
    expect(meta('property', 'og:image')).toBe(
      'https://proj.supabase.co/functions/v1/og-image?slug=ashford-9f2',
    );
    expect(meta('name', 'twitter:image')).toContain('og-image?slug=ashford-9f2');
    expect(meta('property', 'og:image:type'), 'the drawn card is a JPEG').toBe('image/jpeg');
  });

  it('a gallery item falls back to the default card when the project URL is unset', () => {
    vi.stubEnv('VITE_SUPABASE_URL', '');
    applyDocumentHead('gallery', { slug: 'ashford-9f2' });
    expect(meta('property', 'og:image')).toBe('https://settlementforge.com/og-craft.png');
    expect(meta('property', 'og:image:type')).toBe('image/png');
  });

  it('leaving a gallery item clears the per-item CreativeWork graph', () => {
    setSharedDossierMeta({ name: 'Ashford', slug: 'ashford-9f2' });
    expect(jsonLd('ld-gallery-item')).toBeTruthy();
    applyDocumentHead('pricing'); // navigate away
    expect(jsonLd('ld-gallery-item')).toBeNull();
  });
});

describe('setSharedDossierMeta — named share + CreativeWork', () => {
  it('names the share in the title, description, and CreativeWork', () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://proj.supabase.co');
    setSharedDossierMeta({
      name: 'Ashford-on-Vell',
      slug: 'ashford-9f2',
      tier: 'town',
      settlement: { config: { terrain: 'river_valley' }, population: 2400 },
      publishedAt: '2026-07-01T00:00:00Z',
    });
    expect(document.title).toBe('Ashford-on-Vell · SettlementForge');
    expect(meta('property', 'og:title')).toContain('Ashford-on-Vell');
    // RE-AIMED (NEW WORDS 3, the second pass's row 132; NEW WORDS 4, row 263): the whole line; no terrain in it
    expect(meta('property', 'og:description')).toContain('Ashford-on-Vell');
    expect(meta('property', 'og:description')).toBe('Ashford-on-Vell, a town of 2,400 people. Forged and shared on SettlementForge.');

    const cw = JSON.parse(jsonLd('ld-gallery-item'));
    expect(cw['@type']).toBe('CreativeWork');
    expect(cw.name).toBe('Ashford-on-Vell');
    expect(cw.url).toBe('https://settlementforge.com/gallery/ashford-9f2');
    // RE-AIMED (the owner, 2026-12-26: "if they use the default gallery image we apply the filter and the paper"): the card drawn over the
    // painting, as the crawler's head has it; it is 1200 x 630 like the house card, and no PNG
    expect(cw.image).toBe('https://proj.supabase.co/functions/v1/og-image?slug=ashford-9f2');
    expect(meta('property', 'og:image')).toBe(cw.image);
    expect(meta('property', 'og:image:width')).toBe('1200');
    expect(document.querySelector('meta[property="og:image:type"]')).toBeNull();
    expect(cw.datePublished).toBe('2026-07-01T00:00:00Z');
  });

  it('a picture of the maker, and the bare painting where no card can be drawn, are not said to be the house card\'s size', () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://proj.supabase.co');
    setSharedDossierMeta({ name: 'Ashford', slug: 'ashford-9f2', tier: 'town', imageUrl: 'https://proj.supabase.co/x/cover.jpg' });
    expect(meta('property', 'og:image')).toBe('https://proj.supabase.co/x/cover.jpg');
    expect(document.querySelector('meta[property="og:image:width"]')).toBeNull();
    vi.stubEnv('VITE_SUPABASE_URL', '');
    setSharedDossierMeta({ name: 'Ashford', slug: 'ashford-9f2', tier: 'town' });
    expect(meta('property', 'og:image')).toBe('https://settlementforge.com/backgrounds/landing/village-1400.jpg');
    expect(document.querySelector('meta[property="og:image:width"]')).toBeNull();
  });

  it('names the maker in the title where the page names one', () => {
    setSharedDossierMeta({ name: 'Ashford', slug: 'ashford-9f2', tier: 'town', settlement: { population: 2400 }, maker: { displayName: 'SaltwickSam' } });
    expect(document.title).toBe('Ashford by SaltwickSam · SettlementForge');
    expect(meta('property', 'og:title')).toBe('Ashford by SaltwickSam');
  });

  it('never leaks a seed/secret from the settlement blob into the head', () => {
    setSharedDossierMeta({
      name: 'Ashford',
      slug: 'ashford-9f2',
      tier: 'town',
      // A hostile/drifted dossier carrying private fields the head must ignore.
      seed: 'DEADBEEF-SEED-1234',
      settlement: {
        population: 900,
        seed: 'blob-seed-secret',
        dmNotes: 'the vault code is 8471',
        config: { terrain: 'coast', seed: 'cfg-seed' },
      },
    });
    const head = document.head.innerHTML;
    expect(head).not.toContain('DEADBEEF-SEED-1234');
    expect(head).not.toContain('blob-seed-secret');
    expect(head).not.toContain('vault code');
    expect(head).not.toContain('cfg-seed');
    expect(/seed/i.test(head)).toBe(false);
  });

  it('is a safe no-op for a missing or nameless dossier', () => {
    expect(() => setSharedDossierMeta(null)).not.toThrow();
    expect(() => setSharedDossierMeta({ slug: 'x' })).not.toThrow();
    expect(jsonLd('ld-gallery-item')).toBeNull();
  });
});

// X-3 4 (a) (iv), with the chair's ruling of 18:54 UTC on 2026-12-15 (unit 1b): the bare address serves index.html's own
// head, which the prerender keeps; its three description values are the landing's description, so the two cannot part.
describe('the bare address carries the landing\'s description', () => {
  it('index.html\'s plain, og and twitter descriptions equal the home view\'s, to the letter', () => {
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');
    const read = (attr, key) => {
      const m = html.match(new RegExp(`<meta ${attr}="${key}" content="([^"]*)"`));
      return m ? m[1] : null;
    };
    const ruled = 'Forge a settlement for your tabletop RPG: its economy, powers, people and history. Free, no account needed.';
    expect(VIEW_DESCRIPTIONS.home).toBe(ruled);
    expect(read('name', 'description')).toBe(VIEW_DESCRIPTIONS.home);
    expect(read('property', 'og:description')).toBe(VIEW_DESCRIPTIONS.home);
    expect(read('name', 'twitter:description')).toBe(VIEW_DESCRIPTIONS.home);
  });
});
