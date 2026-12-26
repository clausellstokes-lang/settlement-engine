/**
 * og-image: THE CARD OF A LINK TO A SHARED SETTLEMENT.
 *
 * When a link to a shared settlement stands in Reddit, Discord, Slack or a message, the site there fetches the page's og:image. For a
 * settlement whose maker gave no picture that is this endpoint, `?slug=<its address>`, and `&look=night` when whoever shared it stood in the
 * dark look (src/lib/seo.js, api/_galleryMeta.js). It answers with a picture of 1200 x 630: a page of the site made small, with the
 * settlement's size, people and age on the arrow, its name on vellum in the middle, and its maker on the ribbon. A settlement in the Gallery
 * and one shared by a private link get the same card.
 *
 * What is the same for all is laid beforehand and lies under /cards on the site (scripts/lib/settlementCards.mjs); card.js says where
 * everything stands and gives each settlement the fades of its own. Here are the words, the reading of the settlement, and the drawing.
 *
 * ── Seed-secret doctrine (absolute) ──────────────────────────────────────────
 * This endpoint draws ONLY what the sanitized public reading serves: name, size, people, age, land and maker. It calls the public,
 * security-definer readers with the ANON key (`get_gallery_dossier`, and for a private link `get_unlisted_dossier`), and of what they answer
 * it takes named values alone. The Gallery's row is asked for those columns and nothing else, so its settlement blob never comes here.
 * cardLetters draws only the fields it names and XML-escapes them. See index.test.ts.
 *
 * ── Trust posture ────────────────────────────────────────────────────────────
 * PUBLIC + anonymous by design: the callers ARE bots (facebookexternalhit, Twitterbot, Discordbot, Slackbot). So it must NOT bot-guard, and it
 * reads no auth. It is a pure read of already-public data; the only write path (view counts) is deliberately NOT touched, so scraping a card
 * never inflates a settlement's numbers. Deploy verify_jwt = false (config.toml): a scraper carries no JWT, and the gate would refuse it.
 *
 * ── Fail-safe ────────────────────────────────────────────────────────────────
 * ANY failure (a missing or garbage address, an unknown one, a name the site's letters cannot write, a reading that errs, a piece that does not
 * come, no card left in the count or a count that does not answer) redirects to the site's own card, by day or by night as it was asked. A
 * scraper always gets a whole card, never a broken picture.
 *
 * Everything outside is an injectable `deps` seam, so the trust boundary is tested without a live database, a network or the WASM module.
 */

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.108.2';
import { takeFromSharedBucket } from '../_shared/rateLimit.ts';
import { BANDS, CARD, FILES, MAKER, NAME, SCENE, WOOD, fadesOf, layCard } from './card.js';

const SITE_ORIGIN = 'https://settlementforge.com';
/** The site's own card (src/lib/seo.js, index.html), by day and by night. */
const siteCard = (night: boolean): string => `${SITE_ORIGIN}/og-craft${night ? '-night' : ''}.png`;
/** Where the pieces and the letters lie; a staging origin may name its own. */
const ASSET_ORIGIN = Deno.env.get('OG_ASSET_ORIGIN') || SITE_ORIGIN;

// ── Public projection: the ONLY shape this endpoint ever draws ───────────────
export interface OgProjection {
  name: string;
  tier: string;
  terrain: string;
  population: number | null;
  age: number | null;
  maker: string;
  /** Shared by a private link alone, not in the Gallery. */
  unlisted: boolean;
}

/** Where the ink of a line begins and ends, for letters one pixel large. */
type Ink = (text: string, face: 'bold' | 'italic') => Promise<{ from: number; to: number }>;
interface Pen {
  ink: Ink;
  /** The drawing's pixels, four channels, each colour weighed by its strength. */
  draw: (svg: string) => Promise<Uint8Array>;
}

interface OgDeps {
  fetchProjection?: (slug: string) => Promise<OgProjection | null>;
  takeCard?: () => Promise<boolean>;
  pen?: () => Promise<Pen>;
  /** A piece of the card as it lies on the site. */
  piece?: (path: string) => Promise<Uint8Array>;
}

