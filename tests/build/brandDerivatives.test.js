/**
 * tests/build/brandDerivatives.test.js — THE BRAND DERIVATIVES ARE THE PAINTING.
 *
 * The owner's order of 2026-09-19 (ODQ §934.17) took the brand off a drawing and
 * put it on his own arrow-header painting: every icon, every share card and the
 * eager mark are now CUTS of public/brand/arrow/arrow-strip.webp, made by
 * scripts/derive-brand-marks.mjs. This file is what stops that from rotting.
 *
 * ⛔ WHY A "THE FILES EXIST" TEST WOULD BE WORTHLESS HERE. Every failure this
 * family actually produces is silent:
 *   - a card rendered in a SUBSTITUTE FACE. sharp's text path goes through
 *     pango/fontconfig and falls back without a word when it has no config to
 *     load — measured on the build box, `Lora 40`, `Nunito 40` and a bogus family
 *     all produced the same 475 px run. Nothing threw. The cards would simply have
 *     been wrong.
 *   - an <Image src> the PDF cannot resolve. @react-pdf warns to the console and
 *     draws NOTHING, and no PDF test in this estate reads console.warn, so the
 *     seal would vanish from the paid surface with the suite green.
 *   - an icon link pointing at a size the file is not, which no browser reports.
 *   - a re-cut of the art that moves the seal under a crop that is still hard-coded
 *     where it used to be — the crop would silently take brass and wood.
 * So the arms below re-MEASURE the painting, re-RUN the derivation and diff its
 * bytes, and read the actual pixels behind every declared size.
 *
 * ⚠ THE DERIVATION RUNS OUT OF TREE. `--out <dir>` mirrors the repo-relative paths
 * under a temp dir, so this file never writes into public/ and can never race
 * another suite reading it — and a non-deterministic script reds here instead of
 * quietly leaving a dirty worktree behind as its "fix".
 *
 * ⚠ DETERMINISM IS PROVED TWICE, ON PURPOSE. Comparing one run against the
 * committed bytes proves the commit matches THIS host; comparing two fresh runs
 * against each other proves the script has no ambient input at all. Either alone
 * would pass for a script that had, say, baked a timestamp into a PNG chunk.
 *
 * ⛔ THE ENCODER IS NOT THE SAME ON EVERY PLATFORM, AND THAT IS WHY THE BYTE ARM WAS
 * RE-CUT INTO THREE (2026-09-20, PR #53's first CI run). The arm below used to compare
 * the committed bytes against a fresh run, full stop. It was green on the owner's Mac
 * and had never run in CI; the first time it did, it failed on ubuntu x64 — because
 * sharp ships a different prebuilt libvips per platform (@img/sharp-darwin-arm64 vs
 * @img/sharp-linux-x64, the same version numbers, different compiled binaries) and the
 * palette-PNG quantiser and deflate do not emit identical bytes for identical input
 * pixels. The sibling "two fresh runs agree" arm PASSED there, which is the measurement
 * that localises it: the derivation is deterministic on each platform and differs only
 * BETWEEN them. The PIXELS never differ — the crops, masks, gradients and glyph
 * outlines are computed in JavaScript.
 *
 * So the claim is made TRUE EVERYWHERE rather than skipped anywhere:
 *   ARM A  the shipped files are the files tests/fixtures/brand-derivatives.mint.json
 *          certifies                                        — runs on every platform
 *   ARM B  the painting, the provenance register, the two Lora faces and the script's
 *          own import closure are the inputs that record was minted over
 *                                                            — runs on every platform
 *   ARM C  a fresh run is byte-identical to the record ON THE MINTING STACK; on any
 *          other stack it must still produce all twenty-three paths, each DECODING to the same
 *          pixel size as its committed twin, and it prints one line to the CI log
 *          naming the foreign stack and what it did instead.
 *
 * ⭐ THIS IS STRICTLY STRONGER THAN WHAT IT REPLACED, not a weakening. An edit to the
 * script or to the painting without a re-mint now reds on EVERY platform (ARM B);
 * before, that drift surfaced only as an output byte difference, which only whoever ran
 * the build tests on the minting platform could ever see. What is given up is narrow and
 * named: off the minting stack, a change that altered the ENCODED bytes while leaving
 * the inputs, the shipped files and the pixel geometry all identical would not be seen —
 * and no such change exists that is not already an input change.
 *
 * ⛔ THE RECORD IS GENERATED, NEVER HAND-WRITTEN, AND IT IS NOT TRUSTED FOR BEING
 * GENERATED. `node scripts/derive-brand-marks.mjs --record` derives into a temp dir,
 * refuses to write while any shipped file differs from what it just produced, and
 * touches nothing under public/. A doctored row in it reds ARM A all the same.
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import sharp from 'sharp';

import HouseDevice, { HOUSE_SEAL_NIGHT_SRC, HOUSE_SEAL_SRC } from '../../src/components/brand/HouseDevice.jsx';
import { BRAND_SEAL_PNG } from '../../src/pdf/assets/brandSeal.js';
import { namePlate } from '../../scripts/lib/namePlate.mjs';
import {
  CARD, CARD_ARROW, CARD_HEADLINE, CARD_LINE, CARD_LOOKS, CARD_PLAQUE, CARD_RIBBON, CARD_SKIN, CARD_TABLE, CARD_VEIL, DERIVATION_INPUTS, FILLER, HOT_WAX,
  MINT_MODES, MINT_RECORD, PDF_SEAL_MODULE, PLAQUE_CROP, PLAQUE_PLATE, cardRibbon, cardSheet,
  SEAL, SIGNATURE_FIELDS, STRIP, WAX, WORDMARK,
  foreignStackLine, mintComparisonMode, runningSignature,
} from '../../scripts/derive-brand-marks.mjs';
import { FEATHER, TWINES, bareArrow } from '../../scripts/lib/bareArrow.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const DERIVE = join(ROOT, 'scripts', 'derive-brand-marks.mjs');
const INDEX_HTML = readFileSync(join(ROOT, 'index.html'), 'utf8');
const register = JSON.parse(readFileSync(join(ROOT, 'scripts', 'ai-media-provenance.json'), 'utf8'));

/**
 * The shipped strip's digest, the SAME pin tests/build/arrowHeaderAssets.test.js
 * holds. It is repeated here rather than imported because this file's whole claim
 * is "these crops came out of THAT painting": if the art is re-cut, every rect
 * below is a guess about pixels that no longer exist, and this is the arm that
 * says so first.
 */
const STRIP_SHA256 = '136ef477dc1ac605412f3d8b2ae82beca284ca28b8fd23eafe674db5a9a84078';

/** Every file the derivation writes, repo-relative, in the script's own order. */
const DERIVED = Object.freeze([
  'public/brand/seal.png',
  'public/brand/seal-night.png',
  'public/brand/plaque.png',
  'public/brand/brass-plate.png',
  'public/brand/brass-crest.png',
  'public/brand/brass-plate-night.png',
  'public/brand/brass-crest-night.png',
  'public/favicon-32.png',
  'public/favicon-192.png',
  'public/favicon-512.png',
  'public/apple-touch-icon.png',
  'public/favicon.ico',
  PDF_SEAL_MODULE,
  'public/og-craft.png',
  'public/og-craft-night.png',
  ...['', '-night'].flatMap((look) => ['thorpe', 'village', 'city', 'sheet'].map((piece) => `public/cards/${piece}${look}.jpg`)),
]);

const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const isPng = (buf) => buf.subarray(0, 8).equals(PNG_MAGIC);
const pngDims = (buf) => ({ w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) });

/** The PNG layers packed into an ICO, as {size, png}. */
function icoLayers(buf) {
  expect(buf.readUInt16LE(0), 'ICO reserved field').toBe(0);
  expect(buf.readUInt16LE(2), 'ICO type is icon').toBe(1);
  const count = buf.readUInt16LE(4);
  const out = [];
  for (let i = 0; i < count; i += 1) {
    const entry = 6 + 16 * i;
    out.push({
      size: buf.readUInt8(entry) || 256,
      png: buf.subarray(buf.readUInt32LE(entry + 12), buf.readUInt32LE(entry + 12) + buf.readUInt32LE(entry + 8)),
    });
  }
  return out;
}

