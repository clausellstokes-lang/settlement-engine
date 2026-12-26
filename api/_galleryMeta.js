/**
 * api/_galleryMeta.js — pure Open-Graph meta builder + injector for the
 * per-slug gallery prerender (Wave 4h unfurl pass).
 *
 * WHY: /gallery/:slug is a client-rendered SPA route. A non-JS scraper
 * (Reddit / Discord / Slack / Twitter / iMessage unfurlers) fetches the raw
 * HTML and never runs the bundle, so every shared dossier link previewed with
 * the SAME generic index.html card (site title + default image). The
 * `api/gallery-meta.js` edge function rewrites /gallery/:slug through here to
 * stamp the per-slug title / description / image / canonical INTO the served
 * HTML before handing the SPA to the browser — the scraper now sees a real
 * per-settlement card, and the browser still boots the app normally.
 *
 * This module is the PURE, deploy-independent half: no fetch, no fs, no env —
 * string transforms plus one pure import (sharedDossierLine, itself
 * import-free) — so it is unit-testable in isolation
 * (tests/build/injectGalleryMeta.test.js). The `_` filename prefix keeps Vercel
 * from treating it as its own function route.
 *
 * Seed-secret doctrine (mirrors seoDossier.js): only the public name + coarse
 * enums the gallery page already renders reach the head — no seed, DM note, or
 * raw settlement blob. The dossier record is the already-sanitized
 * get_gallery_dossier RPC row; a nameless/absent row degrades to a generic
 * (still per-slug URL + image) card rather than leaking anything.
 */

import { makersWords, sharedDossierLine, sharedDossierTitle } from '../src/lib/sharedDossierLine.js';
import { settlementCardImage } from '../src/domain/display/tierStockImage.js';
import { SAMPLE_LISTING } from '../src/data/samples/listing.js';
import { SAMPLE_NAMES } from '../src/data/samples/names.js';
import { withCardMark } from '../src/lib/cardMark.js';

export const ORIGIN = 'https://settlementforge.com';
export const SITE_NAME = 'SettlementForge';
// The painted share card (the plaque cut out of the arrow header, ODQ §934.17),
// matching index.html + src/lib/seo.js. Used as the fallback when a gallery slug
// has no dynamic per-settlement card.
const OG_IMAGE_DEFAULT = `${ORIGIN}/og-craft.png`;
/** The site's own card by night: for an address that carries the mark of the dark look (src/lib/cardMark.js). */
const OG_IMAGE_NIGHT = `${ORIGIN}/og-craft-night.png`;
/** The site's own card in a look. @param {boolean} [dark] */
export const siteCard = (dark = false) => (dark ? OG_IMAGE_NIGHT : OG_IMAGE_DEFAULT);

/** The drawn card's address on the Supabase side (supabase/functions/og-image). */
const DRAWN_CARD = '/functions/v1/og-image?slug=';
/** Whether a picture is one of the two the site draws itself, both 1200 x 630. @param {string} image */
const drawnBySite = (image) => image === OG_IMAGE_DEFAULT || image === OG_IMAGE_NIGHT || image.includes(DRAWN_CARD);

// Slugs are opaque URL-safe ids (migration 008 `_make_public_slug`). This is the
// SAME bound the og-image edge function applies before it will touch an RPC
// (supabase/functions/og-image/index.ts SLUG_RE) — the two crawler-facing surfaces
// that key on a slug must agree on what a slug IS. A junk / oversized value
// degrades to the collection card rather than minting a self-canonical page for a
// nonexistent dossier and an unbounded image argument.
const SLUG_RE = /^[A-Za-z0-9_-]{1,64}$/;

/** @param {unknown} slug @returns {boolean} */
export function isValidGallerySlug(slug) {
  return typeof slug === 'string' && SLUG_RE.test(slug);
}

/**
 * The picture on the card of a shared settlement: the one its maker put in for it, whole and bare; else the card drawn over the painting
 * for its size (the owner, 2026-12-26: "if they use the default gallery image we apply the filter and the paper (light and darkmode)"), by
 * the Supabase `og-image` function, in the look the address was shared in; else, with no Supabase address, the bare painting; else the
 * site's own card.
 * @param {string} slug
 * @param {string} [supabaseUrl]
 * @param {{ tier?: string, imageUrl?: string, image_url?: string, gallery_image_url?: string } | null} [dossier]
 * @param {string} [origin]  the site origin, for absolutising a painting's path
 * @param {boolean} [dark]  the address carries the mark of the dark look
 * @returns {string}
 */