// Slugs are opaque URL-safe ids (migration 008 `_make_public_slug`). Accept only a bounded url-safe token: this both blocks
// junk/injection and caps the RPC argument.
const SLUG_RE = /^[A-Za-z0-9_-]{1,64}$/;

/** A trimmed, length-bounded string (never an object). */
function coarseStr(v: unknown, max: number): string {
  if (typeof v !== 'string') return '';
  return v.slice(0, max).trim();
}

/** A whole number of at least `least`, or null. */
function coarseCount(v: unknown, least: number): number | null {
  const n = typeof v === 'number' || (typeof v === 'string' && v.trim()) ? Number(v) : NaN;
  return Number.isFinite(n) && Math.round(n) >= least ? Math.round(n) : null;
}

function imageHeaders(unlisted: boolean): Record<string, string> {
  return {
    'Content-Type': 'image/jpeg',
    // Public image: no credentials, no cookies. '*' is the correct posture for a
    // CDN-style asset that arbitrary unfurl bots fetch cross-origin.
    'Access-Control-Allow-Origin': '*',
    // Cache a day, not a week. The card is cheap to rebuild and the coarse facts rarely
    // move, so the old week-long shared TTL bought almost nothing — and it cost the one
    // case that matters: UNPUBLISHING. When a dossier leaves the gallery the RPC stops
    // answering and this endpoint falls back to the house card, but a CDN holding a
    // week-old render kept showing the settlement's name and stats to every new unfurl
    // for the rest of that week. A day is the ceiling the owner set on that lag.
    // stale-while-revalidate is bounded to the SAME day for the same reason: it is a
    // revalidation grace so a cold edge never blocks a scraper, not a second week of
    // staleness wearing a different header.
    // What only a private link shows is kept by nobody in between, and by the one who asked for an hour.
    'Cache-Control': unlisted ? 'private, max-age=3600' : 'public, max-age=86400, s-maxage=86400, stale-while-revalidate=86400',
    'X-Content-Type-Options': 'nosniff',
  };
}

/** 302 to the site's own card. Short cache so a later-published slug recovers. */
function redirectToDefault(night: boolean): Response {
  return new Response(null, {
    status: 302,
    headers: { Location: siteCard(night), 'Cache-Control': 'public, max-age=300', 'Access-Control-Allow-Origin': '*' },
  });
}

// ── The letters (pure; the seed-secret firewall) ─────────────────────────────
// Draws ONLY the fields named here, each XML-escaped. No template ever interpolates a settlement.

