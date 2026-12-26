/**
 * injectGalleryMeta.test.js — the per-slug gallery prerender injector (Wave 4h).
 *
 * Pins the PURE half of the /gallery/:slug unfurl (api/_galleryMeta.js): the meta
 * builder and the HTML injector. The I/O shell (api/gallery-meta.js — Supabase +
 * index.html fetch) is intentionally out of scope here; this proves the transforms
 * a scraper actually consumes.
 */
import { describe, test, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildGalleryMeta,
  injectGalleryMeta,
  galleryCardImage,
  isValidGallerySlug,
  ORIGIN,
  SITE_NAME,
} from '../../api/_galleryMeta.js';
import { sharedDossierLine } from '../../src/lib/sharedDossierLine.js';
import { TIER_ORDER } from '../../src/data/constants.js';
import { TIER_STOCK_IMAGES, tierStockImage } from '../../src/domain/display/tierStockImage.js';

const SUPA = 'https://proj.supabase.co';

// A representative slice of index.html — property-before-content order, the real one.
const SAMPLE_HTML = `<!doctype html>
<html>
  <head>
    <title>SettlementForge</title>
    <meta name="description" content="Default description." />
    <meta property="og:site_name" content="SettlementForge" />
    <meta property="og:title" content="SettlementForge — default" />
    <meta property="og:description" content="Default og description." />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="https://settlementforge.com/" />
    <meta property="og:image" content="https://settlementforge.com/og-craft.png" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="SettlementForge — default" />
    <meta name="twitter:description" content="Default og description." />
    <meta name="twitter:image" content="https://settlementforge.com/og-craft.png" />
    <link rel="canonical" href="https://settlementforge.com/" />
  </head>
  <body><div id="root"></div></body>
</html>`;

