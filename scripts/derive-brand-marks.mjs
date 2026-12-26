#!/usr/bin/env node
/**
 * scripts/derive-brand-marks.mjs — THE BRAND DERIVATIVES, CUT FROM THE PAINTINGS
 * (owner order 2026-09-19, ODQ §934.17: "i leace it to your best judgement").
 *
 * THE MARK IS NOT DRAWN ANY MORE. It is the owner's own painting, two of them. The
 * arrow header (public/brand/arrow/arrow-strip.webp) carries the full logo mid-shaft:
 * a brass plaque bearing the SettlementForge wordmark, with a WAX SEAL struck in place
 * of the wordmark's `o`. The SEAL ITSELF is the one that closes a forging
 * (public/brand/seal-hot-wax.png): the owner's order of 2026-12-25, for it is the one
 * painted large enough to show its sign. Every icon and every small brand mark is a cut
 * of that seal, the plaque is a cut of the arrow, and the arrow's own `o`
 * was painted over with the same seal on the same day — so the tab icon, the card, the
 * header and the end of a forging are one object seen at four sizes.
 *
 * The geometric house device (src/design/organic/logo.js) was the owner-approved
 * mark of 2026-07-18 and is superseded HERE. It survives as the documentation golden
 * set alone (scripts/gen-organic-logo.mjs): the owner's word of 2026-12-25 is that the
 * logo is this seal, so the printed cover and the head of About wear it too.
 *
 * WHAT IT WRITES
 *   public/brand/seal.png        the logo: the painting whole, with its two drips, in 256 colours, clear ground
 *   public/brand/seal-night.png  the same in blue wax, for the site's pages and the end of a forging by night (lib/nightWax.mjs)
 *   public/brand/plaque.png      the whole plaque, feathered into transparency, 2x
 *   public/favicon.ico           16 + 32 PNG-in-ICO, the seal on clear ground
 *   public/favicon-32.png        \
 *   public/favicon-192.png        > the declared PNG icon set, the seal on clear ground
 *   public/favicon-512.png       /
 *   public/apple-touch-icon.png  180, full-bleed parchment (the maskable ground)
 *   public/og-craft.png          1200x630, the card of a link to the site (see THE CARD)
 *   public/og-craft-night.png    the same page by night, for a link shared by somebody in the dark look
 *   public/cards/*.jpg           what is the same on every shared settlement's card (lib/settlementCards.mjs)
 *
 * THE MEASURED RECTS. None of these live in src/components/nav/arrowGeometry.js —
 * that module maps the header's hit regions, not its ornament — so each was read
 * off the shipped strip's decoded pixels and is re-measured by
 * tests/build/brandDerivatives.test.js, which reds if the art is ever re-cut:
 *
 *   THE WAX SEAL   on the arrow a disc at centre (387.3, 29.3), radius 21.6 strip px.
 *                  Read as the crimson/brass boundary: the wax is red-dominant with a
 *                  collapsed green channel (g <= 0.55r) while the brass field sits at
 *                  g ~ 0.8r. Nothing is cut there any more: 42 px do not carry the sign.
 *   THE HOT WAX    268 x 336. The wax without its drips fills a disc at centre (134, 132),
 *                  radius 131.5 (WAX); the drips hang from row 252.
 *   THE WORDMARK   lettering ink at [191, 454) x [12, 49): capitals from row 12, the
 *                  baseline at row 41, the g of "Forge" down to row 48. Measured with
 *                  a PER-ROW threshold (0.55 x the row's median luma across the
 *                  plate) because the plate's lower half is in painted shadow and a
 *                  fixed threshold calls the whole of it ink.
 *   THE PLAQUE     ornament tip to ornament tip at [128, 505] — the same span
 *                  arrowGeometry.js calls LOGO_PLATE, re-confirmed here — with the
 *                  plate body over rows 2..61. The crop takes [121, 512) x [0, 63):
 *                  seven columns of plain wood on each side, which is all there is
 *                  (the cord binding to its left ends at column 120 and the one to
 *                  its right, BINDINGS[0], starts at column 512), and it is the
 *                  feather's whole budget.
 *
 * THE RIM STAYS AT EVERY SIZE (the owner, 2026-12-25, shown four cuts side by side: the
 * one "with the excess wax ... makes it look more legit"). A closer cut, the pressed
 * ring alone, would show the sign a little larger in a tab; it is not used anywhere. The
 * two tab sizes are a little lighter than the paint and crisper instead, since a dark red
 * on a dark tab bar is a hole. The parchment square that stood under the icons is gone:
 * it took a tenth of the width, and wax this red reads on a light bar and on a dark one.
 * The touch icon keeps its parchment, for iOS paints clear ground black.
 *
 * THE CARD (the owner's orders of 2026-12-26: "make it mirror the site where the top has the arrow
 * without the lettering ... and the bottom has the black ribbon", "remove the seal and the
 * SettlementForge and replace it with the plaque", "partition the arrow into three segments that we
 * can then add lettering to", "Freedom, Consequence, and Exploration", "in the bottom border in gold
 * lettering write" the line, "the edges need to fade too to a slight filter in the background", "the full card has to have the vellum grain, the picture
 * as well", "full strength").
 * It is a page of the site made small. Across its head lies the header's arrow with four of its
 * twines (lib/bareArrow.mjs) and a word on each of the three lengths of wood between them; across its
 * foot the footer's dark ribbon with its torn head and one line in gold. Between them, all on one skin, the Realm's table under a
 * slight veil of the paper's tone and a sheet of the site's own vellum whose edge melts into it, and
 * on the sheet the plaque with the name, cut out of the same arrow along its brass (lib/namePlate.mjs),
 * and the card's own line in ink, each word with a capital, its small "For" light and leaning. The sheet's edge is the site's own
 * recipe (scripts/generate-wash-outlines.mjs: a field from 1 in the middle to 0 outside, moved
 * by a noise that is strongest half way out, eased at both ends), worked out in arithmetic here
 * so that it does not hang on an SVG rasteriser.
 *
 * DETERMINISM, AND WHY THE CARD TYPE IS OUTLINES. Every byte comes from the paintings, the
 * vellum's tiles, Lora's bold face under public/fonts and the constants below — no clock, no
 * randomness, no ambient font lookup. The card copy is NOT set with a text
 * rasteriser: sharp's text path goes through pango/fontconfig, and fontconfig
 * silently falls back when it has no config to load (measured 2026-09-19 on this
 * box: `font: 'Lora 40'`, `font: 'Nunito 40'` and a deliberately bogus family all
 * rendered the SAME 475 px run, and passing `fontfile` changed nothing — the card
 * would have shipped in a substitute face with no error anywhere). So each line is
 * laid out by fontkit against the shipped TTF and emitted as GLYPH OUTLINES, which
 * need no font at raster time and cannot be substituted. Run the script twice and
 * diff — the test does exactly that.
 *
 * PROVENANCE. The strip is AI-generated art (openai:gpt-image@2026-09-16) carrying an
 * estate-written XMP credit, and a crop of it is still that art. sharp cannot carry
 * XMP into a PNG (measured: .keepMetadata() through a WebP -> PNG re-encode drops the
 * packet), so the two painted crops are stamped explicitly with the committed
 * injector's own packet builder and registered in scripts/ai-media-provenance.json, and
 * so are the card, by day and by night, which shows most of a painting and parts of the arrow, and the pieces of a
 * shared settlement's card. The icons COMPOSE the seal with a clear
 * or a parchment ground; the register's `_derived_marks` block names them and what they
 * descend from, and tests/build/brandDerivatives.test.js keeps that block honest.
 *
 * THE ENCODER IS NOT THE SAME ON EVERY PLATFORM, AND THAT IS WHY A MINT RECORD EXISTS.
 * Everything ABOVE this paragraph is about pixels, and the pixels are pure arithmetic:
 * the crops, the masks, the gradients and the glyph outlines are computed in JavaScript
 * and are identical on every host. The BYTES are not. sharp ships a different prebuilt
 * libvips per platform (`@img/sharp-darwin-arm64` here, `@img/sharp-linux-x64` on CI —
 * the same version numbers, different compiled binaries), and the palette PNG path runs
 * libimagequant plus a deflate through SIMD code chosen at build time. Measured
 * 2026-09-20: the committed art reproduces byte-for-byte on darwin/arm64 and does NOT on
 * ubuntu/x64, where `tests/build/brandDerivatives.test.js` had never run before PR #53.
 *
 * So the committed bytes are certified by a RECORD rather than by re-running the encoder
 * everywhere. `--record` writes tests/fixtures/brand-derivatives.mint.json: the signature
 * of the stack that minted them, the sha256 of every input the derivation reads, and the
 * sha256 and length of every file it wrote. The test then asserts on EVERY platform that
 * the shipped files are the minted files and the inputs are the minted inputs, and re-runs
 * the byte comparison only where the running stack equals the minting stack. A hand-edited
 * derivative, an edited script and an edited painting all red everywhere — which is
 * strictly more than the byte comparison caught, because it caught them only for whoever
 * happened to run the build tests on the minting platform.
 *
 * THE RECORD CARRIES NO TIMESTAMP, ON PURPOSE. Its provenance is the platform signature
 * and its input digests, all derived, so `--record` is byte-reproducible: re-run it and
 * `git diff` is empty unless something it certifies really moved.
 *
 * CANNOT-CATCH: the record pins the inputs this file DECLARES in DERIVATION_INPUTS. A new
 * input read by a future edit is covered only because that edit moves this file's own
 * sha256 and reds the arm until someone re-mints — at which point they must add it to
 * DERIVATION_INPUTS by hand. Adding a read without declaring it leaves that one file
 * unpinned from the next mint onward. Declare it in the same edit.
 *
 * Regenerate:  node scripts/derive-brand-marks.mjs
 * Verify:      node scripts/derive-brand-marks.mjs --out <dir>
 *   writes the same nineteen files under <dir>, mirroring their repo-relative paths and
 *   touching nothing in the tree. That is how the test re-runs the derivation and
 *   diffs it against the committed bytes without racing another suite reading
 *   public/ — and it is how a reviewer checks the art without a dirty worktree.
 * Re-mint:     node scripts/derive-brand-marks.mjs --record
 *   derives into a temp dir, REFUSES if what it produced is not what is on disk, and
 *   writes only tests/fixtures/brand-derivatives.mint.json. It never touches public/,
 *   and it is never a side effect of a plain run or of --out.
 *   On the minting stack from any machine: .github/workflows/brand-mint.yml runs it.
 *
 * @enforced-by tests/build/brandDerivatives.test.js
 */
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildXmpPacket, injectJpegXmp, injectPngXmp } from './inject-ai-provenance.mjs';
import { field } from './lib/skinNoise.mjs';
import { namePlate } from './lib/namePlate.mjs';
import { brassPlate } from './lib/brassPlate.mjs';
import { arrowOf, onSkin, pixels, rgb, skinOf } from './lib/cardPaint.mjs';
import { nightWax } from './lib/nightWax.mjs';
import { PAINTINGS, settlementCards } from './lib/settlementCards.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = resolve(ROOT, 'public');
const FONTS = resolve(PUBLIC, 'fonts');