/** A public/ asset by its root-absolute URL. */
const publicFile = (url) => join(ROOT, 'public', url.replace(/^\//, ''));

/** Every declared icon link in index.html, as {rel, href, sizes, type}. */
function iconLinks(html) {
  const out = [];
  for (const tag of html.match(/<link\b[^>]*>/g) || []) {
    const rel = (tag.match(/\brel="([^"]+)"/) || [])[1];
    if (rel !== 'icon' && rel !== 'apple-touch-icon') continue;
    out.push({
      rel,
      href: (tag.match(/\bhref="([^"]+)"/) || [])[1],
      sizes: (tag.match(/\bsizes="([^"]+)"/) || [])[1] || null,
      type: (tag.match(/\btype="([^"]+)"/) || [])[1] || null,
    });
  }
  return out;
}

const metaContent = (html, attr, name) =>
  (html.match(new RegExp(`<meta[^>]*\\b${attr}="${name}"[^>]*\\bcontent="([^"]*)"`)) || [])[1];

/** Every node in a react-pdf element tree, function components executed. */
function pdfNodes(node, out = []) {
  if (node === null || node === undefined || typeof node === 'boolean') return out;
  if (Array.isArray(node)) {
    for (const child of node) pdfNodes(child, out);
    return out;
  }
  if (typeof node !== 'object') return out;
  if (typeof node.type === 'function') return pdfNodes(node.type(node.props || {}), out);
  out.push(node);
  return pdfNodes(node.props ? node.props.children : null, out);
}

/* ── THE MINT RECORD, AND THE TWO PURE COMPARATORS THE PLANTS DRIVE ──────────────
 * See the ⚠ THE ENCODER IS NOT THE SAME ON EVERY PLATFORM note in the header. Both
 * comparators take their byte READER as a parameter, so every plant below runs this
 * exact live code over a doctored in-memory COPY and the repository is never touched.
 */
let MINT = null;
let MINT_PROBLEM = null;
try {
  MINT = JSON.parse(readFileSync(join(ROOT, MINT_RECORD), 'utf8'));
} catch (error) {
  MINT_PROBLEM = error.message;
}

/** This host's encoder signature, and what it means for the byte comparison. */
const RUNNING = runningSignature(sharp.versions);
const VERDICT = mintComparisonMode(RUNNING, MINT === null ? null : MINT.mintedOn);

/** Which recorded OUTPUTS a tree does not match. */
function staleAgainst(outputs, read) {
  const stale = [];
  for (const [rel, row] of Object.entries(outputs ?? {})) {
    let bytes;
    try {
      bytes = read(rel);
    } catch {
      stale.push(`${rel}: not on disk at all`);
      continue;
    }
    const actual = sha256(bytes);
    if (actual !== row.sha256) stale.push(`${rel}: minted ${row.sha256.slice(0, 12)}, tree ${actual.slice(0, 12)}`);
    else if (bytes.length !== row.bytes) stale.push(`${rel}: minted ${row.bytes} B, tree ${bytes.length} B`);
  }
  return stale;
}

/** Which recorded INPUTS a tree does not match. */
function driftedInputs(inputs, read) {
  const drift = [];
  for (const [rel, minted] of Object.entries(inputs ?? {})) {
    let actual;
    try {
      actual = sha256(read(rel));
    } catch {
      drift.push(`${rel}: not on disk at all`);
      continue;
    }
    if (actual !== minted) drift.push(`${rel}: minted ${minted.slice(0, 12)}, tree ${actual.slice(0, 12)}`);
  }
  return drift;
}

/**
 * The DECODED shape of a derivative, whatever container it ships in: a bare PNG, the
 * ICO's packed layers, or the base64 PNG inside the PDF's seal module.
 *
 * ⚠ IT DECODES, IT DOES NOT READ A HEADER. Measured 2026-09-20: `sharp(buf).metadata()`
 * RESOLVES on a PNG truncated to half its length, so a header read would call a mangled
 * file the right size. `.raw().toBuffer()` decodes the pixels and rejects it.
 *
 * Width and height are the comparison; CHANNELS are reported but not asserted, because a
 * foreign quantiser may legitimately drop an all-opaque alpha plane and that is not the
 * failure this arm is looking for.
 */
async function decodedShapeOf(rel, bytes) {
  const decode = async (buf) => {
    const { info } = await sharp(buf).raw().toBuffer({ resolveWithObject: true });
    return { size: `${info.width}x${info.height}`, channels: info.channels };
  };
  if (rel === PDF_SEAL_MODULE) {
    const body = (bytes.toString('utf8').match(/data:image\/png;base64,([A-Za-z0-9+/=]+)/) || [])[1];
    if (!body) throw new Error(`${rel} carries no PNG data URI`);
    const one = await decode(Buffer.from(body, 'base64'));
    return { size: `module ${one.size}`, channels: one.channels };
  }
  if (rel.endsWith('.ico')) {
    const sizes = [];
    const channels = [];
    for (const layer of icoLayers(bytes)) {
      const one = await decode(layer.png);
      sizes.push(`${layer.size}:${one.size}`);
      channels.push(one.channels);
    }
    return { size: `ico [${sizes.join(', ')}]`, channels: channels.join('/') };
  }
  return decode(bytes);
}

let outA;
let outB;
let strip;
let stripPixels;

beforeAll(async () => {
  outA = mkdtempSync(join(tmpdir(), 'sf-brand-a-'));
  outB = mkdtempSync(join(tmpdir(), 'sf-brand-b-'));
  // side by side: neither run knows of the other, and one takes most of a minute
  await Promise.all([outA, outB].map((dir) => promisify(execFile)(process.execPath, [DERIVE, '--out', dir], { cwd: ROOT })));
  strip = readFileSync(join(ROOT, STRIP));
  const raw = await sharp(strip).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  stripPixels = raw;
}, 180_000);

afterAll(() => {
  for (const dir of [outA, outB]) if (dir) rmSync(dir, { recursive: true, force: true });
});

describe('the master painting is the one these crops were measured on', () => {
  it('arrow-strip.webp is byte-for-byte the strip the rects were read off', () => {
    expect(
      sha256(strip),
      'the painted header was re-cut. Every rect in scripts/derive-brand-marks.mjs was'
      + ' measured on the OLD pixels, so re-measure the seal, the wordmark and the plaque'
      + ' before trusting a single crop — and re-run the script.',
    ).toBe(STRIP_SHA256);
  });

  it('the strip decodes to the canvas the geometry module declares', () => {
    expect({ w: stripPixels.info.width, h: stripPixels.info.height }).toEqual({ w: 2133, h: 182 });
  });
});

describe('the measured rects still describe the painting', () => {
  /**
   * Wax: red-dominant with a collapsed green channel. Brass sits near g = 0.8r. The bound is
   * 0.57 since 2026-12-22 (0.55 before): the repaint's second encode left two flecks inside the
   * seal, row 36 columns 393 and 394, at 0.561 and 0.563. The disc itself has not moved.
   */
  const isWax = (x, y) => {
    const i = (y * stripPixels.info.width + x) * stripPixels.info.channels;
    const [r, g, b] = [stripPixels.data[i], stripPixels.data[i + 1], stripPixels.data[i + 2]];
    if (g > 0.57 * r) return false;
    if (b > 0.62 * r) return false;
    return g < 95;
  };
  /** Light on red wax is PINK, its blue keeping up with its green; on brass the blue falls away. */
  const isGlint = (x, y) => {
    const i = (y * stripPixels.info.width + x) * stripPixels.info.channels;
    const [r, g, b] = [stripPixels.data[i], stripPixels.data[i + 1], stripPixels.data[i + 2]];
    return r > 1.4 * g && Math.abs(g - b) <= 0.1 * r;
  };

  it('CONTROL: the wax detector fires on the seal and clears the plate it sits in', () => {
    // Without this the outward scan below could agree with the circle by seeing
    // nothing. The clearing control is the plate's FLAT FIELD, not the space beside
    // the seal: the wordmark's serifs are dark warm ink and read red-dominant too,
    // which is exactly why the scan walks outward from the centre and stops at the
    // first non-wax pixel instead of taking a window's extremes.
    expect(isWax(Math.round(SEAL.cx), Math.round(SEAL.cy)), 'the seal centre is not wax').toBe(true);
    expect(isWax(300, 10), 'the plate\'s bright brass field reads as wax').toBe(false);
    expect(isWax(Math.round(SEAL.cx), 4), 'the brass above the seal reads as wax').toBe(false);
    expect(isGlint(387, 36), 'the light on the seal\'s sign is not a glint').toBe(true);
    expect([[300, 10], [387, 4], [410, 29], [411, 29]].filter(([x, y]) => isGlint(x, y)), 'brass reads as a glint').toEqual([]);
  });

  it('the wax disc still sits at the measured centre and radius', () => {
    // Walk OUTWARD from the centre rather than taking the extremes of a window:
    // the plate's lower half is painted in deep shadow that also reads red-dominant,
    // so a min/max scan silently annexes it and the chord comes back too long.
    // Rows are limited to the disc's middle third, where the chord is long enough
    // that a one-pixel rim error cannot dominate it and the top highlight (which is
    // too bright to read as wax) is out of frame. Since 2026-12-25 the seal is the hot
    // wax one, whose folds and sign carry small lights, so a glint counts as wax here.
    const cx = Math.round(SEAL.cx);
    const isSeal = (x, y) => isWax(x, y) || isGlint(x, y);
    const off = [];
    for (let y = Math.round(SEAL.cy - SEAL.r / 3); y <= Math.round(SEAL.cy + SEAL.r / 3); y += 1) {
      let x0 = cx;
      let x1 = cx;
      while (x0 > cx - 40 && isSeal(x0 - 1, y)) x0 -= 1;
      while (x1 < cx + 40 && isSeal(x1 + 1, y)) x1 += 1;
      const half = Math.sqrt(Math.max(0, SEAL.r * SEAL.r - (y - SEAL.cy) ** 2));
      if (Math.abs((x0 + x1) / 2 - SEAL.cx) > 1.5) off.push(`row ${y}: centre ${(x0 + x1) / 2}`);
      if (Math.abs((x1 - x0 + 1) / 2 - half) > 2.5) off.push(`row ${y}: half-chord ${(x1 - x0 + 1) / 2} vs ${half.toFixed(2)}`);
    }
    expect(
      off,
      'the wax seal moved or changed size under the crop. SEAL in'
      + ` scripts/derive-brand-marks.mjs is stale:\n  ${off.join('\n  ')}`,
    ).toEqual([]);
  });

  it('the plaque cut sits strictly between the two cord bindings', () => {
    // A cord binding is crimson down ESSENTIALLY THE WHOLE shaft; the plate's own
    // engraved frame and its shadowed lower half are red-dominant too but never
    // near-total, so the discriminator is the run length, not the hue. Measured:
    // the bindings hold 50-58 of the 58 rows, the plate's margins 24-45.
    const SHAFT_ROWS = 58;
    const crimsonRows = (x) => {
      let n = 0;
      for (let y = 4; y < 62; y += 1) if (isWax(x, y)) n += 1;
      return n;
    };
    const bindings = [];
    for (let x = 60; x <= 600; x += 1) {
      if (crimsonRows(x) < 50) continue;
      const last = bindings[bindings.length - 1];
      if (last && last.x1 === x - 1) last.x1 = x;
      else bindings.push({ x0: x, x1: x });
    }
    const wide = bindings.filter((b) => b.x1 - b.x0 >= 8);
    expect(wide.length, 'no cord binding was found at all — the detector is looking at nothing').toBeGreaterThanOrEqual(2);
    expect(crimsonRows(wide[0].x0 + 2), 'the binding detector found a run that is not crimson').toBeGreaterThan(SHAFT_ROWS * 0.8);

    const left = wide[0];
    const right = wide.find((b) => b.x0 > PLAQUE_PLATE.x1);
    expect(right, 'the binding to the right of the plate is gone').toBeTruthy();
    const cut = { x0: PLAQUE_CROP.left, x1: PLAQUE_CROP.left + PLAQUE_CROP.width };
    expect(
      { leftClear: cut.x0 > left.x1, rightClear: cut.x1 <= right.x0 },
      `the plaque cut [${cut.x0}, ${cut.x1}) runs into a cord binding`
      + ` (left ends ${left.x1}, right starts ${right.x0}) — the crop or the painting moved`,
    ).toEqual({ leftClear: true, rightClear: true });
    // ...and it really is a TIGHT cut: all the wood there is, not an arbitrary window.
    expect(cut.x0 - left.x1, 'the cut left more wood than the painting has').toBeLessThanOrEqual(2);
    expect(right.x0 - cut.x1, 'the cut left more wood than the painting has').toBeLessThanOrEqual(2);
  });

  it('the wordmark ink still lies inside the plate the plaque cut takes', () => {
    // The reported rect is not used as a crop, so this asks only that it stays
    // truthful: the lettering must sit inside the plate, inside the cut.
    expect(WORDMARK.x0).toBeGreaterThan(PLAQUE_PLATE.x0);
    expect(WORDMARK.x1).toBeLessThan(PLAQUE_PLATE.x1);
    expect(WORDMARK.capTop).toBeGreaterThanOrEqual(PLAQUE_PLATE.rowTop);
    expect(WORDMARK.bottom).toBeLessThan(PLAQUE_CROP.height);
    // ...and the seal really is struck INTO the wordmark, not beside the plate.
    expect(SEAL.cx).toBeGreaterThan(WORDMARK.x0);
    expect(SEAL.cx).toBeLessThan(WORDMARK.x1);
  });
});

describe('the derivation is deterministic and the committed bytes are its output', () => {
  it('the two out-of-tree runs agree byte-for-byte (no ambient input)', () => {
    const drift = DERIVED.filter((rel) => sha256(readFileSync(join(outA, rel))) !== sha256(readFileSync(join(outB, rel))));
    expect(
      drift,
      'two runs of scripts/derive-brand-marks.mjs produced different bytes. Something'
      + ' ambient reached the render — a clock, a locale, a host font lookup — and the'
      + ` committed art can no longer be reproduced:\n  ${drift.join('\n  ')}`,
    ).toEqual([]);
  });

  it('the mint record is readable and certifies exactly the twenty-three files the script writes', () => {
    // NON-VACUITY FIRST. Every arm below is a statement about this record's contents, so
    // a record that is missing, truncated or certifying nothing must red HERE, loudly,
    // rather than letting the three arms pass over an empty object.
    expect(MINT_PROBLEM, `${MINT_RECORD} could not be read — re-mint with`
      + ` \`node scripts/derive-brand-marks.mjs --record\`: ${MINT_PROBLEM}`).toBe(null);
    expect(Object.keys(MINT.outputs), 'the record certifies a different file set than the script writes')
      .toEqual([...DERIVED]);
    expect(Object.keys(MINT.inputs), 'the record pins a different input set than the script declares')
      .toEqual([...DERIVATION_INPUTS]);
    expect(VERDICT.problem, 'the record carries no usable platform signature').toBe(null);
    expect(VERDICT.mode, 'the platform decision could not be made at all').not.toBe(MINT_MODES.INVALID);
  });

  it('ARM A — every shipped derivative is byte-for-byte the file the record certifies', () => {
    // Runs on EVERY platform. A hand-edited icon, a half-committed re-cut or a file that
    // never landed reds here wherever the suite is run, which the old byte comparison
    // could only do for whoever happened to be on the minting stack.
    const stale = staleAgainst(MINT.outputs, (rel) => readFileSync(join(ROOT, rel)));
    expect(
      stale,
      'a shipped brand derivative is not the file the mint record certifies. Either it was'
      + ' hand-edited (restore it), or the art was legitimately re-cut and never re-minted:'
      + ' re-run `node scripts/derive-brand-marks.mjs`, commit the art, then'
      + ` \`--record\`:\n  ${stale.join('\n  ')}`,
    ).toEqual([]);
  });

  it('ARM B — every input the derivation reads is the input the record was minted over', () => {
    // Runs on EVERY platform, and this is the arm that is strictly STRONGER than what it
    // replaced: an edit to the script, to its import closure, to the provenance register
    // or to the painting now reds everywhere the moment it lands without a re-mint.
    // Before, that drift was visible only to whoever ran the build tests on the minting
    // platform, because it was caught as a byte difference in the output rather than as a
    // change to the input.
    const drift = driftedInputs(MINT.inputs, (rel) => readFileSync(join(ROOT, rel)));
    expect(
      drift,
      'the derivation\'s inputs moved without a re-mint, so the record no longer certifies'
      + ' anything about what the script would produce today. Re-run the derivation, commit'
      + ` the art, then \`node scripts/derive-brand-marks.mjs --record\`:\n  ${drift.join('\n  ')}`,
    ).toEqual([]);
  });

  it('ARM B — the record was minted over the same painting this file pins by hand', () => {
    // Two pins for one fact is a drift waiting to happen; this is the arm that binds them.
    expect(MINT.inputs[STRIP], 'the mint record and STRIP_SHA256 name different paintings')
      .toBe(STRIP_SHA256);
  });

  it('ARM C — on the minting stack the fresh run is byte-identical; elsewhere it matches dimensions', async () => {
    // ⛔ WHY THIS ARM IS CONDITIONAL AND THE TWO ABOVE ARE NOT. sharp ships a different
    // prebuilt libvips per platform, so the palette-PNG and deflate encoders do not emit
    // identical bytes on darwin/arm64 and linux/x64 for identical input pixels. Comparing
    // encoder BYTES against a fresh run is therefore only a true statement on the stack
    // the committed art was minted on. Nothing is lost off it: arms A and B still bind
    // every shipped byte and every input, on every platform.
    const missing = DERIVED.filter((rel) => !existsSync(join(outA, rel)));
    expect(missing, `the fresh run did not produce every declared path:\n  ${missing.join('\n  ')}`)
      .toEqual([]);

    if (VERDICT.mode === MINT_MODES.BYTES) {
      const stale = staleAgainst(MINT.outputs, (rel) => readFileSync(join(outA, rel)));
      expect(
        stale,
        'on the MINTING stack a fresh derivation must reproduce the certified bytes exactly.'
        + ' Something ambient reached the render, or the encoder moved under the same version'
        + ` numbers:\n  ${stale.join('\n  ')}`,
      ).toEqual([]);
      return;
    }

    const rows = [];
    let identical = 0;
    for (const rel of DERIVED) {
      const fresh = readFileSync(join(outA, rel));
      const committed = readFileSync(join(ROOT, rel));
      if (sha256(fresh) === sha256(committed)) identical += 1;
      rows.push({
        rel,
        fresh: await decodedShapeOf(rel, fresh),
        committed: await decodedShapeOf(rel, committed),
      });
    }
    const off = rows
      .filter((row) => row.fresh.size !== row.committed.size)
      .map((row) => `${row.rel}: fresh ${row.fresh.size}, shipped ${row.committed.size}`);
    const channelDrift = rows
      .filter((row) => String(row.fresh.channels) !== String(row.committed.channels))
      .map((row) => `${row.rel} ${row.committed.channels}->${row.fresh.channels}`);
    // A report-only line written with process.stdout.write: vitest's DEFAULT reporter drops
    // a PASSING test's console.log, and CI's log is the only place this is ever read.
    process.stdout.write(
      `\n[brandDerivatives] ARM C compared DIMENSIONS, not bytes: ${foreignStackLine(RUNNING, MINT.mintedOn, VERDICT.differing)}.`
      + ` ${identical}/${DERIVED.length} derivatives were byte-identical anyway; all ${DERIVED.length}`
      + ' were decoded and compared by pixel size.'
      + (channelDrift.length > 0 ? ` Channel counts moved (reported, not asserted): ${channelDrift.join(', ')}.` : '')
      + ' Arms A and B bound every shipped byte and every input on this platform.\n',
    );
    expect(
      off,
      'a fresh derivation on a FOREIGN encoder stack produced a different pixel size. That is'
      + ' not an encoder difference — the geometry is pure arithmetic and must be identical'
      + ` everywhere:\n  ${off.join('\n  ')}`,
    ).toEqual([]);
  });

  it('the run really produced files (the comparison is not comparing nothing)', () => {
    expect(DERIVED.length).toBe(23);
    for (const rel of DERIVED) {
      expect(readFileSync(join(outA, rel)).length, `${rel} is empty`).toBeGreaterThan(1000);
    }
  });
});

describe('the platform decision is pure, and every arm is proven able to see', () => {
  // ⭐ ALL PLANTS ARE IN-MEMORY, over COPIES. The repository is never mutated: each plant
  // hands the LIVE comparator a reader that doctors one buffer on its way out, exactly as
  // tests/lint/goldenFreeze.walker.test.js does. A plant that re-implemented the detector
  // would prove nothing about the detector.
  const HERE = Object.freeze({ platform: 'darwin', arch: 'arm64', sharp: '0.35.3', vips: '8.18.3' });
  const PROBE = 'public/favicon-192.png';

  it('an identical signature chooses the byte comparison', () => {
    expect(mintComparisonMode(HERE, { ...HERE }))
      .toEqual({ mode: MINT_MODES.BYTES, differing: [], problem: null });
  });

  it('ANY one differing field chooses the dimension comparison and names that field', () => {
    const verdicts = SIGNATURE_FIELDS.map((field) => {
      const foreign = { ...HERE, [field]: `${HERE[field]}-elsewhere` };
      const seen = mintComparisonMode(HERE, foreign);
      return `${field}: ${seen.mode} [${seen.differing.join(',')}]`;
    });
    expect(verdicts).toEqual(SIGNATURE_FIELDS.map((f) => `${f}: ${MINT_MODES.DIMENSIONS} [${f}]`));
  });

  it("CI's own stack against this record chooses dimensions, not a silent pass", () => {
    // The literal case this cure exists for: ubuntu x64 reading a record minted on a Mac.
    const ci = { platform: 'linux', arch: 'x64', sharp: '0.35.3', vips: '8.18.3' };
    const seen = mintComparisonMode(ci, HERE);
    expect(seen.mode).toBe(MINT_MODES.DIMENSIONS);
    expect(seen.differing).toEqual(['platform', 'arch']);
    expect(seen.problem).toBe(null);
  });

  it('a MISSING record is a hard failure, never a quietly weaker arm', () => {
    const modes = [undefined, null, 'a string', [], 42].map((bad) => mintComparisonMode(HERE, bad).mode);
    expect(modes).toEqual(Array(5).fill(MINT_MODES.INVALID));
  });

  it('a MALFORMED signature is a hard failure, and the problem names every bad field', () => {
    const seen = mintComparisonMode(HERE, { platform: 'linux', arch: '   ', sharp: null });
    expect(seen.mode).toBe(MINT_MODES.INVALID);
    const named = ['arch', 'sharp', 'vips'].filter((field) => seen.problem.includes(field));
    expect(named).toEqual(['arch', 'sharp', 'vips']);
  });

  it('a malformed RUNNING signature fails closed too — the check is not one-sided', () => {
    expect(mintComparisonMode({}, HERE).mode).toBe(MINT_MODES.INVALID);
  });

  it('this host reports a well-formed signature, so the live decision is a real one', () => {
    expect(mintComparisonMode(RUNNING, { ...RUNNING }).mode).toBe(MINT_MODES.BYTES);
  });

  it('PLANT: one flipped byte in a shipped derivative reds ARM A, by name', () => {
    const doctored = (rel) => {
      const bytes = Buffer.from(readFileSync(join(ROOT, rel)));
      if (rel === PROBE) bytes[bytes.length - 1] ^= 0x01;
      return bytes;
    };
    const stale = staleAgainst(MINT.outputs, doctored);
    expect(stale.length, 'the comparator did not see a flipped byte at all').toBe(1);
    expect(stale[0].startsWith(`${PROBE}:`), `the comparator named the wrong file: ${stale[0]}`).toBe(true);
    // ...and the tree really is untouched, so the plant proved the arm and not a dirty worktree.
    expect(staleAgainst(MINT.outputs, (rel) => readFileSync(join(ROOT, rel)))).toEqual([]);
  });

  it('PLANT: a derivative that is not on disk reds ARM A rather than being skipped', () => {
    for (const gone of ['public/og-craft.png', 'public/og-craft-night.png', 'public/cards/sheet-night.jpg']) {
      const stale = staleAgainst(MINT.outputs, (rel) => {
        if (rel === gone) throw new Error('ENOENT (planted)');
        return readFileSync(join(ROOT, rel));
      });
      expect(stale).toEqual([`${gone}: not on disk at all`]);
    }
  });

  it('PLANT: a doctored record row reds ARM A even when the file is untouched', () => {
    // The record is not trusted just because it is generated: a hand-edit to it convicts.
    const doctored = { ...MINT.outputs, [PROBE]: { ...MINT.outputs[PROBE], bytes: 1 } };
    expect(staleAgainst(doctored, (rel) => readFileSync(join(ROOT, rel))))
      .toEqual([`${PROBE}: minted 1 B, tree ${MINT.outputs[PROBE].bytes} B`]);
  });

  it('PLANT: an edited script closure reds ARM B — the drift the byte arm could never see off-platform', () => {
    const drift = driftedInputs(MINT.inputs, (rel) => (
      rel === 'scripts/derive-brand-marks.mjs'
        ? Buffer.concat([readFileSync(join(ROOT, rel)), Buffer.from('\n// a later edit\n')])
        : readFileSync(join(ROOT, rel))
    ));
    expect(drift.length, 'an edited script was treated as the minted script').toBe(1);
    expect(drift[0].startsWith('scripts/derive-brand-marks.mjs:')).toBe(true);
  });

  it('PLANT: a re-cut painting reds ARM B on every platform', () => {
    const drift = driftedInputs(MINT.inputs, (rel) => (
      rel === STRIP ? Buffer.from('not the painting') : readFileSync(join(ROOT, rel))
    ));
    expect(drift.length).toBe(1);
    expect(drift[0].startsWith(`${STRIP}:`)).toBe(true);
  });

  it('PLANT: the dimension comparison is not a byte comparison wearing a hat', async () => {
    // ⭐ THE CONTROL THAT MAKES ARM C WORTH ITS LINES. Re-encode the same pixels with
    // different encoder settings — precisely the shape of the cross-platform difference —
    // and the bytes must move while the decoded size does not. Without this, ARM C's
    // dimension branch could be an arm that only ever sees identical files.
    const committed = readFileSync(join(ROOT, PROBE));
    const reEncoded = await sharp(committed).png({ compressionLevel: 1 }).toBuffer();
    expect(sha256(reEncoded), 'the re-encode produced identical bytes, so this plant proves nothing')
      .not.toBe(sha256(committed));
    expect((await decodedShapeOf(PROBE, reEncoded)).size)
      .toBe((await decodedShapeOf(PROBE, committed)).size);
  });

  it('PLANT: a resized derivative REDS the dimension comparison', async () => {
    const committed = readFileSync(join(ROOT, PROBE));
    const resized = await sharp(committed).resize(191, 191).png().toBuffer();
    expect((await decodedShapeOf(PROBE, resized)).size)
      .not.toBe((await decodedShapeOf(PROBE, committed)).size);
  });

  it('PLANT: a truncated derivative REDS — the shape reader decodes, it does not read a header', async () => {
    // Measured 2026-09-20: sharp's metadata() RESOLVES on a PNG cut in half, so a header
    // read would call a mangled file the right size. This is why ARM C decodes.
    const committed = readFileSync(join(ROOT, PROBE));
    await expect(decodedShapeOf(PROBE, committed.subarray(0, Math.floor(committed.length / 2))))
      .rejects.toThrow();
  });

  it('the shape reader decodes all three containers the derivation ships', async () => {
    const shapes = [];
    for (const rel of ['public/favicon-512.png', 'public/favicon.ico', PDF_SEAL_MODULE]) {
      shapes.push(`${rel} -> ${(await decodedShapeOf(rel, readFileSync(join(ROOT, rel)))).size}`);
    }
    expect(shapes).toEqual([
      'public/favicon-512.png -> 512x512',
      'public/favicon.ico -> ico [16:16x16, 32:32x32]',
      `${PDF_SEAL_MODULE} -> module 192x192`,
    ]);
  });
});

describe('every icon the page declares is the file it says it is', () => {
  const links = iconLinks(INDEX_HTML);

  it('index.html declares an icon set, and each href is on disk', () => {
    expect(links.length, 'index.html declares no icons at all').toBeGreaterThanOrEqual(4);
    const missing = links.filter((l) => !existsSync(publicFile(l.href))).map((l) => l.href);
    expect(missing, `index.html points at icons that are not in public/:\n  ${missing.join('\n  ')}`).toEqual([]);
  });

  it('every declared PNG size is the size the PNG actually is', () => {
    const wrong = [];
    for (const link of links) {
      const buf = readFileSync(publicFile(link.href));
      if (!isPng(buf)) continue;
      const { w, h } = pngDims(buf);
      if (link.sizes && link.sizes !== `${w}x${h}`) wrong.push(`${link.href} declares ${link.sizes}, is ${w}x${h}`);
      if (link.rel === 'apple-touch-icon' && (w !== 180 || h !== 180)) wrong.push(`${link.href} is ${w}x${h}, not the 180 iOS asks for`);
    }
    expect(wrong, `a declared icon size is a fiction:\n  ${wrong.join('\n  ')}`).toEqual([]);
  });

  it('favicon.ico carries the 16 and 32 layers, each a real PNG of that size', () => {
    const layers = icoLayers(readFileSync(publicFile('/favicon.ico')));
    expect(layers.map((l) => l.size)).toEqual([16, 32]);
    for (const layer of layers) {
      expect(isPng(layer.png), `the ${layer.size} layer is not a PNG`).toBe(true);
      expect(pngDims(layer.png)).toEqual({ w: layer.size, h: layer.size });
    }
  });

  it('the retired icons and cards are gone, links and files together', () => {
    // A dead <link> is a 404 on every page load, and a dead file is dead weight a
    // reader will later mistake for the live mark.
    const dead = ['public/favicon.svg', 'public/favicon-dark.png', 'public/og-default.svg', 'public/og-default.png']
      .filter((rel) => existsSync(join(ROOT, rel)));
    expect(dead, `retired brand assets are still on disk:\n  ${dead.join('\n  ')}`).toEqual([]);
    const pointing = links.filter((l) => /favicon\.svg|favicon-dark\.png/.test(l.href)).map((l) => l.href);
    expect(pointing, 'index.html still links a retired icon').toEqual([]);
  });
});

describe('the card of a link is a page of the site made small, at the size the meta declares', () => {
  const ogImage = metaContent(INDEX_HTML, 'property', 'og:image');

  it('og:image and twitter:image name the same shipped card', () => {
    expect(ogImage, 'index.html declares no og:image').toBeTruthy();
    expect(metaContent(INDEX_HTML, 'name', 'twitter:image')).toBe(ogImage);
    const path = new URL(ogImage).pathname;
    expect(existsSync(publicFile(path)), `${path} is not in public/`).toBe(true);
  });

  it('the card is the declared 1200x630 raster, and light enough for a chat', () => {
    const declared = { w: Number(metaContent(INDEX_HTML, 'property', 'og:image:width')), h: Number(metaContent(INDEX_HTML, 'property', 'og:image:height')) };
    expect(declared).toEqual({ w: CARD.w, h: CARD.h });
    for (const card of ['og-craft.png', 'og-craft-night.png']) {
      const buf = readFileSync(join(ROOT, 'public', card));
      expect(isPng(buf), `${card} is not a PNG`).toBe(true);
      expect(pngDims(buf), `${card} is not the declared card size`).toEqual({ w: CARD.w, h: CARD.h });
      expect(buf.length, `${card}: over 600 KB some chats show a link without its picture`).toBeLessThan(600_000);
    }
  });

  it('the sheet is whole behind the plaque and every word, gone at the rim, and nowhere ends in a line', () => {
    const strength = cardSheet();
    const at = (x, y) => strength[y * CARD.w + x];
    const foot = CARD_HEADLINE.top + CARD_HEADLINE.lines.length * CARD_HEADLINE.step;
    expect(CARD_PLAQUE.top + 110, 'the plaque and the line under it lie on each other').toBeLessThanOrEqual(CARD_HEADLINE.top);
    let words = 1;
    for (let y = CARD_PLAQUE.top + 10; y < foot; y += 1) for (let x = 275; x < 925; x += 1) words = Math.min(words, at(x, y));
    expect(words, 'a word or the plaque stands on the fading part').toBeGreaterThan(0.99);
    let rim = 0;
    for (let x = 0; x < CARD.w; x += 1) rim = Math.max(rim, at(x, 0), at(x, CARD.h - 1));
    for (let y = 0; y < CARD.h; y += 1) rim = Math.max(rim, at(0, y), at(CARD.w - 1, y));
    expect(rim, 'the sheet reaches the rim of the card').toBe(0);
    let step = 0;
    for (let y = 1; y < CARD.h; y += 1) for (let x = 1; x < CARD.w; x += 1) step = Math.max(step, Math.abs(at(x, y) - at(x - 1, y)), Math.abs(at(x, y) - at(x, y - 1)));
    expect(step, 'the edge does not fade, it ends').toBeLessThan(0.12);
  });

  it('the ribbon is whole along the foot, never reaches the line on the sheet, and its head is torn softly', () => {
    const strength = cardRibbon();
    const at = (x, y) => strength[y * CARD.w + x];
    const foot = CARD_HEADLINE.top + CARD_HEADLINE.lines.length * CARD_HEADLINE.step;
    const heads = [];
    let step = 0;
    for (let x = 0; x < CARD.w; x += 1) {
      for (let y = 0; y < foot + 40; y += 1) if (at(x, y)) throw new Error(`the ribbon reaches the line on the sheet at ${x}, ${y}`);
      for (let y = CARD_RIBBON.top + 30; y < CARD.h; y += 1) if (at(x, y) !== 1) throw new Error(`the ribbon has a hole at ${x}, ${y}`);
      let y = foot;
      while (at(x, y) < 0.5) y += 1;
      heads.push(y);
      for (let v = foot; v < CARD.h; v += 1) step = Math.max(step, at(x, v) - at(x, v - 1));
    }
    expect(Math.max(...heads) - Math.min(...heads), 'the ribbon ends in a straight line').toBeGreaterThan(8);
    expect(step, 'the torn head does not fade, it ends').toBeLessThan(0.35);
  });

  it('the bare arrow is the header\'s own: no painted word, no plate, and four twines that part it into three equal lengths', async () => {
    const pixels = async (rel) => {
      const { data, info } = await sharp(readFileSync(join(ROOT, rel))).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      return { data, width: info.width, height: info.height };
    };
    const strip = await pixels(STRIP);
    const arrow = bareArrow(strip, await pixels(FILLER), CARD_ARROW.long);
    expect([arrow.width, arrow.height]).toEqual([CARD_ARROW.long, strip.height]);
    const at = (p, x, y) => [...p.data.subarray((y * p.width + x) * 4, (y * p.width + x) * 4 + 4)];
    // a column of the shaft is twine where its reds are nearly alone; the runs of such columns are the twines
    const crimson = ([r, g, b]) => r > 40 && r > 2.6 * g && r > 1.7 * b;
    const twine = (p, x) => { let n = 0; for (let y = 4; y < 60; y += 1) if (crimson(at(p, x, y))) n += 1; return n > 18; };
    const runs = [];
    for (let x = 0; x < arrow.width; x += 1) if (twine(arrow, x)) { if (runs.length && x - runs[runs.length - 1][1] <= 6) runs[runs.length - 1][1] = x; else runs.push([x, x]); }
    const middles = runs.filter(([a, b]) => b - a > 12).map(([a, b]) => (a + b) / 2);
    const { back, head } = TWINES;
    const [one, two, three] = arrow.fields;
    const want = [(back.x0 + back.x1) / 2, (one[1] + two[0]) / 2, (two[1] + three[0]) / 2, (head.x0 + head.x1) / 2 + arrow.width - strip.width];
    expect(middles, 'behind the feather, two on the open shaft, at the head').toHaveLength(4);
    middles.forEach((m, i) => expect(Math.abs(m - want[i]), `twine ${i + 1} stands at ${m}, not ${want[i]}`).toBeLessThan(8));
    const lengths = arrow.fields.map(([a, b]) => b - a);
    expect(Math.max(...lengths) - Math.min(...lengths), `three equal lengths: ${lengths}`).toBeLessThanOrEqual(1);
    // between the twines the shaft is wood: no ink, no brass
    let ink = 0;
    for (const [from, to] of arrow.fields) {
      for (let x = from + 10; x < to - 8; x += 1) for (let y = 10; y < 52; y += 1) { const [r, g, b] = at(arrow, x, y); if (r < 70 || (r - g < 24 && g - b > 24)) ink += 1; }
    }
    expect(ink, 'a letter or a plate is left on the wood').toBeLessThan(40);
    // the feather and the head are the strip's, pixel for pixel; the feather stands as far on as sets it free of the twine behind it
    for (const [x, y] of [[60, 150], [160, 140], [300, 110]]) expect(at(arrow, x + FEATHER.shift, y)).toEqual(at(strip, x, y));
    for (const [x, y] of [[2000, 40], [2080, 30], [1960, 95]]) expect(at(arrow, x + arrow.width - strip.width, y)).toEqual(at(strip, x, y));
    // the feather lies between two twines and under neither (the owner, 2026-12-26: the second twine "has to come after it"; then "the back
    // part of the feather is overlapping with the first twine"): under the wood it begins just after the first and ends just before the second
    const seen = (x, y) => at(arrow, x, y)[3] > 24;
    for (const y of [66, 68, 70, 72]) {
      const row = [];
      for (let x = back.x1 + 3; x < one[1]; x += 1) if (seen(x, y)) row.push(x);
      expect(row[0] - back.x1, `row ${y}: from the first twine to the feather`).toBeLessThan(12);
      expect(one[1] - row[row.length - 1], `row ${y}: from the feather to the second twine`).toBeGreaterThan(3);
      expect(one[1] - row[row.length - 1], `row ${y}: from the feather to the second twine`).toBeLessThan(16);
    }
    // and where its vane sweeps back below the first twine there is air between the two
    for (let x = back.x0 + 3; x < back.x1; x += 3) {
      let foot = 60;
      while (seen(x, foot + 1)) foot += 1;
      expect(foot, `column ${x}: the twine runs on into the feather`).toBeLessThan(72);
      for (let y = foot + 1; y < foot + 12; y += 1) expect(seen(x, y), `column ${x}, row ${y}: the feather touches the first twine`).toBe(false);
    }
  });

  it('the shipped card shows the arrow with its three words, the plaque with its seal, the line on the sheet in ink, the ribbon with its line in gold, and the grain of the skin', async () => {
    const { data, info } = await sharp(readFileSync(join(ROOT, 'public', 'og-craft.png'))).raw().toBuffer({ resolveWithObject: true });
    const at = (x, y) => [0, 1, 2].map((c) => data[(y * info.width + x) * info.channels + c]);
    const count = (x0, x1, y0, y1, is) => {
      let n = 0;
      for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) if (is(at(x, y))) n += 1;
      return n;
    };
    const mean = (x0, x1, y0, y1) => {
      const sum = [0, 0, 0];
      for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) at(x, y).forEach((v, c) => { sum[c] += v; });
      return sum.map((v) => v / ((x1 - x0) * (y1 - y0)));
    };
    // the bare sheet beside the words keeps the skin's own colour, within what its grain moves
    const skin = [1, 3, 5].map((i) => parseInt(CARD_SKIN.tone.slice(i, i + 2), 16));
    mean(360, 840, 478, 514).forEach((v, c) => expect(Math.abs(v - skin[c]), `the sheet's colour, channel ${c}`).toBeLessThan(10));
    const ink = ([r, g, b]) => r < 60 && g < 55 && b < 45;
    const brass = ([r, g, b]) => r > 130 && r - b > 60 && r > g && g > b;
    const wax = ([r, g, b]) => r > 70 && r > 2.2 * g && r > 2.2 * b;
    // each of the three lengths of wood carries its word, clear of the twines beside it
    expect(CARD_ARROW.words).toEqual(['Freedom', 'Consequence', 'Exploration']);
    for (const [i, [a, b]] of [[97, 377], [411, 691], [731, 1011]].entries()) {
      expect(count(a, b, 9, 46, ink), `"${CARD_ARROW.words[i]}" is not on the wood`).toBeGreaterThan(900);
      for (const [from, to] of [[a, a + 20], [b - 20, b]]) expect(count(from, to, 9, 44, ink), `"${CARD_ARROW.words[i]}" stands near a twine`).toBe(0);
    }
    // the plaque, its letters and the seal in it
    const mid = CARD.w / 2;
    expect(count(mid - CARD_PLAQUE.width / 2, mid + CARD_PLAQUE.width / 2, CARD_PLAQUE.top, CARD_PLAQUE.top + 105, brass), 'the plaque is not on the card').toBeGreaterThan(24000);
    expect(count(380, 690, CARD_PLAQUE.top + 18, CARD_PLAQUE.top + 80, ink), 'the plaque has lost its letters').toBeGreaterThan(2500);
    // cut along its brass (the owner, 2026-12-26: "leaking some of the arrow you cut it from", "cutting off parts of the plaque itself"):
    // outside the brass's own line the piece is clear but for the openwork, and the openwork stands whole over head and foot
    const strip = await sharp(join(ROOT, STRIP)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const piece = namePlate({ data: strip.data, width: strip.info.width, height: strip.info.height }, CARD_PLAQUE.width);
    const shown = (x, y) => piece.data[(y * piece.width + x) * 4 + 3], scale = piece.width / 378;
    const over = [], under = [];
    for (let x = 0; x < piece.width; x += 1) {
      let top = 0; while (top < piece.height && shown(x, top) < 128) top += 1;
      let foot = piece.height - 1; while (foot > 0 && shown(x, foot) < 128) foot -= 1;
      over.push(top); under.push(foot);
    }
    const [a0, b0] = [piece.width * 0.3, piece.width * 0.7].map(Math.round), middle = Math.round(piece.width * 0.468);
    expect(Math.min(over[a0], over[b0]) - over[middle], 'the openwork at the head is cut off').toBeGreaterThan(2.2 * scale);
    expect(under[middle] - Math.max(under[a0], under[b0]), 'the openwork at the foot is cut off').toBeGreaterThan(2.2 * scale);
    const woody = ([r, g, b]) => r - g > 0.42 * r && r > 110 && b < g; // lit wood; the brass's own shade is a darker brown
    let wooden = 0;
    for (let x = 0; x < piece.width; x += 1) for (const y of [over[x], over[x] + 1, under[x] - 1, under[x]]) if (y >= 0 && y < piece.height && woody([0, 1, 2].map((c) => piece.data[(y * piece.width + x) * 4 + c]))) wooden += 1;
    expect(wooden, 'wood of the arrow stands along the edge of the plaque').toBe(0);
    // nor the wood's glow on the lit lip of its scrolls: away from the wood a peach-coloured lip looks like a piece of it
    const glow = ([r, g, b]) => r > 140 && r > g && g > b && (60 * (g - b)) / (r - b) > 12 && (60 * (g - b)) / (r - b) < 26;
    let glowing = 0;
    for (let x = 0; x < piece.width; x += 1) for (let d = 0; d < 5; d += 1) for (const y of [over[x] + d, under[x] - d]) if (y >= 0 && y < piece.height && glow([0, 1, 2].map((c) => piece.data[(y * piece.width + x) * 4 + c]))) glowing += 1;
    expect(glowing, "the plaque's rim still glows in the colour of the wood").toBeLessThan(6);
    expect(count(680, 760, CARD_PLAQUE.top, CARD_PLAQUE.top + 105, wax), 'the plaque has lost its seal').toBeGreaterThan(2500);
    expect(count(270, 930, CARD_HEADLINE.top, CARD_HEADLINE.top + CARD_HEADLINE.step * 2, ink), 'the line on the sheet is not in ink').toBeGreaterThan(17000);
    // its small word hangs from the top of the words beside it and is smaller than they are (the owner, 2026-12-26: "its top pixel is in line");
    // measured at the G, where no letter of the line above hangs down
    const second = CARD_HEADLINE.top + CARD_HEADLINE.step;
    const span = (x0, x1) => { const rows = []; for (let y = second; y < second + CARD_HEADLINE.step; y += 1) if (count(x0, x1, y, y + 1, ink) > 0) rows.push(y); return [rows[0], rows[rows.length - 1]]; };
    const [small, bold] = [span(280, 392), span(396, 450)];
    expect(Math.abs(small[0] - bold[0]), `the tops: ${small[0]} and ${bold[0]}`).toBeLessThanOrEqual(1);
    expect(small[1] - small[0], 'the small word is about seven tenths of the others').toBeGreaterThan(30);
    expect(small[1] - small[0], 'the small word is about seven tenths of the others').toBeLessThan(42);
    // the ribbon: dark from rim to rim, and on it the one line in gold, clear of the torn head and of the card's foot
    const gold = ([r, g, b]) => r > 150 && g > 110 && r - b > 70;
    expect(CARD_LINE.text).toBe('Our Towns Hold Together. Yours Can Too.');
    // 2,986 of its pixels are full gold (3,016 before the plaque was cut anew: the card's 256 colours are chosen over the whole picture)
    expect(count(150, 1050, CARD_LINE.top, CARD_LINE.top + 58, gold), 'the line in gold is not on the ribbon').toBeGreaterThan(2950);
    for (const [from, to] of [[0, 140], [1060, CARD.w]]) expect(count(from, to, CARD.h - 50, CARD.h, ink), 'the ribbon is not dark beside its line').toBe((to - from) * 50);
    expect(count(0, CARD.w, CARD.h - 6, CARD.h, gold), 'the line touches the foot of the card').toBe(0);
    // and the painting, under a veil: darker than the sheet at the right where the table's wood is, never black
    const wood = mean(1090, 1190, 262, 280);
    expect(wood[0]).toBeLessThan(skin[0] - 50);
    expect(wood[0]).toBeGreaterThan(90);
    // the skin's grain runs under the painting too (the owner: "the full card has to have the vellum grain, the picture as
    // well"): the card is rougher there than the table under the same veil without it, and rough on the sheet as well
    const bare = await sharp(readFileSync(join(ROOT, CARD_TABLE.file))).extract({ left: CARD_TABLE.left, top: CARD_TABLE.top, width: CARD_TABLE.width, height: CARD_TABLE.height })
      .resize(CARD.w, CARD.h, { kernel: 'lanczos3' }).removeAlpha().raw().toBuffer();
    const rough = (px) => {
      let sum = 0, n = 0;
      for (let y = 290; y < 340; y += 1) for (let x = 10; x < 100; x += 1, n += 1) sum += Math.abs(2 * px(x, y) - px(x - 1, y) - px(x + 1, y));
      return sum / n;
    };
    const veiled = rough((x, y) => bare[(y * CARD.w + x) * 3] * (1 - CARD_VEIL));
    expect(rough((x, y) => at(x, y)[0]) / veiled, 'the painting shows no grain of the skin').toBeGreaterThan(1.3);
    let sheet = 0, seen = 0;
    for (let y = 478; y < 514; y += 1) for (let x = 360; x < 840; x += 1, seen += 1) sheet += Math.abs(2 * at(x, y)[0] - at(x - 1, y)[0] - at(x + 1, y)[0]);
    expect(sheet / seen, 'the sheet shows no grain').toBeGreaterThan(3);
  });

  it('by night it is the same page in the colours of the night: dark wood with its words in gold, a dark sheet with a pale line, blue wax', async () => {
    const { data, info } = await sharp(readFileSync(join(ROOT, CARD_LOOKS.night.file))).raw().toBuffer({ resolveWithObject: true });
    const count = (x0, x1, y0, y1, is) => {
      let n = 0;
      for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) if (is([0, 1, 2].map((c) => data[(y * info.width + x) * info.channels + c]))) n += 1;
      return n;
    };
    const gold = ([r, g, b]) => r > 150 && g > 110 && r - b > 70;
    const dark = ([r, g, b]) => Math.max(r, g, b) < 90;
    const pale = ([r, g, b]) => r > 190 && g > 180 && b > 150;
    const blue = ([r, g, b]) => b > 60 && b > 1.25 * r && b > g;
    for (const [i, [a, b]] of [[97, 377], [411, 691], [731, 1011]].entries()) {
      expect(count(a, b, 9, 46, gold), `"${CARD_ARROW.words[i]}" is not in gold`).toBeGreaterThan(900);
      for (const [from, to] of [[a, a + 20], [b - 20, b]]) expect(count(from, to, 9, 44, dark) / (20 * 35), 'the wood is not dark').toBeGreaterThan(0.95);
    }
    expect(count(360, 840, 478, 514, dark) / (480 * 36), 'the sheet is not dark').toBeGreaterThan(0.95);
    expect(count(270, 930, CARD_HEADLINE.top, CARD_HEADLINE.top + CARD_HEADLINE.step * 2, pale), 'the line on the sheet is not pale').toBeGreaterThan(14000);
    expect(count(680, 760, CARD_PLAQUE.top, CARD_PLAQUE.top + 105, blue), 'the seal in the plaque is not in blue wax').toBeGreaterThan(2500);
    expect(count(150, 1050, CARD_LINE.top, CARD_LINE.top + 58, gold), 'the line in gold is not on the ribbon').toBeGreaterThan(2500);
  });
});