describe('buildGalleryMeta', () => {
  test('upgrades to the real name + coarse facts when a dossier row is present', () => {
    const meta = buildGalleryMeta(
      'oakmere',
      { name: 'Oakmere', tier: 'town', settlement: { population: 8200, config: { terrain: 'river_valley' } } },
      { origin: ORIGIN, supabaseUrl: SUPA },
    );
    expect(meta.title).toBe(`Oakmere · ${SITE_NAME}`);
    // en-US grouped, device-stable. RE-AIMED (NEW WORDS 3, the second pass's row 132; NEW WORDS 4, row 263): the whole line
    expect(meta.description).toBe('Oakmere, a town of 8,200 people. Forged and shared on SettlementForge.');
    expect(meta.description).toContain('8,200');
    expect(meta.url).toBe(`${ORIGIN}/gallery/oakmere`);
    // RE-AIMED (the owner, 2026-12-23: "it should send a picture of whatever image the user put in or the default we have set if they
    // did not"): the drawn card stood here; the site's painting for a town stands now
    // RE-AIMED (the owner, 2026-12-26: "if they use the default gallery image we apply the filter and the paper"): the card drawn over it
    expect(meta.image).toBe(`${SUPA}/functions/v1/og-image?slug=oakmere`);
    expect(meta.type).toBe('article');
  });

  test('degrades to a generic-but-still-per-slug card when the row is missing', () => {
    const meta = buildGalleryMeta('mystery-slug', null, { origin: ORIGIN, supabaseUrl: SUPA });
    expect(meta.title).toBe(`Shared settlement · ${SITE_NAME}`);
    expect(meta.description).toBe('A settlement forged and shared on SettlementForge.');
    // URL + image stay per-slug even without a DB row.
    expect(meta.url).toBe(`${ORIGIN}/gallery/mystery-slug`);
    expect(meta.image).toBe(`${SUPA}/functions/v1/og-image?slug=mystery-slug`);
  });

  test('card image falls back to the static default without a supabase origin', () => {
    expect(galleryCardImage('slug', '')).toBe(`${ORIGIN}/og-craft.png`);
    expect(galleryCardImage('', SUPA)).toBe(`${ORIGIN}/og-craft.png`);
  });

  // ── ODQ §934.32 — A SHARED TOWN DOES NOT UNFURL AS THE HOUSE LOGO ──────────
  // The owner: the stock tier images are "the default image when they are
  // shared". Where the dynamic per-settlement card is unavailable, the fallback
  // was og-craft.png — the same plaque for a thorp and a metropolis — so a link
  // to a real generated place previewed as an advertisement for the site.
  test('without the dynamic card, a known tier unfurls as its stock painting', () => {
    const image = galleryCardImage('slug', '', { tier: 'town' }, ORIGIN);
    expect(image).toBe(`${ORIGIN}${TIER_STOCK_IMAGES.village}`);
    // ⛔ ABSOLUTE, NOT ROOT-RELATIVE. An OG consumer is a crawler on another
    // host; a `/backgrounds/...` og:image is simply dropped, and nothing in a
    // unit test of the string would notice unless this is asserted.
    expect(image.startsWith('https://'), `og:image is not absolute: ${image}`).toBe(true);
    // The whole ladder, through the real builder, not just one rung.
    for (const tier of TIER_ORDER) {
      const meta = buildGalleryMeta('slug', { name: 'Oakmere', tier }, { origin: ORIGIN, supabaseUrl: '' });
      expect(meta.image, `${tier} shares as the generic card`).toBe(`${ORIGIN}${tierStockImage(tier)}`);
    }
  });

  test("the owner's own image outranks the stock painting in the share head", () => {
    const own = 'https://cdn.example/oakmere.jpg';
    expect(galleryCardImage('slug', '', { tier: 'town', imageUrl: own }, ORIGIN)).toBe(own);
    expect(galleryCardImage('slug', '', { tier: 'town', image_url: own }, ORIGIN)).toBe(own);
  });

  // THE CARD OF A SHARED LINK (the owner, 2026-12-23): the picture uploaded for the settlement, else the painting for its size; the
  // maker's own short description, else the line of size and people
  // RE-AIMED (the owner, 2026-12-26): with the server at hand the card drawn over the painting stands where the bare painting stood
  test('with the server at hand, the uploaded picture comes first, and the drawn card stands wherever there is none', () => {
    const own = 'https://proj.supabase.co/storage/v1/object/public/gallery-images/u/cover.jpg';
    expect(galleryCardImage('slug', SUPA, { tier: 'town', gallery_image_url: own }, ORIGIN)).toBe(own);
    for (const tier of TIER_ORDER) expect(galleryCardImage('slug', SUPA, { tier, imageUrl: ' ' }, ORIGIN), tier).toBe(`${SUPA}/functions/v1/og-image?slug=slug`);
    expect(galleryCardImage('slug', SUPA, null, ORIGIN)).toBe(`${SUPA}/functions/v1/og-image?slug=slug`);
    expect(galleryCardImage('slug', SUPA, { tier: 'atlantis' }, ORIGIN)).toBe(`${SUPA}/functions/v1/og-image?slug=slug`);
  });

  test("the card says the maker's Summary, else the first words of their Description, else the line", () => {
    const card = (said) => buildGalleryMeta('oakmere', { name: 'Oakmere', tier: 'town', settlement: { population: 640 }, ...said }, { origin: ORIGIN }).description;
    expect(card({ summary: '  The last ferry before the falls. ', description: '<p>Long words.</p>' })).toBe('The last ferry before the falls.');
    expect(card({ summary: '', description: '<h3>The ferry</h3><p>Nine families &amp; one <b>bell</b>.</p>' })).toBe('The ferry Nine families & one bell.');
    expect(card({ summary: null, description: '<p> </p>' })).toBe('Oakmere, a town of 640 people. Forged and shared on SettlementForge.');
    const long = card({ description: `<p>${'word '.repeat(90)}</p>` });
    expect(long.length).toBeLessThanOrEqual(201);
    expect(long.endsWith('word\u2026'), long).toBe(true);
  });

  test("a settlement's picture is never declared at the house card's size, and its words cannot leave their attribute", () => {
    const shell = SAMPLE_HTML.replace('<meta name="twitter:card"', '<meta property="og:image:width" content="1200" />\n    <meta property="og:image:height" content="630" />\n    <meta name="twitter:card"');
    const out = injectGalleryMeta(shell, buildGalleryMeta('oakmere', { name: 'Oakmere', tier: 'town', summary: '"><script>x</script>' }, { origin: ORIGIN }));
    expect(out).toContain(`<meta property="og:image" content="${ORIGIN}${TIER_STOCK_IMAGES.village}" />`);
    // anchored: the line above finds the card's own picture in the same page
    expect(out).not.toMatch(/og:image:(?:width|height)/);
    expect(out).toContain('content="Oakmere: a settlement shared on SettlementForge"');
    // anchored: the line above finds the card's own words in the same page
    expect(out).not.toContain('<script>x');
    // the house card keeps its own size
    expect(injectGalleryMeta(shell, { image: `${ORIGIN}/og-craft.png` })).toMatch(/og:image:width" content="1200"/);
  });

  test('an unknown tier still degrades to the house card, never to a guess', () => {
    // anchored: the arm above proves a KNOWN tier resolves through this same
    // call, so this is a refusal to guess and not a dead fallback.
    expect(galleryCardImage('slug', '', { tier: 'atlantis' }, ORIGIN)).toBe(`${ORIGIN}/og-craft.png`);
    expect(galleryCardImage('slug', '', {}, ORIGIN)).toBe(`${ORIGIN}/og-craft.png`);
  });
});

describe('the slug bound — the og-image twin', () => {
  // og-image (supabase/functions/og-image/index.ts) refuses anything outside
  // /^[A-Za-z0-9_-]{1,64}$/ before it will touch an RPC. This head keys on the
  // same value and must agree on what a slug IS: an out-of-bound value must not
  // mint a self-canonical page for a nonexistent dossier, nor an unbounded image
  // argument. In-bound slugs are untouched.
  const OVER_LONG = 'a'.repeat(65);

  test('an in-bound slug still gets its per-slug card', () => {
    expect(isValidGallerySlug('oak-mere_42')).toBe(true);
    const meta = buildGalleryMeta('oak-mere_42', null, { origin: ORIGIN, supabaseUrl: SUPA });
    expect(meta.url).toBe(`${ORIGIN}/gallery/oak-mere_42`);
    expect(meta.image).toBe(`${SUPA}/functions/v1/og-image?slug=oak-mere_42`);
  });

  // ⚠️ THIS WAS `test.each([…literal rows…])('%s …', (_label, slug) => …)` AND THE
  // ROWS ARE UNCHANGED — only the callback's PARAMETER is gone. The lighting census
  // (tests/lint/sovereigntyLightingContract.walker.test.js) refuses to credit ANY
  // registration callback that declares a parameter, and `each` exists to hand the row
  // to one, so this whole file's five assertions ran, passed, and were credited in NO
  // title census. An inline literal table does not fix that — this table was ALREADY
  // literal; see `staticTableRows`' corrected header, where 51 files in this same state
  // are counted. The reformat that works is exactly this one: a plain parameterless
  // test looping over the rows in its body with a per-row label. The rows are collected
  // rather than asserted one at a time, so a break now reports EVERY failing slug
  // instead of only the first — which is what the `each` form gave up in exchange.
  test('out-of-bound slugs degrade to the collection URL + default card', () => {
    const wrong = [];
    for (const [label, slug] of [
      ['a path separator', 'a b/c'],
      ['a query injection', 'oak?x=1'],
      ['an angle bracket', '<script>'],
      ['an over-long token', OVER_LONG],
      ['an empty slug', ''],
    ]) {
      if (isValidGallerySlug(slug)) { wrong.push(`${label}: accepted as a valid slug`); continue; }
      const meta = buildGalleryMeta(slug, null, { origin: ORIGIN, supabaseUrl: SUPA });
      if (meta.url !== `${ORIGIN}/gallery`) wrong.push(`${label}: url ${meta.url}`);
      if (meta.image !== `${ORIGIN}/og-craft.png`) wrong.push(`${label}: image ${meta.image}`);
      // Nothing junk is reflected into the head at all.
      if (meta.url.includes(slug.slice(0, 8) || 'never')) wrong.push(`${label}: junk reflected into ${meta.url}`);
    }
    expect(wrong, `an out-of-bound slug reached the head:\n  ${wrong.join('\n  ')}`).toEqual([]);
  });

  test('the bound accepts the full 64-character width', () => {
    const maxWidth = 'z'.repeat(64);
    expect(isValidGallerySlug(maxWidth)).toBe(true);
    expect(buildGalleryMeta(maxWidth, null, { origin: ORIGIN }).url).toBe(`${ORIGIN}/gallery/${maxWidth}`);
  });

  test('a non-string slug is never a slug', () => {
    for (const bad of [null, undefined, 42, {}, ['a']]) expect(isValidGallerySlug(bad)).toBe(false);
  });
});

describe('injectGalleryMeta', () => {
  const meta = {
    title: 'Oakmere · SettlementForge',
    description: 'Oakmere, a town. Living settlement.',
    image: `${SUPA}/functions/v1/og-image?slug=oakmere`,
    url: `${ORIGIN}/gallery/oakmere`,
    type: 'article',
  };

  test('rewrites the document title', () => {
    expect(injectGalleryMeta(SAMPLE_HTML, meta)).toContain('<title>Oakmere · SettlementForge</title>');
  });

  test('rewrites og: + twitter: title/description/image and og:url/og:type', () => {
    const out = injectGalleryMeta(SAMPLE_HTML, meta);
    expect(out).toContain('<meta property="og:title" content="Oakmere" />');
    // a card's own title stands on the card alone, the page's in the browser's tab
    const carded = injectGalleryMeta(SAMPLE_HTML, { ...meta, cardTitle: 'Oakmere by SaltwickSam' });
    expect(carded).toContain('<meta name="twitter:title" content="Oakmere by SaltwickSam" />');
    expect(carded).toContain('<title>Oakmere · SettlementForge</title>');
    expect(out).toContain('<meta name="twitter:title" content="Oakmere" />');
    expect(out).toContain('<meta property="og:description" content="Oakmere, a town. Living settlement." />');
    expect(out).toContain('<meta name="twitter:description" content="Oakmere, a town. Living settlement." />');
    expect(out).toContain(`<meta property="og:image" content="${SUPA}/functions/v1/og-image?slug=oakmere" />`);
    expect(out).toContain(`<meta name="twitter:image" content="${SUPA}/functions/v1/og-image?slug=oakmere" />`);
    expect(out).toContain(`<meta property="og:url" content="${ORIGIN}/gallery/oakmere" />`);
    expect(out).toContain('<meta property="og:type" content="article" />');
    // The plain description meta upgrades too.
    expect(out).toContain('<meta name="description" content="Oakmere, a town. Living settlement." />');
  });

  test('leaves the default og:image untouched once overwritten (no stale default remains)', () => {
    const out = injectGalleryMeta(SAMPLE_HTML, meta);
    expect(out).not.toContain('<meta property="og:image" content="https://settlementforge.com/og-craft.png" />');
    // og:site_name (not targeted) is preserved.
    expect(out).toContain('<meta property="og:site_name" content="SettlementForge" />');
  });

  test('escapes HTML-significant characters in injected values', () => {
    const out = injectGalleryMeta(SAMPLE_HTML, {
      title: 'A & B <script>',
      description: 'has "quotes" & <tags>',
    });
    expect(out).toContain('<title>A &amp; B &lt;script&gt;</title>');
    expect(out).toContain('content="A &amp; B &lt;script&gt;"'); // og:title attr
    expect(out).toContain('content="has &quot;quotes&quot; &amp; &lt;tags&gt;"');
    // no raw injection escaped through
    expect(out).not.toContain('<script>');
  });

  test('a dollar sign in a name or an address stands as it is, and copies nothing of the page into the head', () => {
    const odd = "Coin$& $' $1 $$ Hollow";
    const at = `${ORIGIN}/x$'$&$1`;
    for (const html of [SAMPLE_HTML, '<html><head><title>SF</title></head><body></body></html>']) {
      const out = injectGalleryMeta(html, { title: odd, description: odd, url: at });
      expect(out).toContain(`<title>${odd.replace('&', '&amp;')}</title>`);
      expect(out).toContain(`<meta property="og:title" content="${odd.replace('&', '&amp;')}" />`);
      expect(out).toContain(`<link rel="canonical" href="${at.replace('&', '&amp;')}" />`);
      expect(out).toContain(`<meta property="og:url" content="${at.replace('&', '&amp;')}" />`);
      expect(out.match(/<body>/g)).toHaveLength(1);
    }
  });

  test('inserts a missing tag before </head> rather than dropping it', () => {
    const noOgUrl = SAMPLE_HTML.replace(/\s*<meta property="og:url"[^>]*>/, '');
    const out = injectGalleryMeta(noOgUrl, { url: `${ORIGIN}/gallery/x` });
    expect(out).toContain(`<meta property="og:url" content="${ORIGIN}/gallery/x" />`);
    expect(out.indexOf('og:url')).toBeLessThan(out.indexOf('</head>'));
  });

  test('is a no-op for empty meta / non-string html', () => {
    expect(injectGalleryMeta(SAMPLE_HTML, null)).toBe(SAMPLE_HTML);
    expect(injectGalleryMeta(SAMPLE_HTML, {})).toBe(SAMPLE_HTML);
    expect(injectGalleryMeta(undefined, meta)).toBe(undefined);
  });

  // Fix wave 4 (idx36 / SEO bar 14): a dynamically served page must claim
  // ITSELF as canonical. The fetched shell carries the prerendered HOMEPAGE
  // canonical; before this fix it rode through untouched, telling crawlers to
  // fold every gallery/world card into `/`.
  describe('canonical == og:url (never the homepage)', () => {
    test('replaces the shell homepage canonical with the served page own URL', () => {
      const out = injectGalleryMeta(SAMPLE_HTML, meta);
      expect(out).toContain(`<link rel="canonical" href="${ORIGIN}/gallery/oakmere" />`);
      expect(out).not.toContain('<link rel="canonical" href="https://settlementforge.com/" />');
      // Lockstep: the canonical href equals the og:url content, exactly.
      const canonical = (out.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i) || [])[1];
      const ogUrl = (out.match(/<meta\s+property="og:url"\s+content="([^"]*)"/i) || [])[1];
      expect(canonical).toBe(ogUrl);
      expect(canonical).toBe(meta.url);
    });

    test('inserts a canonical before </head> when the shell lacks one', () => {
      const noCanonical = SAMPLE_HTML.replace(/\s*<link rel="canonical"[^>]*>/, '');
      const out = injectGalleryMeta(noCanonical, { url: `${ORIGIN}/gallery/x` });
      expect(out).toContain(`<link rel="canonical" href="${ORIGIN}/gallery/x" />`);
      expect(out.indexOf('rel="canonical"')).toBeLessThan(out.indexOf('</head>'));
    });

    test('without meta.url the canonical is left untouched', () => {
      const out = injectGalleryMeta(SAMPLE_HTML, { title: 'Just a title' });
      expect(out).toContain('<link rel="canonical" href="https://settlementforge.com/" />');
    });
  });

  // V-20 unlisted class: noindex stamps robots:noindex over the static
  // reservation while the card still unfurls; the public path never sets it.
  test('meta.noindex stamps robots:noindex, nofollow (unlisted); absent leaves robots alone', () => {
    const withRobots = SAMPLE_HTML.replace(
      '<title>SettlementForge</title>',
      '<meta name="robots" content="noai, noimageai" />\n    <title>SettlementForge</title>',
    );
    const unlisted = injectGalleryMeta(withRobots, { ...meta, noindex: true });
    expect(unlisted).toContain('<meta name="robots" content="noindex, nofollow" />');
    expect(unlisted).not.toContain('noai, noimageai');
    // The card still unfurls — title/image are present.
    expect(unlisted).toContain('<meta property="og:title" content="Oakmere" />');
    // Public path (no noindex) leaves the reservation untouched.
    const publicOut = injectGalleryMeta(withRobots, meta);
    expect(publicOut).toContain('<meta name="robots" content="noai, noimageai" />');
  });
});