/** The arrow. Served as painted; never re-cut by this script. */
export const STRIP = 'public/brand/arrow/arrow-strip.webp';

/** The seal that closes a forging: the master of every seal. Served as painted too. */
export const HOT_WAX = 'public/brand/seal-hot-wax.png';

/** The plain wood beside the strip, for the shaft of the card's bare arrow. */
export const FILLER = 'public/brand/arrow/arrow-filler.webp';

/** The seal without its drips, in HOT_WAX px: the square cut and its disc. */
export const WAX = Object.freeze({ left: 2, top: 0, width: 264, height: 264, r: 131.5 });

/** The seal's disc on the arrow, in strip px (see THE MEASURED RECTS). Reported, not cut. */
export const SEAL = Object.freeze({ cx: 387.3, cy: 29.3, r: 21.6 });

/** The painted wordmark's ink, in strip px. Reported, not cut — the plaque carries it. */
export const WORDMARK = Object.freeze({ x0: 191, x1: 454, capTop: 12, baseline: 41, bottom: 49 });

/** The plaque cut: the plate plus its seven columns of plain wood on each side. */
export const PLAQUE_CROP = Object.freeze({ left: 121, top: 0, width: 391, height: 63 });

/** The plate's ornament tips inside PLAQUE_CROP, in strip px (arrowGeometry.LOGO_PLATE). */
export const PLAQUE_PLATE = Object.freeze({ x0: 128, x1: 505, rowTop: 2, rowBottom: 61 });