function esc(s: string): string {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// The words a reader is shown for the stored tokens. Kept in sync with src/config/tierFacts.js
// (SIZE_LABEL, TERRAIN_LABELS).
const SIZE_WORDS: Record<string, string> = {
  thorp: 'Thorpe', hamlet: 'Hamlet', village: 'Village',
  town: 'Town', city: 'City', capital: 'Metropolis', metropolis: 'Metropolis',
};
const TERRAIN_WORDS: Record<string, string> = {
  plains: 'Farmland', forest: 'Forest', hills: 'Rolling hills', riverside: 'River valley',
  coastal: 'Coastal', mountain: 'Mountain', desert: 'Desert',
};

/** Every sign both of the site's faces hold (public/fonts/Lora-Bold.ttf and Lora-Italic.ttf). */
const WRITABLE = /^[\u0020-\u007e\u00a0-\u00ac\u00ae-\u0137\u0139-\u017f\u0218-\u021b\u0400-\u045f\u048a-\u04ff\u1ea0-\u1ef9\u2010\u2013\u2014\u2018-\u201a\u201c-\u201e\u2020-\u2022\u2026]+$/;

/** A name as it was meant: blanks at its ends and doubled ones are slips, and signs without a shape are nothing (the owner, 2026-12-26). */
const meant = (s: string): string => s.replace(/[\u00ad\u200b-\u200f\u2060\ufeff]/g, '').replace(/\s+/g, ' ').trim();

const counted = (n: number, one: string, many: string): string => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`;

/** What stands on the arrow's wood: the first three that are known of size, people, age and land. */
function onWood(p: OgProjection): string[] {
  return [
    SIZE_WORDS[p.tier] ?? '',
    p.population ? counted(p.population, 'person', 'people') : '',
    p.age === null ? '' : p.age === 0 ? 'Newly founded' : counted(p.age, 'year', 'years'),
    TERRAIN_WORDS[p.terrain] ?? '',
  ].filter(Boolean).slice(0, 3);
}

/** The name on one line, or on two where one alone would be too small: cut at the blank that leaves the longer line shortest. */
async function nameLines(name: string, ink: Ink): Promise<{ size: number; lines: Array<{ text: string; from: number; to: number }> }> {
  const laid = async (texts: string[], full: number) => {
    const lines = await Promise.all(texts.map(async (text) => ({ text, ...(await ink(text, 'bold')) })));
    return { size: Math.min(full, Math.floor(NAME.room / Math.max(...lines.map((l) => l.to - l.from)))), lines };
  };
  const long = (cut: { lines: Array<{ from: number; to: number }> }): number => Math.max(...cut.lines.map((l) => l.to - l.from));
  let best = await laid([name], NAME.size);
  if (best.size >= NAME.small) return best;
  const words = name.split(' ');
  for (let i = 1; i < words.length; i += 1) {
    const two = await laid([words.slice(0, i).join(' '), words.slice(i).join(' ')], NAME.two);
    // two cuts can both reach the full size: then too the shorter longest line wins
    if (two.size > best.size || (two.size === best.size && long(two) < long(best))) best = two;
  }
  return best;
}

/**
 * The card's letters as a drawing, and the box the name fills; null for a name the site's letters cannot write.
 */
export async function cardLetters(p: OgProjection, night: boolean, ink: Ink): Promise<{ svg: string; name: { wide: number; high: number } } | null> {
  const name = meant(p.name);
  if (!name || !WRITABLE.test(name)) return null;
  const parts: string[] = [];

  const facts = onWood(p), places = facts.length === 1 ? [1] : facts.length === 2 ? [0, 2] : [0, 1, 2];
  for (const [i, text] of facts.entries()) {
    const { from, to } = await ink(text, 'bold'), size = Math.min(WOOD.size, WOOD.room / (to - from));
    parts.push(`<text x="${WOOD.middles[places[i]] - ((from + to) / 2) * size}" y="${WOOD.baseline}" font-size="${size}" fill="${night ? WOOD.night : WOOD.day}">${esc(text)}</text>`);
  }

  // the middle of the capitals, not of the drops under the line, stands in the middle of the card
  const { size, lines } = await nameLines(name, ink), step = NAME.step * size;
  lines.forEach(({ text, from, to }, i) => {
    const y = NAME.y + NAME.capital * size / 2 + (i - (lines.length - 1) / 2) * step;
    parts.push(`<text x="${NAME.x - ((from + to) / 2) * size}" y="${y}" font-size="${size}" fill="${night ? NAME.night : NAME.day}">${esc(text)}</text>`);
  });

  const maker = meant(p.maker);
  if (maker && WRITABLE.test(maker)) {
    const line = `by ${maker}`, { from, to } = await ink(line, 'italic'), lean = Math.tan((MAKER.lean * Math.PI) / 180);
    const at = Math.min(MAKER.size, MAKER.room / (to - from));
    parts.push(`<text transform="translate(${MAKER.right - (to + NAME.capital * lean) * at} ${MAKER.baseline}) skewX(${-MAKER.lean})" font-size="${at}" font-weight="400" font-style="italic" fill="${MAKER.colour}">${esc(line)}</text>`);
  }

  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD.w}" height="${CARD.h}" viewBox="0 0 ${CARD.w} ${CARD.h}"><g font-family="Lora" font-weight="700">${parts.join('')}</g></svg>`,
    name: { wide: Math.max(...lines.map((l) => l.to - l.from)) * size, high: NAME.capital * size + (lines.length - 1) * step },
  };
}