// R-4 lane P-6 follow-up (verify finding): the crawler head must agree with the client head (src/lib/seoDossier.js).
// RE-AIMED (NEW WORDS 2, row 23): the line names no terrain now (the picture beside it does), so the agreement is held on
// the whole line, and no record of a terrain, old or new, reaches either head.
describe('the shared line and its twin (crawler head = client head)', () => {
  const REPO = join(dirname(fileURLToPath(import.meta.url)), '../..');
  const stripped = (rel) => readFileSync(join(REPO, rel), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/(^|[^:])\/\/[^\n]*/g, '$1 ');

  const LINE = 'Oakmere, a town. Forged and shared on SettlementForge.';
  const lineOf = (dossier) => buildGalleryMeta('oakmere', { name: 'Oakmere', tier: 'town', ...dossier }, { origin: ORIGIN }).description;

  test('a legacy record whose two terrains contradict each other prints neither', () => {
    expect(lineOf({ settlement: { config: { terrainType: 'riverside', terrain: 'coastal' } } })).toBe(LINE);
  });

  test("the 'auto' facet sentinel never reaches a crawler description", () => {
    expect(lineOf({ terrain: 'auto', settlement: { config: { terrainType: 'hills' } } })).toBe(LINE);
  });

  test('legacy fixture-only config.terrain is not printed either', () => {
    expect(lineOf({ settlement: { config: { terrain: 'river_valley' } } })).toBe(LINE);
  });

  test('with only a name to go on, and with a figure and no size, the line still says what it is', () => {
    expect(lineOf({ tier: undefined })).toBe('Oakmere, a settlement forged and shared on SettlementForge.');
    expect(lineOf({ tier: undefined, settlement: { population: 640 } })).toBe('Oakmere, a settlement of 640 people. Forged and shared on SettlementForge.');
  });

  test('TWIN PARITY: both heads spell the identical line, neither reads a terrain', () => {
    const spelled = ['api/_galleryMeta.js', 'src/lib/seoDossier.js'].map((rel) => {
      const code = stripped(rel);
      const line = code.match(/const description = sharedDossierLine\([^;]*\);/)?.[0];
      expect(line, `${rel} no longer spells the shared line`).toBeTruthy();
      // anchored: the line is asserted present in the same source just above
      expect(/\bterrain/i.test(code), `${rel} reads a terrain again`).toBe(false);
      return line.replace(/\s+/g, ' ');
    });
    expect(spelled[0]).toBe(spelled[1]);
  });
});