/**
 * The feather, in strip px, per edge of the plaque cut. The sides get the whole wood
 * margin; the bottom gets five rows of the shaft's shadow; the top gets three, which
 * is a fade through the plate's own top frame — the painting is hard-cut at row 0
 * (the owner's crop line is the top of the wooden shaft) and an unfaded edge reads as
 * a seam against parchment.
 */
export const PLAQUE_FEATHER = Object.freeze({ left: 7, right: 7, top: 3, bottom: 5 });

/** The estate's parchment ground: the touch icon's. */
export const PARCHMENT = '#FBF5E6';

export const PLAQUE_SCALE = 2;
export const ICON_SIZES = Object.freeze([32, 192, 512]);
export const ICO_SIZES = Object.freeze([16, 32]);
export const APPLE_TOUCH_PX = 180;

/**
 * The touch icon's parchment is full-bleed (iOS composites no transparency) but the
 * seal sits inside the central-80% MASKABLE SAFE ZONE, exactly as the device it
 * replaces did: a disc inscribed edge-to-edge survives the rounded-rect mask but
 * touches it, and a mark with no air around it reads as a mistake on a home screen.
 */
export const APPLE_TOUCH_SAFE = 0.8;

/**
 * The seal the PDF carries inline. 256 would put ~28 KB of base64 in the dossier
 * worker for a mark drawn at about 34 pt; 192 is 419 dpi at that size, which is
 * past what any press needs and a third of the bytes.
 */
export const PDF_SEAL_PX = 192;
export const PDF_SEAL_MODULE = 'src/pdf/assets/brandSeal.js';

export const CARD = Object.freeze({ w: 1200, h: 630 });

/** What the card lies on: the Realm's table, the piece of it with the city, the compass and the lantern. */
export const CARD_TABLE = Object.freeze({ file: 'public/backgrounds/realm-table.jpg', left: 329, top: 9, width: 1318, height: 692 });

/** The veil of the paper's tone over the table. A page's own veil is 0.62; a card is small, and its lantern has to glow. */
export const CARD_VEIL = 0.34;

/** The sheet: the hair side of the site's vellum in its own tone (design/organic/material.js :: SKIN), each tile at the size a page lays it. */
export const CARD_SKIN = Object.freeze({
  tone: '#F4E9CF',
  tiles: Object.freeze([['public/textures/vellum-tone.png', 1152], ['public/textures/vellum-hair.png', 704], ['public/textures/vellum-tooth.png', 256]]),
});

/**
 * The one skin runs under the whole card, the painting too, and its grain is laid three times as strong as on a page: a card
 * is shown a third as large. The skin's slow clouds are no grain. They keep a page's strength on the sheet and half as much
 * again under the paint. The grain is what a blur of nine pixels takes away.
 */
export const CARD_GRAIN = 3;
const CARD_CLOUDS = 1.5;
const CARD_GRAIN_BLUR = 9;

/** Where the sheet stands at half its strength, how wide its edge fades on each side, and the noise that moves the edge. */
const CARD_SHEET = Object.freeze({ left: 158, top: 132, width: 884, height: 400, side: 190, head: 96, foot: 104, slope: 0.7, amp: 0.7, noise: 'card:33', waves: [160, 600] });

/** The palette's quality (measured 2026-12-26: 567,276 B and 181 colours at 80, the wax without a step in it; 623,497 B at 84). */
const CARD_QUALITY = 80;

/**
 * Across the head of the card the bare arrow (lib/bareArrow.mjs), rim to rim, and on each of its three free lengths of wood
 * one word, in the ink of the painted ones. `long`: how long it is in the painting's own pixels, drawn a quarter smaller than
 * painted. At that length the feather ends first and the second twine binds bare wood just past its tip, as on a real arrow
 * (the owner, 2026-12-26: "it has to come after it"); the first twine ends where the feather begins.
 */
export const CARD_ARROW = Object.freeze({ words: Object.freeze(['Freedom', 'Consequence', 'Exploration']), long: 1588, size: 33, colour: '#1E0801', baseline: 36 });

/** Across its foot the ribbon: the middle of its torn head, how far that wanders and how softly it ends, and the ribbon's two tones, left to right. On it stands one line in the palette's gold, in the italic and leaning `lean` degrees more than that does by itself. */
export const CARD_LINE = Object.freeze({ text: 'Our Towns Hold Together. Yours Can Too.', size: 34, colour: '#D9B566', top: 578, lean: 10 });
export const CARD_RIBBON = Object.freeze({ top: 556, wander: 7, soft: 20, noise: 'card:ribbon:1', waves: Object.freeze([40, 160]), tones: Object.freeze(['#1B1408', '#2C2210']) });

/**
 * The plaque with the name, cut out of the arrow by its own rim, and under it the card's own line, about as wide as the plaque, each centred on the
 * sheet. `light`: the small word of that line, in the light italic, leaning `lean` degrees more than that does by itself, smaller than its
 * neighbours and hung from the top of their letters (the owner, 2026-12-26); `gap`: the air between it and them.
 */
export const CARD_PLAQUE = Object.freeze({ width: 640, top: 176 });
export const CARD_HEADLINE = Object.freeze({ lines: Object.freeze(['Living Worlds', 'For Game Masters']), size: 74, colour: '#1B1408', top: 293, step: 83, light: Object.freeze({ word: 'For', size: 52, lean: 12, gap: 17 }) });

/**
 * The same page by day and by night (the owner, 2026-12-26: "the darkmode card link is used when" the one who shares stands in the dark look). By
 * night it lies on the night side of the site's vellum, the arrow is the night's with gold words on its black wood, and the line on the sheet is pale.
 * `grain` and `clouds`: how strong the skin's are on the paint and on the sheet, `edge`: how the sheet's edge fades, where that is not the day's.
 */