// ── Default data fetch: the public sanitizers, anon key, named values ────────
/** What a private link's reader answers with, as far as a card asks. */
interface UnlistedReading { name?: unknown; tier?: unknown; author_name?: unknown; dossier?: { population?: unknown; terrain?: unknown; history?: { age?: unknown } } }

async function defaultFetchProjection(slug: string): Promise<OgProjection | null> {
  const url = Deno.env.get('SUPABASE_URL');
  const anon = Deno.env.get('SUPABASE_ANON_KEY');
  if (!url || !anon) return null;
  const client = createClient(url, anon);
  const taken = (name: unknown, tier: unknown, terrain: unknown, population: unknown, age: unknown, maker: unknown, unlisted: boolean): OgProjection | null => {
    const known = coarseStr(name, 80);
    return known ? { name: known, tier: coarseStr(tier, 40), terrain: coarseStr(terrain, 40), population: coarseCount(population, 1), age: coarseCount(age, 0), maker: coarseStr(maker, 60), unlisted } : null;
  };

  const shown = await client.rpc('get_gallery_dossier', { dossier_slug: slug }).select('name,tier,population,terrain,maker_name,age:data->history->age');
  const row = (Array.isArray(shown.data) ? shown.data[0] : shown.data) as Record<string, unknown> | null | undefined;
  if (!shown.error && row) return taken(row.name, row.tier, row.terrain, row.population, row.age, row.maker_name, false);

  const private_ = await client.rpc('get_unlisted_dossier', { p_slug: slug });
  const read = private_.data as UnlistedReading | null | undefined;
  if (private_.error || !read || typeof read !== 'object') return null;
  return taken(read.name, read.tier, read.dossier?.terrain, read.dossier?.population, read.dossier?.history?.age, read.author_name, true);
}

// ── The count of drawn cards, one for everybody together ─────────────────────
/** 300 cards at once, and two more a second; past that a link shows the static card. */
export const CARD_BUCKET = Object.freeze({ key: 'og-image:cards', capacity: 300, refillPerSec: 2 });

async function defaultTakeCard(): Promise<boolean> {
  const url = Deno.env.get('SUPABASE_URL');
  const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !service) return false;
  return await takeFromSharedBucket(createClient(url, service, { auth: { persistSession: false } }), CARD_BUCKET) === 'taken';
}

// ── The pieces, the letters and the picture ──────────────────────────────────
/** What came from the site once is kept while this instance lives; a piece that did not come is asked for again. */
const kept = new Map<string, Promise<Uint8Array>>();
function defaultPiece(path: string): Promise<Uint8Array> {
  const held = kept.get(path);
  if (held) return held;
  const asked = fetch(`${ASSET_ORIGIN}${path}`).then(async (res) => {
    if (!res.ok) throw new Error(`${path}: ${res.status}`);
    return new Uint8Array(await res.arrayBuffer());
  });
  kept.set(path, asked);
  asked.catch(() => kept.delete(path));
  return asked;
}

// The two libraries are imported when the first card is drawn, so that a test which brings its own pen never fetches the WASM module.
let wasmReady: Promise<void> | null = null;

async function defaultPen(piece: (path: string) => Promise<Uint8Array>): Promise<Pen> {
  const { Resvg, initWasm } = await import('https://esm.sh/@resvg/resvg-wasm@2.6.2');
  wasmReady ??= initWasm(fetch('https://esm.sh/@resvg/resvg-wasm@2.6.2/index_bg.wasm'));
  await wasmReady.catch((e) => { wasmReady = null; throw e; });
  const fontBuffers = await Promise.all(['/fonts/Lora-Bold.ttf', '/fonts/Lora-Italic.ttf'].map(piece));
  const drawing = (svg: string) => new Resvg(svg, { font: { fontBuffers, defaultFontFamily: 'Lora', loadSystemFonts: false } });
  return {
    ink: (text, face) => {
      const style = face === 'bold' ? 'font-weight="700"' : 'font-style="italic"';
      const box = drawing(`<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><text x="0" y="100" font-family="Lora" font-size="100" ${style}>${esc(text)}</text></svg>`).getBBox();
      return box ? Promise.resolve({ from: box.x / 100, to: (box.x + box.width) / 100 }) : Promise.reject(new Error('no ink'));
    },
    draw: (svg) => Promise.resolve(drawing(svg).render().pixels),
  };
}