// RE-AIMED (NEW WORDS 3, the second pass's row 132): the two heads agreed about terrain by spelling one expression; they print no terrain now and take
// their whole line from one maker (src/lib/sharedDossierLine.js), so they cannot part.
describe('twin parity (crawler head = client head)', () => {
  const REPO = join(dirname(fileURLToPath(import.meta.url)), '../..');

  test.each([
    [{ config: { terrainType: 'riverside', terrain: 'coastal' } }, undefined, 'Oakmere, a town. Forged and shared on SettlementForge.'],
    [{ config: { terrainType: 'hills' }, population: 141 }, 'auto', 'Oakmere, a town of 141 people. Forged and shared on SettlementForge.'],
    [{ config: { terrain: 'river_valley' }, population: 1200 }, undefined, 'Oakmere, a town of 1,200 people. Forged and shared on SettlementForge.'],
  ])('the crawler\'s line, whatever terrain the record holds (%#)', (settlement, terrain, want) => {
    expect(buildGalleryMeta('oakmere', { name: 'Oakmere', tier: 'town', terrain, settlement }, { origin: ORIGIN }).description).toBe(want);
  });

  test('a size as its page writes it, and a fact that is not known left out', () => {
    expect(sharedDossierLine({ name: 'Wick', tier: 'thorp', population: 41 })).toBe('Wick, a thorpe of 41 people. Forged and shared on SettlementForge.');
    expect(sharedDossierLine({ name: 'Wick', population: 41 })).toBe('Wick, a settlement of 41 people. Forged and shared on SettlementForge.');
  });

  test('a name and nothing else to say: the line is one whole sentence, and the crawler prints it', () => {
    const want = 'Wick, a settlement forged and shared on SettlementForge.';
    expect(sharedDossierLine({ name: 'Wick' })).toBe(want);
    expect(sharedDossierLine({ name: 'Wick', tier: null, population: 0 })).toBe(want);
    expect(buildGalleryMeta('wick', { name: 'Wick', settlement: {} }, { origin: ORIGIN }).description).toBe(want);
  });

  test('both heads take the line from the one maker, and neither writes one of its own', () => {
    for (const rel of ['api/_galleryMeta.js', 'src/lib/seoDossier.js']) {
      const code = readFileSync(join(REPO, rel), 'utf8');
      expect(code.includes('sharedDossierLine({ name, tier: dossier.tier, population: dossier.settlement?.population })'), rel).toBe(true);
      expect(/generated and shared/.test(code), rel).toBe(false);
    }
  });
});