export const CARD_LOOKS = Object.freeze({
  day: Object.freeze({
    file: 'public/og-craft.png', strip: STRIP, filler: FILLER, seal: 'public/brand/seal.png', skin: CARD_SKIN, veil: CARD_VEIL, edge: Object.freeze({}),
    grain: Object.freeze([CARD_GRAIN, CARD_GRAIN]), clouds: Object.freeze([CARD_CLOUDS, 1]), words: CARD_ARROW.colour, headline: CARD_HEADLINE.colour, quality: CARD_QUALITY,
  }),
  night: Object.freeze({
    file: 'public/og-craft-night.png', strip: 'public/brand/arrow/arrow-strip-night.webp', filler: 'public/brand/arrow/arrow-filler-night.webp', seal: 'public/brand/seal-night.png',
    skin: Object.freeze({
      tone: '#2A2217',
      tiles: Object.freeze([['public/textures/vellum-tone-night.png', 1152], ['public/textures/vellum-hair-night.png', 704], ['public/textures/vellum-tooth-night.png', 256]]),
    }),
    veil: 0.5, edge: Object.freeze({ slope: 0.6, amp: 0.4 }), grain: Object.freeze([0.6, 1.8]), clouds: Object.freeze([0.4, 0.6]), words: '#E4B760', headline: '#ECE0C6', quality: 92,
  }),
});

/* ── THE MINT RECORD ───────────────────────────────────────────────────────────
 * See "THE ENCODER IS NOT THE SAME ON EVERY PLATFORM" in the header for why these
 * exist. Everything here is pure: no I/O, no sharp, no process state except through
 * an argument — so the test can drive the decision over synthetic signatures.
 */

/** Where `--record` writes, and where the test reads. */
export const MINT_RECORD = 'tests/fixtures/brand-derivatives.mint.json';

/**
 * Every file the derivation READS, repo-relative. The record pins each one's sha256,
 * so an edit to any of them reds on every platform until it is re-minted. Measured
 * 2026-09-20 from this file's own `readFileSync`/`openSync` sites and its local import
 * closure (`inject-ai-provenance.mjs`, which imports nothing but node builtins, and
 * `lib/skinNoise.mjs`, which imports nothing).
 * See CANNOT-CATCH in the header before adding a read.
 */
export const DERIVATION_INPUTS = Object.freeze([
  'scripts/derive-brand-marks.mjs',
  'scripts/inject-ai-provenance.mjs',
  'scripts/ai-media-provenance.json',
  STRIP,
  HOT_WAX,
  'public/fonts/Lora-Bold.ttf',
  'public/fonts/Lora-Italic.ttf',
  'scripts/lib/skinNoise.mjs',
  'scripts/lib/arrowPlates.mjs',
  'scripts/lib/namePlate.mjs',
  'scripts/lib/brassPlate.mjs',
  'scripts/lib/bareArrow.mjs',
  'scripts/lib/nightWax.mjs',
  'scripts/lib/cardPaint.mjs',
  'scripts/lib/settlementCards.mjs',
  'supabase/functions/og-image/card.js',
  CARD_TABLE.file,
  ...Object.values(CARD_LOOKS).flatMap((look) => [look.strip, look.filler, look.seal, ...look.skin.tiles.map(([file]) => file)]).filter((file) => file !== STRIP),
  ...Object.values(PAINTINGS).map((painting) => painting.file),
]);

/** The fields that decide whether comparing encoder BYTES means anything. */
export const SIGNATURE_FIELDS = Object.freeze(['platform', 'arch', 'sharp', 'vips']);

/**
 * BYTES where the running stack is the minting stack; DIMENSIONS anywhere else;
 * INVALID for a record that cannot be read, which is a hard failure and never a
 * silently skipped arm.
 */
export const MINT_MODES = Object.freeze({
  BYTES: 'bytes',
  DIMENSIONS: 'dimensions',
  INVALID: 'invalid',
});

/** This host's encoder signature. `sharp.versions` is passed in so this stays pure. */
export function runningSignature(versions) {
  return {
    platform: process.platform,
    arch: process.arch,
    sharp: versions?.sharp ?? null,
    vips: versions?.vips ?? null,
  };
}

/** A signature is four non-blank strings, or it is not a signature. */
function signatureProblem(label, signature) {
  if (!signature || typeof signature !== 'object' || Array.isArray(signature)) {
    return `the ${label} platform signature is not an object`;
  }
  const bad = SIGNATURE_FIELDS.filter(
    (field) => typeof signature[field] !== 'string' || signature[field].trim() === '',
  );
  return bad.length > 0
    ? `the ${label} platform signature is missing or malformed: ${bad.join(', ')}`
    : null;
}

/**
 * THE PLATFORM DECISION, as a pure function of two signatures.
 *
 * A byte comparison against a FRESH run can only hold where the encoder stack equals
 * the stack the committed bytes were minted on. Equal on all four fields → compare
 * bytes. Any field differing → compare decoded pixel DIMENSIONS instead, and say so.
 * Either signature unreadable → INVALID, so a missing or truncated record fails the
 * suite rather than quietly choosing the weaker arm.
 *
 * @param {unknown} running - this host's signature
 * @param {unknown} minted - the signature the record carries
 * @returns {{mode: string, differing: string[], problem: string|null}}
 */
export function mintComparisonMode(running, minted) {
  const problem = signatureProblem('running', running) ?? signatureProblem('minted', minted);
  if (problem) return { mode: MINT_MODES.INVALID, differing: [], problem };
  const differing = SIGNATURE_FIELDS.filter((field) => running[field] !== minted[field]);
  return {
    mode: differing.length === 0 ? MINT_MODES.BYTES : MINT_MODES.DIMENSIONS,
    differing,
    problem: null,
  };
}

/** One human line naming a foreign stack, for the CI log to carry. */
export function foreignStackLine(running, minted, differing) {
  const side = (s) => `${s.platform}/${s.arch} sharp ${s.sharp} vips ${s.vips}`;
  return `running ${side(running)} against a record minted on ${side(minted)}`
    + ` (differs on ${differing.join(', ')})`;
}

/**
 * A minimal ICO container embedding PNG images (the modern-browser-accepted
 * PNG-in-ICO form). ICONDIR (6B) + one ICONDIRENTRY (16B) per image + PNG blobs.
 * Carried over verbatim from scripts/gen-organic-logo.mjs, which no longer packs one.
 * @param {{size:number, png:Buffer}[]} images
 */
