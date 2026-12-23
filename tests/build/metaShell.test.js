/**
 * metaShell.test.js — V-19 deliverable 2 pins: the dynamic unfurl seam, the
 * unlisted class (noindex + sitemap-excluded while STILL unfurling), and the
 * Wave-D AI-crawler posture (legitimate search + unfurl bots must not be blocked).
 *
 * All pure / file-reading — no deploy, no network. The seam the fold connects
 * (V-E's /gallery?slug= unlisted; the /world/:code seed post is retired, point 129) is verified by classification
 * and card-building here so the guarantees hold before the routes exist.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { resolveMetaRoute, buildMetaForKind } from '../../api/_metaShell.js';
import { cardFactsOf, injectGalleryMeta, ORIGIN } from '../../api/_galleryMeta.js';
import { TIER_STOCK_IMAGES } from '../../src/domain/display/tierStockImage.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import metaShellHandler from '../../api/meta-shell.js';
import galleryMetaHandler from '../../api/gallery-meta.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const SUPA = 'https://proj.supabase.co';
// A share code as the retired /world route took it (dotted: `w1.<b64>.<checksum>`).
// The route is retired (point 129): such an address now classifies as nothing at all.
const RETIRED_CODE = 'w1.eyJ2IjoyfQ.0badc0de';

describe('meta-shell route resolver (the fold seam)', () => {
  it('classifies the gallery family from path OR the fold query flags; a retired seed post is inert', () => {
    // bare gallery index
    expect(resolveMetaRoute({ pathname: '/gallery' }).kind).toBe('gallery-index');
    expect(resolveMetaRoute({ pathname: '/api/meta-shell', searchParams: 'gallery=1' }).kind).toBe('gallery-index');
    // unlisted ?slug= (path form AND the merged fold form)
    for (const req of [
      { pathname: '/gallery', searchParams: 'slug=ab12' },
      { pathname: '/api/meta-shell', searchParams: 'gallery=1&slug=ab12' },
    ]) {
      const r = resolveMetaRoute(req);
      expect(r.kind).toBe('gallery-unlisted');
      expect(r.slug).toBe('ab12');
      expect(r.noindex).toBe(true);
    }
    // the retired seed post /world/<code> (path form AND the old fold form): inert
    expect(resolveMetaRoute({ pathname: '/world/Zx9-Ab' }).kind).toBe('none');
    expect(resolveMetaRoute({ pathname: '/api/meta-shell', searchParams: 'worldCode=Zx9-Ab' }).kind).toBe('none');
    expect(resolveMetaRoute({ pathname: `/world/${RETIRED_CODE}` }).kind).toBe('none');
    // anything else is inert (serve the shell unchanged)
    expect(resolveMetaRoute({ pathname: '/pricing' }).kind).toBe('none');
  });

  it('a public gallery index is indexable; an unlisted slug is NOT', () => {
    expect(resolveMetaRoute({ pathname: '/gallery' }).noindex).toBe(false);
    expect(resolveMetaRoute({ pathname: '/gallery', searchParams: 'slug=secret' }).noindex).toBe(true);
  });
});

describe('the unlisted class UNFURLS but never indexes (V-20)', () => {
  const route = resolveMetaRoute({ pathname: '/gallery', searchParams: 'slug=cryptoSlug42' });
  const dossier = { name: 'Duskhollow', tier: 'town', settlement: { population: 3400, config: { terrain: 'marsh' } } };

  // RE-AIMED (the owner, 2026-12-23: the picture uploaded for the settlement, "or the default we have set if they did not"): the drawn
  // card stood on both lines; the site's painting for a town stands now. A private link's maker gives no picture.
  it('builds a real per-item card (title + coarse facts + the painting for its size) yet flags noindex', () => {
    const m = buildMetaForKind(route, dossier, { supabaseUrl: SUPA });
    // Unfurls as ITSELF: the party sees the settlement, not a generic card.
    expect(m.title).toContain('Duskhollow');
    expect(m.description).toContain('Duskhollow');
    expect(m.image).toBe(`${ORIGIN}${TIER_STOCK_IMAGES.village}`);
    // Reachable only by exact link: the URL keeps the ?slug= form, and noindex.
    expect(m.url).toBe(`${ORIGIN}/gallery?slug=cryptoSlug42`);
    expect(m.noindex).toBe(true);
  });

  it('takes its few facts from the row the link is served by, and nothing else', () => {
    const facts = cardFactsOf({ name: 'Duskhollow', tier: 'town', unlisted: true, author_name: 'SaltwickSam', dossier: { population: 3400, secret: 'unsaid' } });
    expectAbsentWithAnchor(JSON.stringify(facts), 'unsaid', '3400');
    const m = buildMetaForKind(route, facts, { supabaseUrl: SUPA });
    expect(m.cardTitle).toBe('Duskhollow by SaltwickSam'); // the name the link's own page shows
    expect(m.description).toBe('Duskhollow, a town of 3,400 people. Forged and shared on SettlementForge.');
    expect(cardFactsOf(null)).toBeNull();
  });

  it('degrades to a generic-but-per-slug noindex card when the record is missing (no leak)', () => {
    const m = buildMetaForKind(route, null, { supabaseUrl: SUPA });
    expect(m.noindex).toBe(true);
    expect(m.image).toBe(`${SUPA}/functions/v1/og-image?slug=cryptoSlug42`);
    expect(m.title).toMatch(/settlement/i);
  });

  it('the served HTML carries robots:noindex, so the shared card unfurls yet stays out of the index', () => {
    const shell = readFileSync(join(ROOT, 'index.html'), 'utf8');
    const m = buildMetaForKind(route, dossier, { supabaseUrl: SUPA });
    const out = injectGalleryMeta(shell, m);
    expect(out).toMatch(/<meta name="robots" content="noindex, nofollow"/);
    // The card is still present (unfurl works): title + the painting injected, not at the house card's size.
    expect(out).toContain('og:title" content="Duskhollow');
    expect(out).toContain(`og:image" content="${ORIGIN}${TIER_STOCK_IMAGES.village}"`);
    // anchored: the line above finds the card's own picture in the same page
    expect(out).not.toMatch(/og:image:(?:width|height)/);
  });
});

// Fix wave 4 (idx36): every dynamically served kind claims ITSELF as canonical.
// The shell arrives carrying the prerendered homepage canonical; the injector
// must replace it with the page's own URL (== og:url) for every route kind.
describe('every served kind is its OWN canonical (never the homepage)', () => {
  const shellWithHomeCanonical =
    '<html><head><title>SF</title>' +
    '<link rel="canonical" href="https://settlementforge.com/" />' +
    '</head><body><div id="root"></div></body></html>';

  const KINDS = [
    { req: { pathname: '/gallery' }, label: 'gallery-index' },
    { req: { pathname: '/gallery', searchParams: 'slug=cryptoSlug42' }, label: 'gallery-unlisted' },
  ];

  for (const { req, label } of KINDS) {
    it(`${label}: served canonical == og:url == the page's own URL`, () => {
      const m = buildMetaForKind(resolveMetaRoute(req), null, { supabaseUrl: SUPA });
      const out = injectGalleryMeta(shellWithHomeCanonical, m);
      const canonical = (out.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i) || [])[1];
      const ogUrl = (out.match(/<meta\s+property="og:url"\s+content="([^"]*)"/i) || [])[1];
      expect(canonical, `${label} canonical`).toBe(m.url);
      expect(ogUrl, `${label} og:url`).toBe(m.url);
      expect(out).not.toContain('<link rel="canonical" href="https://settlementforge.com/" />');
    });
  }
});

// POINT 129 — the seed post is RETIRED (the product takes no seed from a person): a
// /world/ address builds no card, and no view is left for the noindex set to name.
describe('the retired seed post builds no card', () => {
  it('a /world/ address, valid-looking or not, builds no meta at all', () => {
    for (const pathname of [`/world/${RETIRED_CODE}`, '/world/not-a-real-code']) {
      const route = resolveMetaRoute({ pathname });
      expect(route.kind).toBe('none');
      expect(buildMetaForKind(route, null, { supabaseUrl: SUPA })).toBeNull();
    }
  });

  it('no view named world is left on the SPA + sitemap side', async () => {
    const { NOINDEX_VIEWS } = await import('../../src/lib/seo.js');
    const { isKnownView } = await import('../../src/lib/routes.js');
    expect(NOINDEX_VIEWS.has('world')).toBe(false);
    expect(isKnownView('world')).toBe(false);
    expect(NOINDEX_VIEWS.has('settlements'), 'anchor: the noindex set was read').toBe(true);
  });
});

// SB4 — HANDLER-LEVEL pins: the previous suite only exercised the pure halves,
// so the I/O shell (what production actually serves) had zero coverage. fetch is
// stubbed; no network.
describe('the meta-shell + gallery-meta HANDLERS serve what the pure halves promise (SB4)', () => {
  const SHELL_HTML =
    '<html><head><title>SF</title>' +
    '<link rel="canonical" href="https://settlementforge.com/" />' +
    '<meta name="robots" content="noai, noimageai" />' +
    '</head><body><div id="root"></div></body></html>';

  /** Stub fetch: serve the shell for /index.html, 404 anything else (RPCs). */
  function stubFetch({ shellOk = true } = {}) {
    vi.stubGlobal('fetch', vi.fn(async (url) => {
      if (String(url).endsWith('/index.html') && shellOk) {
        return new Response(SHELL_HTML, { status: 200, headers: { 'content-type': 'text/html' } });
      }
      return new Response('not found', { status: 404 });
    }));
  }
  afterEach(() => vi.unstubAllGlobals());

  it('a request in the retired world form serves the shell unchanged: no card, no world canonical', async () => {
    stubFetch();
    const res = await metaShellHandler(new Request(`https://x.test/api/meta-shell?worldCode=${encodeURIComponent(RETIRED_CODE)}`));
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toBe(SHELL_HTML);
    expect(html).not.toContain('/world/');
  });

  it('an unlisted request adds the private no-store posture on top of noindex', async () => {
    stubFetch();
    const res = await metaShellHandler(new Request('https://x.test/api/meta-shell?gallery=1&slug=s3cr3t'));
    expect(res.status).toBe(200);
    expect(res.headers.get('x-robots-tag')).toBe('noindex');
    expect(res.headers.get('cache-control')).toBe('private, no-store');
  });

  // The site's own button copies /gallery?slug=<slug> for a settlement in the Gallery (MakerSharing.jsx :: addressFor, galleryUtils.js).
  it('a Gallery settlement\'s address in the ?slug= form draws the card its /gallery/<slug> page draws, and may be indexed', async () => {
    const asked = [];
    vi.stubGlobal('fetch', vi.fn(async (url, init) => {
      const rpc = String(url).split('/rpc/')[1];
      if (!rpc) return new Response(SHELL_HTML, { status: 200, headers: { 'content-type': 'text/html' } });
      asked.push([rpc, JSON.parse(init.body)]);
      const answers = {
        get_unlisted_dossier: [],
        get_gallery_dossier: [{ name: 'Duskhollow', tier: 'town', population: 3400, maker_name: 'MarrowQuill', gallery_image_url: '' }],
        get_gallery_summaries: [{ gallery_summary: 'A marsh town with one dry road.' }],
      };
      return new Response(JSON.stringify(answers[rpc]), { status: 200, headers: { 'content-type': 'application/json' } });
    }));
    vi.stubEnv('VITE_SUPABASE_URL', SUPA);
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon');
    vi.resetModules();
    const { default: shell } = await import('../../api/meta-shell.js');
    const { default: page } = await import('../../api/gallery-meta.js');
    const res = await shell(new Request('https://x.test/api/meta-shell?gallery=1&slug=ab12cd34ef56'));
    const html = await res.text();
    expect(asked).toEqual([
      ['get_unlisted_dossier', { p_slug: 'ab12cd34ef56' }],
      ['get_gallery_dossier', { dossier_slug: 'ab12cd34ef56' }],
      ['get_gallery_summaries', { p_slugs: ['ab12cd34ef56'] }],
    ]);
    expect(html).toContain('Duskhollow by MarrowQuill');
    expect(html).toContain('A marsh town with one dry road.');
    expect(html).toBe(await (await page(new Request('https://x.test/api/gallery-meta?slug=ab12cd34ef56'))).text());
    expect((html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i) || [])[1]).toBe('https://x.test/gallery/ab12cd34ef56');
    expect(res.headers.get('x-robots-tag')).toBeNull();
    expect(res.headers.get('cache-control')).toMatch(/^public,/);
    vi.unstubAllEnvs();
  });

  it('the gallery index serves indexable (no x-robots-tag), its own canonical', async () => {
    stubFetch();
    const res = await metaShellHandler(new Request('https://x.test/api/meta-shell?gallery=1'));
    expect(res.status).toBe(200);
    expect(res.headers.get('x-robots-tag')).toBeNull();
    const html = await res.text();
    expect((html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i) || [])[1]).toBe('https://x.test/gallery');
  });

  it('shell-fetch failure NEVER redirects into a rewritten route (the /gallery 302 loop)', async () => {
    stubFetch({ shellOk: false });
    // /gallery rewrites into meta-shell (vercel.json), so a /gallery redirect
    // under a shell outage re-enters this very handler forever. `/` is static.
    const r1 = await metaShellHandler(new Request('https://x.test/api/meta-shell?gallery=1'));
    expect(r1.status).toBe(302);
    expect(r1.headers.get('location')).toBe('https://x.test/');
    const r2 = await galleryMetaHandler(new Request('https://x.test/api/gallery-meta?slug=abc'));
    expect(r2.status).toBe(302);
    expect(r2.headers.get('location')).toBe('https://x.test/');
  });
});