export function galleryCardImage(slug, supabaseUrl, dossier, origin = ORIGIN, dark = false) {
  if (!isValidGallerySlug(slug)) return siteCard(dark);
  const own = settlementCardImage(dossier && (dossier.imageUrl || dossier.image_url || dossier.gallery_image_url), null);
  // encodeURIComponent is a no-op over the bounded charset: kept as defense in depth, so the bound is the only thing that has to hold.
  if (!own && supabaseUrl) return `${supabaseUrl}${DRAWN_CARD}${encodeURIComponent(slug)}${dark ? '&look=night' : ''}`;
  const card = own || settlementCardImage(null, dossier && dossier.tier);
  // A crawler stands on another host: a root-relative og:image is simply dropped.
  return card ? (card.startsWith('/') ? `${origin}${card}` : card) : siteCard(dark);
}

/**
 * What a card says of a shared settlement, from the row its page is served by: the Gallery's (`get_gallery_dossier`, with the maker's
 * Summary read beside it) or a private link's (`get_unlisted_dossier`, whose maker gives no picture and no words: they are asked for on
 * a public page alone). Only these few fields are taken out of a row.
 * @param {Record<string, any> | null} row
 * @param {{ gallery_summary?: string } | null} [said]
 */
export function cardFactsOf(row, said) {
  return row && {
    name: row.name, tier: row.tier, settlement: { population: row.population ?? row.dossier?.population },
    summary: said?.gallery_summary, description: row.gallery_description, imageUrl: row.gallery_image_url,
    maker: row.unlisted ? row.author_name : row.maker_name, // the name each page shows
  };
}

/** What a card says of a sample of the site whose address has no row on the server: its page opens all the same (src/lib/sampleRecord.js). @param {string} slug */
export function sampleCardFacts(slug) {
  const sample = SAMPLE_NAMES.find((s) => s.slug === slug);
  const listed = SAMPLE_LISTING[slug];
  return sample ? { name: sample.name, tier: sample.tier, summary: listed?.summary, description: listed?.description, imageUrl: listed?.picture } : null;
}

/**
 * Build the per-slug OG meta from a (possibly null) sanitized gallery dossier row.
 * Image + URL are per-slug (slug-derived, no DB needed) for any slug inside the
 * og-image bound; an out-of-bound slug falls back to the collection URL + default
 * card. Title/description upgrade to the real settlement name + coarse facts only
 * when the row is present.
 *
 * @param {string} slug
 * @param {{ name?: string, tier?: string, publishedAt?: string, summary?: string, description?: string, imageUrl?: string, maker?: string | null,
 *           settlement?: { name?: string, population?: number } } | null} dossier
 * @param {{ origin?: string, supabaseUrl?: string, dark?: boolean }} [opts]  dark: the address carries the mark of the dark look
 * @returns {{ title: string, cardTitle?: string, description: string, image: string, imageAlt?: string, url: string, type: string, dark: boolean }}
 */
export function buildGalleryMeta(slug, dossier, opts = {}) {
  const origin = opts.origin || ORIGIN;
  const supabaseUrl = opts.supabaseUrl || '';
  const url = isValidGallerySlug(slug) ? `${origin}/gallery/${encodeURIComponent(slug)}` : `${origin}/gallery`;
  const dark = opts.dark === true;
  const image = galleryCardImage(slug, supabaseUrl, dossier, origin, dark);

  const name = dossier?.name || dossier?.settlement?.name || '';
  if (!name) {
    return {
      title: `Shared settlement · ${SITE_NAME}`,
      description: sharedDossierLine(),
      image,
      url,
      type: 'article',
      dark,
    };
  }

  const description = sharedDossierLine({ name, tier: dossier.tier, population: dossier.settlement?.population });

  const title = sharedDossierTitle(name, dossier.maker);
  return {
    title: `${title} · ${SITE_NAME}`,
    cardTitle: title, // a card names the site on a line of its own (the owner, 2026-12-23: "no need to repeat" it "in the title")
    description: makersWords(dossier) || description,
    image,
    imageAlt: `${name}: a settlement shared on ${SITE_NAME}`,
    url,
    type: 'article',
    dark,
  };
}

/** A card names the site on a line of its own, so its title leaves the name off a tab's end. @param {string} title */
export const cardTitleOf = (title) => title.replace(` · ${SITE_NAME}`, '');