export function packIco(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);            // reserved
  header.writeUInt16LE(1, 2);            // type: icon
  header.writeUInt16LE(images.length, 4);
  const entries = [];
  const blobs = [];
  let offset = 6 + 16 * images.length;
  for (const { size, png } of images) {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0);  // width (0 = 256)
    e.writeUInt8(size >= 256 ? 0 : size, 1);  // height
    e.writeUInt8(0, 2);                        // palette
    e.writeUInt8(0, 3);                        // reserved
    e.writeUInt16LE(1, 4);                     // planes
    e.writeUInt16LE(32, 6);                    // bpp
    e.writeUInt32LE(png.length, 8);            // bytes
    e.writeUInt32LE(offset, 12);               // offset
    entries.push(e);
    blobs.push(png);
    offset += png.length;
  }
  return Buffer.concat([header, ...entries, ...blobs]);
}

/**
 * An RGBA buffer whose alpha is 255 inside a circle and 0 outside, with one
 * output pixel of anti-aliasing on the rim. Built here rather than handed to an
 * SVG rasteriser so the edge is the same on every host.
 * @param {number} n - the square's side in output px
 * @param {number} r - the circle's radius in output px
 */
export function discMask(n, r) {
  const buf = Buffer.alloc(n * n * 4);
  const c = n / 2;
  for (let y = 0; y < n; y += 1) {
    for (let x = 0; x < n; x += 1) {
      const d = Math.hypot(x + 0.5 - c, y + 0.5 - c);
      // A linear ramp across the last output pixel: 1 inside r - 0.5, 0 beyond r + 0.5.
      const a = Math.round(255 * Math.min(1, Math.max(0, r + 0.5 - d)));
      const i = (y * n + x) * 4;
      buf[i] = 255; buf[i + 1] = 255; buf[i + 2] = 255; buf[i + 3] = a;
    }
  }
  return buf;
}

/**
 * An RGBA buffer whose alpha ramps in from each edge — the plaque's feather.
 * @param {number} w
 * @param {number} h
 * @param {{left:number, right:number, top:number, bottom:number}} ramp - output px
 */
export function featherMask(w, h, ramp) {
  const buf = Buffer.alloc(w * h * 4);
  const edge = (d, n) => (n <= 0 ? 1 : Math.min(1, (d + 0.5) / n));
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const a = Math.round(255 * Math.min(
        edge(x, ramp.left),
        edge(w - 1 - x, ramp.right),
        edge(y, ramp.top),
        edge(h - 1 - y, ramp.bottom),
      ));
      const i = (y * w + x) * 4;
      buf[i] = 255; buf[i + 1] = 255; buf[i + 2] = 255; buf[i + 3] = a;
    }
  }
  return buf;
}

/**
 * How strong the card's sheet is at every pixel, 0 to 1: full in the middle, nothing outside, and between them a long
 * soft fade that wanders. The recipe is the pages' own (scripts/generate-wash-outlines.mjs).
 * @param {{ slope?: number, amp?: number }} [edge] a look's own fade @returns {Float64Array}
 */
export function cardSheet(edge = {}) {
  const { left, top, width, height, side, head, foot, slope, amp, noise, waves: [lo, hi] } = { ...CARD_SHEET, ...edge };
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const eased = (v) => v * v * v * (v * (6 * v - 15) + 10);
  const moved = field(noise, 2048, 1024, { beta: 1.6, lo, hi });
  const out = new Float64Array(CARD.w * CARD.h);
  for (let y = 0; y < CARD.h; y += 1) {
    const down = Math.min(clamp((y - top + head / 2) / head), clamp((top + height + foot / 2 - y) / foot));
    for (let x = 0; x < CARD.w; x += 1) {
      const f = down * Math.min(clamp((x - left + side / 2) / side), clamp((left + width + side / 2 - x) / side));
      const wild = 4 * f * (1 - f) * Math.max(-1, Math.min(1, moved[y * 2048 + x] / 2.2));
      const v = clamp(slope * (f - 0.5 + amp * wild) + 0.5);
      out[y * CARD.w + x] = eased(clamp((v - 0.5 + slope / 2) / slope));
    }
  }
  return out;
}

/**
 * How strong the ribbon is at every pixel, 0 to 1: nothing above its torn head, whole below it.
 * @returns {Float64Array}
 */
export function cardRibbon() {
  const { top, wander, soft, noise, waves: [lo, hi] } = CARD_RIBBON;
  const moved = field(noise, 2048, 1024, { beta: 1.6, lo, hi });
  const out = new Float64Array(CARD.w * CARD.h);
  for (let y = 0; y < CARD.h; y += 1) {
    for (let x = 0; x < CARD.w; x += 1) {
      const t = Math.min(1, Math.max(0, (y - top - wander * Math.max(-1.7, Math.min(1.7, moved[y * 2048 + x]))) / soft + 0.5));
      out[y * CARD.w + x] = t * t * (3 - 2 * t);
    }
  }
  return out;
}

/**
 * One line of copy as an SVG of GLYPH OUTLINES, laid out by the font's own tables
 * (fontkit applies the face's kerning and ligatures, so this is the typography Lora
 * was drawn for, not a naive advance sum).
 *
 * @param {import('fontkit').Font} font
 * @param {string} text
 * @param {number} size - em size in px
 * @param {string} color
 * @returns {{ svg: string, width: number, height: number }}
 */
export function outlineLine(font, text, size, color, lean = 0) {
  const run = font.layout(text);
  const scale = size / font.unitsPerEm;
  const parts = [];
  let pen = 0;
  run.glyphs.forEach((glyph, i) => {
    const pos = run.positions[i];
    const d = glyph.path.toSVG();
    // A space has no contours; it moves the pen and draws nothing.
    if (d) {
      const x = (pen + (pos.xOffset || 0)) * scale;
      const y = -(pos.yOffset || 0) * scale;
      parts.push(`<path transform="translate(${x} ${y}) scale(${scale} ${-scale})" d="${d}"/>`);
    }
    pen += pos.xAdvance;
  });
  const width = Math.ceil(pen * scale);
  const ascent = font.ascent * scale;
  const height = Math.ceil(ascent - font.descent * scale);
  if (lean) {
    const slope = Math.tan((lean * Math.PI) / 180), under = Math.ceil(-font.descent * scale * slope), wide = width + under + Math.ceil(ascent * slope);
    return {
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${wide}" height="${height}">`
        + `<g fill="${color}" transform="translate(${under} ${ascent}) skewX(${-lean})">${parts.join('')}</g></svg>`,
      width: wide,
      height,
    };
  }
  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">`
      + `<g fill="${color}" transform="translate(0 ${ascent})">${parts.join('')}</g></svg>`,
    width,
    height,
  };
}