describe('the eager mark and the dossier cover draw the same seal', () => {
  it('HouseDevice renders an img of the shipped seal', () => {
    const drawn = renderToStaticMarkup(createElement(HouseDevice, { size: 20, alt: '' }));
    expect(drawn.match(/<img /g)).toHaveLength(1);
    expect(drawn).toContain(`src="${HOUSE_SEAL_SRC}"`);
    expect([HOUSE_SEAL_SRC, HOUSE_SEAL_NIGHT_SRC]).toEqual(['/brand/seal.png', '/brand/seal-night.png']);
    for (const src of [HOUSE_SEAL_SRC, HOUSE_SEAL_NIGHT_SRC]) expect(existsSync(publicFile(src)), `the eager mark points at ${src}, which is not shipped`).toBe(true);
    // The box is reserved before the bytes land, or the footer jumps on load.
    expect(drawn).toContain('width="20" height="25"');
  });

  it('on the pages the seal has its two drips, by day and by night; the icons and the print have it round', async () => {
    const wax = async (src, y0, y1) => {
      const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      let n = 0;
      for (let y = Math.round(y0 * info.height); y < Math.round(y1 * info.height); y += 1) for (let x = 0; x < info.width; x += 1) n += data[(y * info.width + x) * 4 + 3] > 200 ? 1 : 0;
      return { n, w: info.width, h: info.height };
    };
    const master = await wax(readFileSync(join(ROOT, HOT_WAX)), 0.82, 1);
    expect(master.n, 'the painting has lost its drips').toBeGreaterThan(400);
    for (const src of [HOUSE_SEAL_SRC, HOUSE_SEAL_NIGHT_SRC]) {
      const drips = await wax(readFileSync(publicFile(src)), 0.82, 1);
      expect([drips.w, drips.h], src).toEqual([master.w, master.h]);
      expect(Math.abs(drips.n - master.n), `${src}: the drips of the painting`).toBeLessThan(master.n * 0.03);
    }
    for (const round of [readFileSync(publicFile('/favicon-192.png')), Buffer.from(BRAND_SEAL_PNG.split(',')[1], 'base64')]) {
      const { w, h, n } = await wax(round, 0.995, 1);
      expect(w).toBe(h);
      expect(n, 'wax runs out of the round seal').toBeLessThan(w * 0.2);
    }
  });

  it('the seal in blue wax is the red one pixel for pixel, in place and in light', async () => {
    for (const [day, night] of [['seal.png', 'seal-night.png'], ['seal-hot-wax.png', 'seal-night.png']]) {
      const [a, b] = await Promise.all([day, night].map((name) => sharp(readFileSync(publicFile(`/brand/${name}`))).ensureAlpha().raw().toBuffer({ resolveWithObject: true })));
      expect([b.info.width, b.info.height], night).toEqual([a.info.width, a.info.height]);
      let outline = 0, red = 0, blue = 0, whole = 0;
      for (let i = 0; i < a.data.length; i += 4) {
        outline += Math.abs(a.data[i + 3] - b.data[i + 3]) > 12 ? 1 : 0;
        if (a.data[i + 3] < 250 || b.data[i + 3] < 250) continue;
        whole += 1;
        red += a.data[i] > a.data[i + 2] + 8 ? 1 : 0;
        blue += b.data[i + 2] > b.data[i] + 8 ? 1 : 0;
      }
      expect(outline / (a.info.width * a.info.height), `${night}: its outline`).toBeLessThan(0.01);
      expect(red / whole, `${day} is red`).toBeGreaterThan(0.95);
      expect(blue / whole, `${night} is blue`).toBeGreaterThan(0.95);
    }
  });

  it('the PDF seal is a data URI of a real PNG, not a URL the worker cannot fetch', () => {
    const [, format, body] = BRAND_SEAL_PNG.match(/^data:image\/([a-z+]+);base64,(.+)$/) || [];
    expect(format, 'the dossier seal is not a data URI').toBe('png');
    const bytes = Buffer.from(body, 'base64');
    expect(isPng(bytes), 'the dossier seal is not PNG bytes').toBe(true);
    const { w, h } = pngDims(bytes);
    expect(w).toBe(h);
    expect(w, 'the dossier seal is too small to print').toBeGreaterThanOrEqual(128);
  });

  it('the dossier cover mounts that seal at its foot, beside the name and the motto', async () => {
    const { Cover } = await import('../../src/pdf/sections/Cover.jsx');
    const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
    const { buildViewModel } = await import('../../src/pdf/lib/viewModel.js');
    const settlement = generateSettlementPipeline(
      { settType: 'village', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' },
      null,
      { seed: 'brand-derivatives-2026-09-19', customContent: {} },
    );
    const nodes = pdfNodes(Cover({ settlement, vm: buildViewModel({ settlement }) }));
    expect(nodes.length, 'the cover rendered no nodes, so finding no image proves nothing').toBeGreaterThan(20);
    const images = nodes.filter((n) => n.type === 'IMAGE');
    // one, 46 pt high (the new look of 2026-12-26: a painting where the seal beside the title stood, and one larger seal at the foot)
    expect(images.length, 'the cover does not draw the seal in its place').toBe(1);
    expect(images[0].props.src, 'the cover image is not the shipped seal').toBe(BRAND_SEAL_PNG);
    expect(images[0].props.style.height).toBe(46);
    // ... and the painting beside it, where the caller hands one: drawn from the string it was handed, never from an address
    const art = 'data:image/jpeg;base64,/9j/4AAQ'; const painted = pdfNodes(Cover({ settlement, vm: buildViewModel({ settlement }), art })).filter((n) => n.type === 'IMAGE');
    expect(painted.map((image) => image.props.src)).toEqual([art, BRAND_SEAL_PNG]);
  }, 60_000);
});

describe('the register names every file the derivation ships', () => {
  it('the painted crops, the cards and their pieces are registered rows, and the compositions are declared', () => {
    const painted = DERIVED.filter((rel) => /^public\/(?:brand|cards)\/|og-craft/.test(rel));
    expect(painted).toHaveLength(17);
    for (const rel of painted) {
      expect(register.assets[rel], `${rel} is not a register row`).toBeTruthy();
      expect(register.assets[rel].markers).toBe('present');
      // the credit it carries is its own row's, not one that came along with a painting it was made of
      expect(readFileSync(join(ROOT, rel)).includes(`sfp:asset="${rel}"`), `${rel} carries another file's credit`).toBe(true);
    }
    const declared = [...register._derived_marks['from public/brand/seal-hot-wax.png']].sort();
    const composed = DERIVED
      .filter((rel) => rel.startsWith('public/'))
      .filter((rel) => register.assets[rel] === undefined)
      .sort();
    expect(
      declared,
      'the register\'s _derived_marks block and the script disagree about which shipped'
      + ' files descend from the painting. Every composition must be named there, or the'
      + ' origin of a shipped file is recorded nowhere.',
    ).toEqual(composed);
    expect(register._derived_marks.cut_by).toBe(
      'scripts/derive-brand-marks.mjs, from public/brand/arrow/arrow-strip.webp and'
      + ' public/brand/seal-hot-wax.png, deterministic and re-runnable'
      + ' (tests/build/brandDerivatives.test.js re-runs it and diffs).',
    );
  });

  it('the seal crop the script cuts is the disc the register describes', () => {
    // The two must not drift: the register's prose is what a reader (or counsel)
    // is told the file is.
    const mapped = register._derived_marks.what;
    expect(register.assets['public/brand/seal.png'].mapped_by.includes(HOT_WAX), 'the logo names a different master').toBe(true);
    expect(mapped.includes(HOT_WAX), 'the register names a different master').toBe(true);
    expect(mapped.includes(`radius ${WAX.r.toFixed(1)}`), 'the register names a different radius').toBe(true);
    expect(mapped.includes(`columns [${WAX.left}, ${WAX.left + WAX.width})`), 'the register names a different crop').toBe(true);
    expect(mapped.includes(`rows [${WAX.top}, ${WAX.top + WAX.height})`), 'the register names a different crop').toBe(true);
  });

  it('the card is what the register says of it', () => {
    const { mapped_by: mapped, credit } = register.assets['public/og-craft.png'];
    const { left, top, width, height, file } = CARD_TABLE;
    for (const said of [file, `columns [${left}, ${left + width})`, `rows [${top}, ${top + height})`, `${CARD.w}x${CARD.h}`, STRIP, FILLER, 'three words in Lora', `brass at ${CARD_PLAQUE.width} px`]) {
      expect(mapped.includes(said), `the register does not say ${said}`).toBe(true);
    }
    expect(credit, 'the painting\'s credit').toBe(register.assets[file].credit);
    const night = register.assets[CARD_LOOKS.night.file];
    for (const said of [file, `columns [${left}, ${left + width})`, `rows [${top}, ${top + height})`, CARD_LOOKS.night.strip, CARD_LOOKS.night.filler, CARD_LOOKS.night.skin.tone]) {
      expect(night.mapped_by.includes(said), `the register does not say ${said} of the card by night`).toBe(true);
    }
    expect(night.credit, 'the painting\'s credit by night').toBe(credit);
  });
});