// SB4 — the REAL deployed shell: production handlers fetch the PRERENDERED
// dist/index.html (which carries the homepage canonical the injector must
// replace), not the committed index.html the pure tests read. Gated like every
// dist read (a stale dist would make it vacuous).
describe('the dynamic injection holds against the ACTUAL dist shell (VERIFY_DIST)', () => {
  const requireDistRead = process.env.VERIFY_DIST === '1';

  it.skipIf(!requireDistRead)('dist/index.html carries the home canonical, and every dynamic kind replaces it', () => {
    const distIndex = join(ROOT, 'dist', 'index.html');
    expect(existsSync(distIndex), 'dist/index.html missing — run npm run build').toBe(true);
    const shell = readFileSync(distIndex, 'utf8');
    // The precondition that makes canonical replacement load-bearing.
    expect(shell).toMatch(/<link rel="canonical" href="https:\/\/settlementforge\.com\/" \/>/);
    for (const req of [
      { pathname: '/gallery' },
      { pathname: '/gallery', searchParams: 'slug=zz9' },
    ]) {
      const m = buildMetaForKind(resolveMetaRoute(req), null, { supabaseUrl: SUPA });
      const out = injectGalleryMeta(shell, m);
      const canonical = (out.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i) || [])[1];
      expect(canonical, `${req.pathname} canonical`).toBe(m.url);
      expect(out).not.toContain('<link rel="canonical" href="https://settlementforge.com/" />');
    }
  });
});