async function main() {
  const { default: sharp } = await import('sharp');
  const fontkit = await import('fontkit');

  // --out <dir> mirrors the repo-relative paths under <dir> and leaves the tree alone.
  const outAt = process.argv.indexOf('--out');
  const outGiven = outAt >= 0 && process.argv[outAt + 1] ? resolve(process.argv[outAt + 1]) : null;
  // --record is its own mode, never a side effect of a plain run or of --out.
  const recording = process.argv.includes('--record');
  if (recording && outGiven) {
    console.error('[derive-brand-marks] --record and --out are different jobs: --record derives'
      + ' into a temp dir and writes only the mint record. Run them separately.');
    process.exit(2);
  }
  const scratch = recording ? mkdtempSync(join(tmpdir(), 'sf-brand-mint-')) : null;
  const OUT_ROOT = scratch ?? outGiven ?? ROOT;
  mkdirSync(resolve(OUT_ROOT, 'public', 'brand'), { recursive: true });
  mkdirSync(resolve(OUT_ROOT, 'public', 'cards'), { recursive: true });
  mkdirSync(resolve(OUT_ROOT, dirname(PDF_SEAL_MODULE)), { recursive: true });

  const strip = readFileSync(resolve(ROOT, STRIP));
  const register = JSON.parse(readFileSync(resolve(ROOT, 'scripts', 'ai-media-provenance.json'), 'utf8'));
  const wrote = [];
  /** Every file this run produced, as the mint record measures them. */
  const produced = [];
  const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

  /**
   * Quantise to a 256-entry palette. MEASURED on the plaque cut (2026-09-19):
   * 248,686 B at 8 bits per channel, 43,806 B at 256 colours with the seal's
   * modelling intact, 17,652 B at 128 where the wax posterises into bands and the
   * plate's shadow steps. 256 is the floor that keeps the painting.
   */
  const PALETTE = Object.freeze({ palette: true, colours: 256, compressionLevel: 9, effort: 10 });

  /** Write a file, stamping the painted crops with the committed injector's credit. */
  const emit = (rel, buf) => {
    const row = register.assets[rel];
    const credit = rel.endsWith('.jpg') ? injectJpegXmp : injectPngXmp;
    const out = row ? credit(buf, buildXmpPacket(rel, row)) : buf;
    writeFileSync(resolve(OUT_ROOT, rel), out);
    wrote.push(`${rel} ${out.length}`);
    produced.push({ rel, sha256: sha256(out), bytes: out.length });
    return out;
  };

  /* ── 1. the wax seal, round, transparent outside the disc: the icons and the print ── */
  // The cut goes on as bare pixels: seal.png gets its own credit from emit(), and an icon
  // carries none (the register's "why no packet"), so the painting's packet must not ride along.
  const { data: waxCut, info: waxInfo } = await sharp(readFileSync(resolve(ROOT, HOT_WAX)))
    .extract({ left: WAX.left, top: WAX.top, width: WAX.width, height: WAX.height })
    .ensureAlpha()
    .keepMetadata()
    .raw()
    .toBuffer({ resolveWithObject: true });

  /**
   * The seal at n px, disc-masked over the painting's own edge. `tab` is the tab's two
   * sizes: lighter than the paint and crisper (see THE RIM STAYS).
   */
  const sealAt = async (n, { tab = false } = {}) => {
    let face = sharp(waxCut, { raw: waxInfo }).resize(n, n, { kernel: 'lanczos3' });
    if (tab) face = face.linear([1.12, 1, 1], [4, 2, 2]).sharpen({ sigma: 0.6, m1: 1, m2: 1.6 });
    else if (n < WAX.width) face = face.sharpen({ sigma: 0.5, m1: 0.4, m2: 0.8 });
    return sharp(await face.png().keepMetadata().toBuffer())
      .composite([{ input: discMask(n, (WAX.r / WAX.width) * n), raw: { width: n, height: n, channels: 4 }, blend: 'dest-in' }])
      .png(PALETTE)
      .keepMetadata()
      .toBuffer();
  };

  /* ── 1b. the logo as the pages draw it: the painting whole, with its drips, and by night in blue wax (lib/nightWax.mjs) ── */
  const { data: hot, info: hotInfo } = await sharp(readFileSync(resolve(ROOT, HOT_WAX))).ensureAlpha().keepMetadata().raw().toBuffer({ resolveWithObject: true });
  const inBlue = (raw) => {
    const out = Buffer.from(raw);
    for (let i = 0; i < out.length; i += 4) nightWax([out[i], out[i + 1], out[i + 2]]).forEach((v, c) => { out[i + c] = Math.round(v); });
    return out;
  };
  const whole = (raw) => sharp(raw, { raw: hotInfo }).png(PALETTE).keepMetadata().toBuffer();
  const seal = emit('public/brand/seal.png', await whole(hot));
  emit('public/brand/seal-night.png', await whole(inBlue(hot)));

  /* ── 2. the plaque, feathered into transparency ────────────────────────────── */
  const pw = PLAQUE_CROP.width * PLAQUE_SCALE;
  const ph = PLAQUE_CROP.height * PLAQUE_SCALE;
  const plaqueRgba = await sharp(strip)
    .extract({ left: PLAQUE_CROP.left, top: PLAQUE_CROP.top, width: PLAQUE_CROP.width, height: PLAQUE_CROP.height })
    .resize(pw, ph, { kernel: 'lanczos3' })
    .composite([{
      input: featherMask(pw, ph, {
        left: PLAQUE_FEATHER.left * PLAQUE_SCALE,
        right: PLAQUE_FEATHER.right * PLAQUE_SCALE,
        top: PLAQUE_FEATHER.top * PLAQUE_SCALE,
        bottom: PLAQUE_FEATHER.bottom * PLAQUE_SCALE,
      }),
      raw: { width: pw, height: ph, channels: 4 },
      blend: 'dest-in',
    }])
    .png({ compressionLevel: 9 })
    .keepMetadata()
    .toBuffer();
  emit('public/brand/plaque.png', await sharp(plaqueRgba).png(PALETTE).keepMetadata().toBuffer());

  /* ── 2b. the arrow's empty plate, the ground of one button, by day and by night (lib/brassPlate.mjs) ── */
  for (const [night, look] of [['', CARD_LOOKS.day], ['-night', CARD_LOOKS.night]]) {
    const pieces = brassPlate(await pixels(sharp, resolve(ROOT, look.strip)));
    for (const [name, { data, width, height }] of Object.entries(pieces)) {
      emit(`public/brand/brass-${name}${night}.png`, await sharp(data, { raw: { width, height, channels: 4 } }).png(PALETTE).keepMetadata().toBuffer());
    }
  }

  /* ── 3. the icon set: the seal on clear ground, the touch icon's on parchment ── */
  for (const n of ICON_SIZES) emit(`public/favicon-${n}.png`, await sealAt(n, { tab: n <= 32 }));
  const inner = Math.round(APPLE_TOUCH_PX * APPLE_TOUCH_SAFE);
  emit('public/apple-touch-icon.png', await sharp({
    create: { width: APPLE_TOUCH_PX, height: APPLE_TOUCH_PX, channels: 4, background: PARCHMENT },
  })
    .composite([{ input: await sealAt(inner), top: (APPLE_TOUCH_PX - inner) / 2, left: (APPLE_TOUCH_PX - inner) / 2 }])
    .png(PALETTE)
    .keepMetadata()
    .toBuffer());
  const ico = [];
  for (const n of ICO_SIZES) ico.push({ size: n, png: await sealAt(n, { tab: true }) });
  emit('public/favicon.ico', packIco(ico));

  /* ── 4. the PDF's copy of the seal ─────────────────────────────────────────── */
  // @react-pdf resolves an <Image src> string through the filesystem in node and
  // through fetch in the worker, and swallows the failure either way (it warns and
  // draws nothing). A data URI is the one shape that is byte-identical in the
  // worker, in the main-thread fallback and under vitest's node environment — so
  // the seal travels WITH the module instead of being fetched from /public.
  const pdfSeal = await sealAt(PDF_SEAL_PX);
  const pdfModule = `/**\n`
    + ` * pdf/assets/brandSeal — THE WAX SEAL, as bytes the dossier carries.\n`
    + ` *\n`
    + ` * GENERATED by scripts/derive-brand-marks.mjs from public/brand/seal-hot-wax.png.\n`
    + ` * Do not edit by hand; re-run the script. It is a data URI rather than a public/ URL\n`
    + ` * because @react-pdf reads an <Image src> string off the filesystem under node and\n`
    + ` * over fetch in the worker, warns on failure and draws nothing — a seal that silently\n`
    + ` * vanishes from the paid surface is exactly the failure this estate refuses.\n`
    + ` *\n`
    + ` * @enforced-by tests/build/brandDerivatives.test.js\n`
    + ` */\n`
    + `/** The seal at ${PDF_SEAL_PX}px, disc-masked, as an inline PNG data URI. */\n`
    + `export const BRAND_SEAL_PNG = 'data:image/png;base64,${pdfSeal.toString('base64')}';\n`;
  writeFileSync(resolve(OUT_ROOT, PDF_SEAL_MODULE), pdfModule);
  wrote.push(`${PDF_SEAL_MODULE} ${Buffer.byteLength(pdfModule)}`);
  produced.push({
    rel: PDF_SEAL_MODULE,
    sha256: sha256(Buffer.from(pdfModule)),
    bytes: Buffer.byteLength(pdfModule),
  });

  /* ── 5. the card of a link, by day and by night: a page of the site made small (see THE CARD) ────── */
  const lora = fontkit.openSync(resolve(FONTS, 'Lora-Bold.ttf'));
  const italic = fontkit.openSync(resolve(FONTS, 'Lora-Italic.ttf'));
  const table = await sharp(readFileSync(resolve(ROOT, CARD_TABLE.file)))
    .extract({ left: CARD_TABLE.left, top: CARD_TABLE.top, width: CARD_TABLE.width, height: CARD_TABLE.height })
    .resize(CARD.w, CARD.h, { kernel: 'lanczos3' })
    .removeAlpha()
    .keepMetadata()
    .raw()
    .toBuffer();
  const ribbon = cardRibbon();
  const dark = CARD_RIBBON.tones.map(rgb);

  const mid = CARD_SHEET.left + CARD_SHEET.width / 2;
  const line = async (text, { size, colour, lean }, top, font = lora) => {
    const set = outlineLine(font, text, size, colour, lean);
    return { input: await sharp(Buffer.from(set.svg)).keepMetadata().png().toBuffer(), top, left: Math.round(mid - set.width / 2) };
  };
  /** A line of letters as pixels, with the box its ink fills. */
  const inked = async (set) => {
    const { data, info } = await sharp(Buffer.from(set.svg)).ensureAlpha().keepMetadata().raw().toBuffer({ resolveWithObject: true });
    const box = { x0: info.width, x1: 0, y0: info.height };
    for (let y = 0; y < info.height; y += 1) for (let x = 0; x < info.width; x += 1) if (data[(y * info.width + x) * 4 + 3] > 127) { box.x0 = Math.min(box.x0, x); box.x1 = Math.max(box.x1, x + 1); box.y0 = Math.min(box.y0, y); }
    return { input: await sharp(Buffer.from(set.svg)).keepMetadata().png().toBuffer(), ...box };
  };
  // The small word of the headline stands light and leaning beside the bold ones, as old title pages set it, its top level with theirs
  const headline = async (text, colour, top) => {
    const { light, size } = CARD_HEADLINE;
    if (!text.startsWith(`${light.word} `)) return [await line(text, { ...CARD_HEADLINE, colour }, top)];
    const small = await inked(outlineLine(italic, light.word, light.size, colour, light.lean)), bold = await inked(outlineLine(lora, text.slice(light.word.length + 1), size, colour));
    const left = Math.round(mid - (small.x1 - small.x0 + light.gap + bold.x1 - bold.x0) / 2);
    return [
      { input: small.input, top: top + bold.y0 - small.y0, left: left - small.x0 },
      { input: bold.input, top, left: left + small.x1 - small.x0 + light.gap - bold.x0 },
    ];
  };

  for (const look of Object.values(CARD_LOOKS)) {
    // One skin under everything: the bare tone where the sheet is whole, the veiled painting where it is gone, and over both the skin's clouds and its grain.
    const { skin, clouds } = await skinOf(sharp, ROOT, look.skin, CARD, CARD_GRAIN_BLUR);
    const tone = rgb(look.skin.tone);
    const strength = cardSheet(look.edge);
    const ground = Buffer.alloc(CARD.w * CARD.h * 3);
    for (let i = 0; i < ground.length; i += 1) {
      const c = i % 3, k = (i - c) / 3, s = strength[k];
      const veiled = table[i] * (1 - look.veil) + tone[c] * look.veil;
      const black = dark[0][c] + (dark[1][c] - dark[0][c]) * ((k % CARD.w) / CARD.w);
      const flat = (veiled * (1 - s) + tone[c] * s) * (1 - ribbon[k]) + black * ribbon[k];
      ground[i] = onSkin(flat, tone[c], skin[i], clouds[i], look.clouds[0] * (1 - s) + look.clouds[1] * s, look.grain[0] + (look.grain[1] - look.grain[0]) * s);
    }

    // The arrow, whole across the card, and the plaque, cut out of the strip by its rim at the card's own size.
    const arrow = await arrowOf(sharp, ROOT, look, CARD_ARROW.long, CARD.w);
    const onWood = await Promise.all(CARD_ARROW.words.map(async (word, i) => {
      const set = outlineLine(lora, word, CARD_ARROW.size, look.words);
      const [a, b] = arrow.fields[i];
      return {
        input: await sharp(Buffer.from(set.svg)).keepMetadata().png().toBuffer(),
        top: Math.round(CARD_ARROW.baseline - (lora.ascent * CARD_ARROW.size) / lora.unitsPerEm),
        left: Math.round((a + b - set.width) / 2),
      };
    }));
    const plate = namePlate(await pixels(sharp, resolve(ROOT, look.strip)), CARD_PLAQUE.width);
    const card = await sharp(ground, { raw: { width: CARD.w, height: CARD.h, channels: 3 } })
      .composite([
        { input: arrow.png, top: 0, left: 0 },
        ...onWood,
        { input: plate.data, raw: { width: plate.width, height: plate.height, channels: 4 }, top: Math.round(CARD_PLAQUE.top - plate.above), left: Math.round(mid - plate.width / 2) },
        ...(await Promise.all(CARD_HEADLINE.lines.map((text, i) => headline(text, look.headline, CARD_HEADLINE.top + i * CARD_HEADLINE.step)))).flat(),
        await line(CARD_LINE.text, CARD_LINE, CARD_LINE.top, italic),
      ])
      .removeAlpha()
      // WhatsApp asks for a picture under 600 KB, and grain weighs: fewer colours than PALETTE's 256, dithered into the grain
      .keepMetadata()
      .png({ palette: true, quality: look.quality, compressionLevel: 9, effort: 10 })
      .toBuffer();
    emit(look.file, card);
  }

  /* ── 6. what is the same on every shared settlement's card (lib/settlementCards.mjs) ────── */
  const letters = (text, size, colour) => {
    const { minX, maxX } = lora.layout(text).bbox;
    return { ...outlineLine(lora, text, size, colour), ink: [minX, maxX].map((x) => (x * size) / lora.unitsPerEm) };
  };
  const paint = { card: CARD, looks: CARD_LOOKS, blur: CARD_GRAIN_BLUR, dark, long: CARD_ARROW.long, letters, ascent: lora.ascent / lora.unitsPerEm };
  for await (const [rel, picture] of settlementCards(sharp, ROOT, paint)) emit(rel, picture);

  if (recording) {
    // The record certifies the SHIPPED bytes. If what this run produced is not what is
    // on disk, the tree is mid-edit and a record cut now would certify bytes nobody
    // shipped — the one failure this mode can have. Refuse, naming the files.
    const drift = produced.filter(({ rel, sha256: fresh }) => {
      try {
        return sha256(readFileSync(resolve(ROOT, rel))) !== fresh;
      } catch {
        return true;
      }
    });
    rmSync(scratch, { recursive: true, force: true });
    if (drift.length > 0) {
      console.error('[derive-brand-marks] REFUSING TO MINT: these shipped files are not what the'
        + ' script produces on this host, so a record cut now would certify bytes nobody ships.'
        + ' Run the script plainly, commit the result, then re-mint:'
        + `\n  ${drift.map((d) => d.rel).join('\n  ')}`);
      process.exit(1);
    }
    const record = {
      _doc: [
        'GENERATED by `node scripts/derive-brand-marks.mjs --record`. NEVER HAND-EDIT.',
        'It certifies that the brand derivatives committed under public/ (and the PDF seal',
        'module under src/) are the output of the committed script over the committed',
        'inputs, measured on the stack named in mintedOn.',
        'WHY IT EXISTS: sharp ships a different prebuilt libvips per platform, so the PNG',
        'palette and deflate encoders do not emit identical bytes on darwin/arm64 and',
        'linux/x64 for identical input pixels. A byte comparison against a fresh run is',
        'therefore only meaningful on the minting stack; everywhere else the test compares',
        'decoded pixel dimensions and leans on the two digest arms below.',
        'It carries no timestamp on purpose: every field is derived, so --record is',
        'byte-reproducible and a re-run leaves an empty git diff unless something moved.',
        'TO RE-MINT: re-run the derivation plainly, commit the art, then --record. The mode',
        'refuses to write while any shipped file differs from what the script produces.',
      ],
      mintedOn: runningSignature(sharp.versions),
      inputs: Object.fromEntries(
        DERIVATION_INPUTS.map((rel) => [rel, sha256(readFileSync(resolve(ROOT, rel)))]),
      ),
      outputs: Object.fromEntries(
        produced.map(({ rel, sha256: hash, bytes }) => [rel, { sha256: hash, bytes }]),
      ),
    };
    writeFileSync(resolve(ROOT, MINT_RECORD), `${JSON.stringify(record, null, 2)}\n`);
    console.log(`[derive-brand-marks] minted ${MINT_RECORD} on ${record.mintedOn.platform}/`
      + `${record.mintedOn.arch} (sharp ${record.mintedOn.sharp}, vips ${record.mintedOn.vips}):`
      + ` ${Object.keys(record.inputs).length} inputs, ${Object.keys(record.outputs).length} outputs`);
    return;
  }

  console.log(`[derive-brand-marks] ${wrote.length} files from ${STRIP} and ${HOT_WAX}, seal ${seal.length} B\n  ${wrote.join('\n  ')}`);
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch((e) => { console.error(e); process.exit(1); });