// RE-AIMED (NEW WORDS 4, row 263): the sentence names no terrain on either head, whatever the row holds
describe('row 263: neither head names a terrain', () => {
  const REPO = join(dirname(fileURLToPath(import.meta.url)), '../..');
  const stripped = (rel) => readFileSync(join(REPO, rel), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/(^|[^:])\/\/[^\n]*/g, '$1 ');
  const BARE = 'Oakmere, a town. Forged and shared on SettlementForge.';
  test('terrainType beside the legacy config.terrain leg: neither is named', () => {
    const meta = buildGalleryMeta(
      'oakmere',
      { name: 'Oakmere', tier: 'town', settlement: { config: { terrainType: 'riverside', terrain: 'coastal' } } },
      { origin: ORIGIN },
    );
    expect(meta.description).toBe(BARE);
  });

  test("the 'auto' facet sentinel never reaches a crawler description", () => {
    const meta = buildGalleryMeta(
      'oakmere',
      { name: 'Oakmere', tier: 'town', terrain: 'auto', settlement: { config: { terrainType: 'hills' } } },
      { origin: ORIGIN },
    );
    expect(meta.description).toBe(BARE);
  });

  test('legacy fixture-only config.terrain is not named', () => {
    const meta = buildGalleryMeta(
      'oakmere',
      { name: 'Oakmere', tier: 'town', settlement: { config: { terrain: 'river_valley' } } },
      { origin: ORIGIN },
    );
    expect(meta.description).toBe(BARE);
  });

  test('TWIN PARITY: both heads spell the identical sentence, neither reads config.terrain', () => {
    const EXPRESSION = 'sharedDossierLine({ name, tier: dossier.tier, population: dossier.settlement?.population })';
    for (const rel of ['api/_galleryMeta.js', 'src/lib/seoDossier.js']) {
      const code = stripped(rel);
      expect(code.includes(EXPRESSION), `${rel} no longer spells the shared sentence`).toBe(true);
      expect(/config\s*\??\.\s*terrain\b/.test(code), `${rel} re-grew the dead config.terrain leg`).toBe(false);
    }
  });
});