describe('unlisted is sitemap-excluded BY CONSTRUCTION', () => {
  it('the sitemap draws gallery slugs ONLY from the PUBLIC list RPC — no unlisted source', () => {
    const src = readFileSync(join(ROOT, 'scripts/generate-sitemap.mjs'), 'utf8');
    // The only network slug source is the public listing RPC…
    expect(src).toContain('list_gallery_dossiers');
    // …and no unlisted reader ever feeds the sitemap.
    expect(src).not.toMatch(/get_unlisted_dossier|list_unlisted|unlisted_slug/);
  });
});

describe('Wave-D AI-crawler posture does NOT block legitimate search / unfurl bots', () => {
  const robots = readFileSync(join(ROOT, 'public/robots.txt'), 'utf8');

  // Parse robots.txt into { agent: [disallow lines] } groups.
  const groups = (() => {
    const g = {};
    let current = [];
    for (const raw of robots.split(/\r?\n/)) {
      const line = raw.replace(/#.*$/, '').trim();
      if (!line) continue;
      const ua = line.match(/^User-agent:\s*(.+)$/i);
      if (ua) {
        const name = ua[1].trim();
        g[name] = g[name] || [];
        current = g[name];
        continue;
      }
      const dis = line.match(/^Disallow:\s*(.*)$/i);
      if (dis) current.push(dis[1].trim());
    }
    return g;
  })();

  it('legitimate search + social-unfurl bots are not named with a site-wide block', () => {
    // These must ride the permissive `User-agent: *` group (Allow: /), never get
    // their own Disallow: / — a block here silently kills indexing OR unfurls.
    const mustNotBeBlocked = [
      'Googlebot', 'Bingbot', 'DuckDuckBot', 'Applebot',
      'Slackbot', 'Twitterbot', 'facebookexternalhit', 'LinkedInBot', 'Discordbot',
      'TelegramBot', 'WhatsApp',
    ];
    for (const bot of mustNotBeBlocked) {
      const blocked = (groups[bot] || []).includes('/');
      expect(blocked, `${bot} is blocked site-wide in robots.txt`).toBe(false);
    }
    // The wildcard group exists and allows crawling.
    expect(robots).toMatch(/User-agent:\s*\*/);
    expect(robots).toMatch(/^Allow:\s*\/$/m);
  });

  it('the model/AI-training crawlers ARE reserved (defense in depth, still enforced)', () => {
    for (const bot of ['GPTBot', 'ClaudeBot', 'Google-Extended', 'CCBot', 'Bytespider',
      'ChatGPT-User', 'Claude-User', 'Claude-Agent', 'GoogleOther', 'Google-CloudVertexBot', 'Google-Agent', 'Google-GeminiNotebook',
      'meta-externalagent', 'Meta-ExternalFetcher', 'Applebot-Extended', 'Amazonbot', 'Amzn-SearchBot', 'Amzn-User',
      'MistralAI-Training', 'MistralAI-Index', 'MistralAI-User', 'PerplexityBot', 'Perplexity-User', 'DuckAssistBot', 'GrokBot', 'cohere-ai',
      'Diffbot', 'FirecrawlAgent', 'Scrapy', '__usage_ai-training']) {
      expect((groups[bot] || []).includes('/'), `${bot} should be reserved`).toBe(true);
    }
  });

  it('the sitemap is declared so crawlers find the canonical URL set without the JS link graph', () => {
    expect(robots).toMatch(/^Sitemap:\s*https:\/\/settlementforge\.com\/sitemap\.xml$/m);
  });
});