/** Escape a value for an HTML attribute (content="…"). */
function escapeAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Escape a value for HTML text content (between tags). */
function escapeText(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * Replace the `content="…"` of an existing `<meta {attr}="{key}" …>` tag, in
 * either attribute order; if the tag is absent, insert a fresh one before
 * `</head>`. Only the FIRST match is rewritten (there is one per key). Here and below what goes in is given by a function: a name or an
 * address may hold a `$`, which a replacement given as text would read as an order of its own.
 */
function upsertMeta(html, attr, key, value) {
  const esc = escapeAttr(value);
  // <meta … attr="key" … content="…" …>  (key attr before content — our index.html order)
  const keyThenContent = new RegExp(
    `(<meta\\s+[^>]*\\b${attr}=["']${key}["'][^>]*\\bcontent=["'])[^"']*(["'])`,
    'i',
  );
  if (keyThenContent.test(html)) return html.replace(keyThenContent, (_, before, after) => before + esc + after);
  // <meta … content="…" … attr="key" …>  (content before key attr)
  const contentThenKey = new RegExp(
    `(<meta\\s+[^>]*\\bcontent=["'])[^"']*(["'][^>]*\\b${attr}=["']${key}["'])`,
    'i',
  );
  if (contentThenKey.test(html)) return html.replace(contentThenKey, (_, before, after) => before + esc + after);
  // Absent — inject before </head>.
  return html.replace(/<\/head>/i, () => `    <meta ${attr}="${key}" content="${esc}" />\n  </head>`);
}

/**
 * Upsert `<link rel="canonical" href="…">` (Fix wave 4, idx36 / SEO bar 14).
 * The fetched shell is the prerendered index.html, which carries the HOMEPAGE
 * canonical — leaving it in place tells crawlers to fold every dynamically
 * served gallery/world card into `/`. A served page must claim ITSELF as
 * canonical, so this is kept in lockstep with og:url by injectGalleryMeta (the
 * mark of the dark look aside, which og:url alone carries).
 */
function upsertCanonical(html, href) {
  const tag = `<link rel="canonical" href="${escapeAttr(href)}" />`;
  const re = /<link\s+[^>]*rel=["']canonical["'][^>]*>/i;
  if (re.test(html)) return html.replace(re, () => tag);
  return html.replace(/<\/head>/i, () => `    ${tag}\n  </head>`);
}

/**
 * Inject per-slug OG/Twitter meta into a full index.html string. Rewrites the
 * document <title>, description, and the og:/twitter: title/description/image plus
 * og:url/og:type — and the rel=canonical link, which equals og:url so a
 * crawler can never fold a served card into the homepage. `meta.dark`: og:url
 * alone carries the mark of the dark look as well, because some crawlers fetch
 * that address again; the canonical never does. `meta.keepCanonical`: the shell's
 * own canonical stands (a page of the site served by night). Pure: same input →
 * same output. Unknown/empty meta returns the html unchanged.
 *
 * `meta.noindex` (V-20 unlisted class): stamp `robots: noindex, nofollow` over the
 * static `noai, noimageai` tag so a party-shared unlisted link UNFURLS (the card
 * is still built) yet never enters a search index. Backward compatible — omitted
 * for the public gallery path, which stays indexable.
 *
 * The shell declares the house card's width and height, 1200 x 630, and a drawn card has the same; a maker's own picture and a bare
 * painting take both lines out, so no crawler cuts a settlement's picture to another picture's size.
 *
 * @param {string} html — the built index.html
 * @param {{ title?: string, cardTitle?: string, description?: string, image?: string, imageAlt?: string, url?: string, type?: string, noindex?: boolean, dark?: boolean, keepCanonical?: boolean }} meta
 * @returns {string}
 */
export function injectGalleryMeta(html, meta) {
  if (typeof html !== 'string' || !meta) return html;
  let out = html;

  if (meta.title) {
    const card = meta.cardTitle || cardTitleOf(meta.title);
    out = out.replace(/<title>[^<]*<\/title>/i, () => `<title>${escapeText(meta.title)}</title>`);
    out = upsertMeta(out, 'property', 'og:title', card);
    out = upsertMeta(out, 'name', 'twitter:title', card);
  }
  if (meta.description) {
    out = upsertMeta(out, 'name', 'description', meta.description);
    out = upsertMeta(out, 'property', 'og:description', meta.description);
    out = upsertMeta(out, 'name', 'twitter:description', meta.description);
  }
  if (meta.image) {
    out = upsertMeta(out, 'property', 'og:image', meta.image);
    out = upsertMeta(out, 'name', 'twitter:image', meta.image);
    if (!drawnBySite(meta.image)) out = out.replace(/[ \t]*<meta\s+property=["']og:image:(?:width|height|type)["'][^>]*>\r?\n?/gi, '');
    else if (meta.image.includes(DRAWN_CARD)) {
      out = upsertMeta(out, 'property', 'og:image:width', '1200');
      out = upsertMeta(out, 'property', 'og:image:height', '630');
    }
    if (meta.imageAlt) out = upsertMeta(out, 'property', 'og:image:alt', meta.imageAlt);
  }
  // canonical rides og:url in lockstep — a served page is its OWN canonical; og:url alone carries the look.
  if (meta.url) {
    out = upsertMeta(out, 'property', 'og:url', withCardMark(meta.url, meta.dark === true));
    if (!meta.keepCanonical) out = upsertCanonical(out, meta.url);
  }
  if (meta.type) out = upsertMeta(out, 'property', 'og:type', meta.type);
  // Unlisted (V-20): keep it out of the index while still unfurling. Supersedes
  // the static `noai, noimageai` robots value on this served copy only.
  if (meta.noindex) out = upsertMeta(out, 'name', 'robots', 'noindex, nofollow');

  return out;
}