// THE SERVER'S HEAD READS WHAT THE GALLERY READS (the owner, 2026-12-23): api/gallery-meta.js itself, its two reads and the shell stubbed
describe('the served head of a shared settlement', () => {
  const served = async (rows) => {
    vi.resetModules();
    vi.stubEnv('VITE_SUPABASE_URL', SUPA); vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon');
    const asked = [];
    vi.stubGlobal('fetch', vi.fn(async (url, init) => {
      const rpc = String(url).split('/rpc/')[1];
      if (!rpc) return new Response(SAMPLE_HTML, { status: 200 });
      asked.push([rpc, JSON.parse(init.body)]);
      if (rows[rpc] === undefined) return new Response('{}', { status: 500 });
      return new Response(JSON.stringify(rows[rpc]), { status: 200 });
    }));
    try {
      const { default: handler } = await import('../../api/gallery-meta.js');
      const res = await handler(new Request(`${ORIGIN}/api/gallery-meta?slug=oakmere`));
      return { html: await res.text(), asked };
    } finally { vi.unstubAllGlobals(); vi.unstubAllEnvs(); }
  };
  const ROW = { name: 'Oakmere', tier: 'town', population: 640, gallery_description: '', gallery_image_url: null, author_name: 'not_this_one', maker_name: null, data: { seed: 'never-said' } };

  // RE-AIMED (the owner, 2026-12-26): the card drawn over the painting stands where the bare painting stood
  test('size, people and the drawn card from the public row; nothing of the record itself', async () => {
    const { html, asked } = await served({ get_gallery_dossier: [ROW], get_gallery_summaries: [] });
    expect(html).toContain('content="Oakmere, a town of 640 people. Forged and shared on SettlementForge."');
    expect(html).toContain(`<meta property="og:image" content="${SUPA}/functions/v1/og-image?slug=oakmere" />`);
    // anchored: the lines above find the card's own words and picture in the same page
    expect(html).not.toMatch(/never-said|not_this_one/);
    expect(html).toContain('<meta property="og:title" content="Oakmere" />');
    expect(asked).toEqual([['get_gallery_dossier', { dossier_slug: 'oakmere' }], ['get_gallery_summaries', { p_slugs: ['oakmere'] }]]);
  });

  // the owner, 2026-12-23: "the card should say by who as well in the title"
  test("the title says whose it is, by the public name its page shows; the maker's picture and Summary where they gave them", async () => {
    const { html } = await served({
      get_gallery_dossier: [{ ...ROW, maker_name: 'SaltwickSam', gallery_image_url: 'https://proj.supabase.co/x/cover.jpg' }],
      get_gallery_summaries: [{ public_slug: 'oakmere', gallery_summary: 'The last ferry before the falls.' }],
    });
    expect(html).toContain('<meta property="og:title" content="Oakmere by SaltwickSam" />');
    expect(html).toContain('<title>Oakmere by SaltwickSam · SettlementForge</title>'); // a browser's tab names the site
    expect(html).toContain('<meta property="og:image" content="https://proj.supabase.co/x/cover.jpg" />');
    expect(html).toContain('<meta property="og:description" content="The last ferry before the falls." />');
  });

  test('a Summary that cannot be read leaves the rest of the card as it is; a row that cannot be read gives the drawn card', async () => {
    expect((await served({ get_gallery_dossier: [ROW] })).html).toContain('Oakmere, a town of 640 people.');
    expect((await served({})).html).toContain(`${SUPA}/functions/v1/og-image?slug=oakmere`);
  });
});