const XMP_SIGN = new TextEncoder().encode('http://ns.adobe.com/xap/1.0/\0');

/** The credit a painting carries (scripts/inject-ai-provenance.mjs): its segment of a JPEG, or nothing. */
export function creditOf(jpeg: Uint8Array): Uint8Array {
  for (let at = 2; at + 4 < jpeg.length && jpeg[at] === 0xff && jpeg[at + 1] !== 0xda;) {
    const end = at + 2 + ((jpeg[at + 2] << 8) | jpeg[at + 3]);
    if (jpeg[at + 1] === 0xe1 && XMP_SIGN.every((v, i) => jpeg[at + 4 + i] === v)) return jpeg.slice(at, end);
    at = end;
  }
  return new Uint8Array();
}

/** The whole card as a JPEG, with the credit of the painting it is made of. */
async function drawCard(p: OgProjection, slug: string, night: boolean, pen: Pen, piece: (path: string) => Promise<Uint8Array>): Promise<Uint8Array | null> {
  const letters = await cardLetters(p, night, pen.ink);
  if (!letters) return null;
  const scene = (SCENE as Record<string, string>)[p.tier] ?? 'village';
  const [ground, sheet, ink, jpeg] = await Promise.all([piece(FILES.ground(scene, night)), piece(FILES.sheet(night)), pen.draw(letters.svg), import('https://esm.sh/jpeg-js@0.4.4')]);
  const pixelsOf = (file: Uint8Array, high: number): Uint8Array => {
    const { data, width, height } = jpeg.decode(file, { useTArray: true, formatAsRGBA: true });
    if (width !== CARD.w || height !== high) throw new Error(`a piece of ${width} x ${height}`);
    return data;
  };
  const card = layCard(pixelsOf(ground, CARD.h), pixelsOf(sheet, BANDS.paper.height + BANDS.ribbon.height), ink, fadesOf(slug, letters.name));
  // sharp enough for the vellum's grain, and under the 600 KB that some chats ask for
  const drawn = jpeg.encode({ data: card, width: CARD.w, height: CARD.h }, 86).data as Uint8Array;
  const credit = creditOf(ground), head = 4 + ((drawn[4] << 8) | drawn[5]);
  const out = new Uint8Array(drawn.length + credit.length);
  out.set(drawn.subarray(0, head)); out.set(credit, head); out.set(drawn.subarray(head), head + credit.length);
  return out;
}

/**
 * Exported handler with an injectable `deps` seam (production passes nothing).
 * @param req the incoming request (GET ?slug=…, and &look=night)
 * @param deps { fetchProjection, takeCard, pen, piece } for execution tests
 */
export async function handleOgImage(req: Request, deps: OgDeps = {}): Promise<Response> {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS' },
    });
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return new Response('Method not allowed', { status: 405, headers: { 'Access-Control-Allow-Origin': '*' } });
  }

  const asked = new URL(req.url).searchParams;
  const slug = asked.get('slug') || '', night = asked.get('look') === 'night';
  if (!SLUG_RE.test(slug)) return redirectToDefault(night);

  try {
    if (!(await (deps.takeCard ?? defaultTakeCard)())) return redirectToDefault(night);
    const projection = await (deps.fetchProjection ?? defaultFetchProjection)(slug);
    if (!projection || !projection.name) return redirectToDefault(night);
    const piece = deps.piece ?? defaultPiece;
    const card = await drawCard(projection, slug, night, await (deps.pen ?? (() => defaultPen(piece)))(), piece);
    if (!card) return redirectToDefault(night);
    return new Response(req.method === 'HEAD' ? null : card as unknown as BodyInit, { status: 200, headers: imageHeaders(projection.unlisted) });
  } catch (e) {
    console.error('[og-image] no card drawn:', e instanceof Error ? e.message : String(e));
    return redirectToDefault(night);
  }
}

if (import.meta.main) {
  serve((req) => handleOgImage(req));
}