// THE LOOK A LINK IS SHARED IN (the owner, 2026-12-26): the address carries the sharer's dark look as card=dark (src/lib/cardMark.js)
describe('the card of an address shared in the dark look', () => {
  const own = 'https://cdn.example/oakmere.jpg';
  const NIGHT = `${ORIGIN}/og-craft-night.png`;
  const SHELL = SAMPLE_HTML.replace('<meta name="twitter:card"', '<meta property="og:image:width" content="1200" />\n    <meta property="og:image:height" content="630" />\n    <meta name="twitter:card"');
  const card = (html) => (html.match(/og:image" content="([^"]*)"/) || [])[1];
  const sizes = (html) => (html.match(/og:image:(?:width|height)" content="(\d+)"/g) || []).map((m) => m.replace(/\D/g, ''));

  test('the drawn card is asked for by night; a picture of the maker, and a bare painting, are the same in both looks', () => {
    expect(galleryCardImage('oakmere', SUPA, { tier: 'town' }, ORIGIN, true)).toBe(`${SUPA}/functions/v1/og-image?slug=oakmere&look=night`);
    expect(galleryCardImage('oakmere', SUPA, null, ORIGIN, true)).toBe(`${SUPA}/functions/v1/og-image?slug=oakmere&look=night`);
    expect(galleryCardImage('oakmere', SUPA, { tier: 'town', imageUrl: own }, ORIGIN, true)).toBe(own);
    expect(galleryCardImage('oakmere', '', { tier: 'town' }, ORIGIN, true)).toBe(`${ORIGIN}${TIER_STOCK_IMAGES.village}`);
    expect(galleryCardImage('oakmere', '', null, ORIGIN, true)).toBe(NIGHT);
    expect(galleryCardImage('a b/c', SUPA, null, ORIGIN, true)).toBe(NIGHT);
  });

  test('og:url carries the mark and the canonical address never does', () => {
    const out = injectGalleryMeta(SHELL, buildGalleryMeta('oakmere', { name: 'Oakmere', tier: 'town' }, { origin: ORIGIN, supabaseUrl: SUPA, dark: true }));
    expect(out).toContain(`<meta property="og:url" content="${ORIGIN}/gallery/oakmere?card=dark" />`);
    expect(out).toContain(`<link rel="canonical" href="${ORIGIN}/gallery/oakmere" />`);
    expect(card(out)).toBe(`${SUPA}/functions/v1/og-image?slug=oakmere&amp;look=night`);
  });

  test('a drawn card and both cards of the site are declared 1200 x 630, a picture of the maker is not', () => {
    const served = (dossier, dark, html = SHELL) => injectGalleryMeta(html, buildGalleryMeta('oakmere', { name: 'Oakmere', tier: 'town', ...dossier }, { origin: ORIGIN, supabaseUrl: SUPA, dark }));
    for (const dark of [false, true]) {
      expect(sizes(served({}, dark)), `drawn, dark ${dark}`).toEqual(['1200', '630']);
      expect(sizes(served({}, dark, SAMPLE_HTML)).sort(), `drawn over a shell with no size, dark ${dark}`).toEqual(['1200', '630']);
      expect(sizes(served({ imageUrl: own }, dark)), `the maker's, dark ${dark}`).toEqual([]);
    }
    expect(sizes(injectGalleryMeta(SHELL, { image: NIGHT }))).toEqual(['1200', '630']);
  });
});
