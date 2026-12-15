#!/usr/bin/env node
// scripts/generate-blot-outlines.mjs: THE INK BLOTS' OUTLINES, generated and never typed (LOOK BUTTONS 1, unit U2; the
// owner's words of 2026-12-15, "ink blotches that also act as organic button throughout"; the twenty-first chair's B5).
//
//   node scripts/generate-blot-outlines.mjs           writes src/styles/blot/blot-outlines.css
//   node scripts/generate-blot-outlines.mjs --check   writes nothing; exits 1 when the file is missing, is not what
//                                                      this script writes, or the folder holds a file it did not write
//
// THE RECIPE IS THE PAPER'S OWN: `svg`, `fnv` and `ease` are imported from scripts/generate-wash-outlines.mjs (that
// script is not edited here, and its folder src/styles/wash/ is not written). The image is the recipe's `svg(p)` with
// no box: an image sized 100% whose bands are in the drawn size's own px, so one image serves a button of any size and
// nothing is stretched. Its alpha is 1 over the core and falls to nothing across a noisy band at each side, the head
// and the foot, eased after the clamp; the blot's ink is painted through it as a mask (src/styles/blot.css).
//
// TWO FAMILIES (the chair's B5, the values of the sketch the owner saw):
//   calm   side 24..30, head 15..18, foot 16..19, slope 0.7, amplitude 1, base frequency 0.024, two octaves; it reaches
//          17 px past the button's box at each side and 10 px above and below.
//   tight  side 15..19, head 13..16, foot 14..17, base frequency 0.030, the rest the same; it reaches 8 px at the
//          sides and 9 above and below.
// SIX SEEDS A FAMILY. A seed is FNV-1a of "<family>:<k>:blot"; the bands and the two frequencies are drawn from it by
// xorshift32, as the paper draws its own. THE SEEDS ARE CHOSEN, NOT THE VALUES (G1, THE WORDS LIE IN FULL INK): the
// small button sets its words 9 px inside its box at each side (its line and its padding) and about 8 px below its
// top and above its foot; the mask is full only where both profiles are full, which is the band less the reach inside
// the box. So the six seeds of a family are the first k = 0, 1, 2, ... whose drawn bands keep that full part over the
// words' box: band - reach <= 9 at each side, <= 8 at the head and the foot. Every band stays inside its ruled range.
// A BUTTON'S SHAPE IS STABLE: the sheet picks the image by the button's place among its siblings (nth-of-type), never
// by chance at render and never by the clock.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { svg, fnv, ease } from './generate-wash-outlines.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const OUT_DIR = join(ROOT, 'src/styles/blot');
export const OUT_FILE = join(OUT_DIR, 'blot-outlines.css');
export const SEEDS = 6;
/** The words' box of the small button, inside its border box (1 px line + 8 px padding at the sides; at least 8 px
 *  from its top and its foot at the 32 px floor). */
export const WORDS_INSET = Object.freeze({ x: 9, y: 8 });

const BASE = { slope: 0.7, amp: 1, oct: 2 };
export const FAMILIES = Object.freeze({
  calm: Object.freeze({ ...BASE, side: [24, 30], head: [15, 18], foot: [16, 19], f: 0.024, reach: Object.freeze({ x: 17, y: 10 }) }),
  tight: Object.freeze({ ...BASE, side: [15, 19], head: [13, 16], foot: [14, 17], f: 0.030, reach: Object.freeze({ x: 8, y: 9 }) }),
});

function rng(seed) { let x = seed || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }

/** The parameters of seed k of a family, drawn as the paper draws its own (the recipe's `svg` reads these names). */
export function params(family, k) {
  const c = FAMILIES[family];
  const seed = fnv(`${family}:${k}:blot`);
  const r = rng(seed);
  const pick = ([a, b]) => Math.round(a + (b - a) * r());
  return {
    k, seed: seed % 100000,
    dl: pick(c.side), dr: pick(c.side), dt: pick(c.head), db: pick(c.foot),
    fx: +(c.f * (0.85 + 0.3 * r())).toFixed(5), fy: +(c.f * (0.85 + 0.3 * r())).toFixed(5),
    slope: c.slope, amp: c.amp, oct: c.oct,
  };
}

/** True when the mask is full over the small button's words: the band less the reach is within the words' inset. */
export function coversWords(family, p) {
  const { reach } = FAMILIES[family];
  return p.dl - reach.x <= WORDS_INSET.x && p.dr - reach.x <= WORDS_INSET.x
    && p.dt - reach.y <= WORDS_INSET.y && p.db - reach.y <= WORDS_INSET.y;
}

/** The six seeds of a family: the first whose bands cover the words (bounded search). */
export function seedsOf(family) {
  const out = [];
  for (let k = 0; out.length < SEEDS && k < 1000; k++) { const p = params(family, k); if (coversWords(family, p)) out.push(p); }
  if (out.length < SEEDS) throw new Error(`blot outlines: only ${out.length} seeds of ${family} cover the words`);
  return out;
}

/** The image as a CSS url: the recipe's SVG, its quotes turned single and the few characters a url() cannot hold
 *  escaped (shorter than encodeURIComponent; the bytes are first paint's). */
export const urlOf = (s) => `url("data:image/svg+xml,${s.replace(/"/g, '\'').replace(/[<>#%{}]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase())}")`;

export function sheet() {
  const lines = [];
  const vars = [];
  for (const [family, c] of Object.entries(FAMILIES)) {
    vars.push(`  --blot-${family}-rx: ${c.reach.x}px; --blot-${family}-ry: ${c.reach.y}px;`);
    for (const p of seedsOf(family)) {
      vars.push(`  /* ${family} ${p.k}: seed ${p.seed}, sides ${p.dl}/${p.dr}, head ${p.dt}, foot ${p.db}, freq ${p.fx} ${p.fy} */`);
      vars.push(`  --blot-${family}-${p.k}: ${urlOf(svg(p))};`);
    }
  }
  lines.push('/* GENERATED by scripts/generate-blot-outlines.mjs (LOOK BUTTONS 1, B5). Never typed: run the script; `--check`');
  lines.push('   fails on drift (tests/build/blotOutlines.test.js). The recipe is the paper\'s own (scripts/generate-wash-outlines.mjs).');
  lines.push(`   Two families of ${SEEDS} seeds; a button takes its image by its place among its siblings. */`);
  lines.push(':root {', ...vars, '}');
  const ks = Object.fromEntries(Object.keys(FAMILIES).map((f) => [f, seedsOf(f).map((p) => p.k)]));
  for (let i = 0; i < SEEDS; i++) {
    const sel = i === 0 ? ':is(.sf-blot, .sg-btn)' : `:is(.sf-blot, .sg-btn):nth-of-type(${SEEDS}n+${i + 1})`;
    lines.push(`${sel} { ${Object.keys(FAMILIES).map((f) => `--blot-${f}: var(--blot-${f}-${ks[f][i]});`).join(' ')} }`);
  }
  return lines.join('\n') + '\n';
}

/** Every drift between the folder and what this script writes, as sentences; [] when none. */
export function drift(dir = OUT_DIR) {
  const out = [];
  const file = join(dir, 'blot-outlines.css');
  if (!existsSync(file)) out.push('missing: src/styles/blot/blot-outlines.css');
  else if (readFileSync(file, 'utf8') !== sheet()) out.push('not the generator\'s own: src/styles/blot/blot-outlines.css');
  if (existsSync(dir)) for (const f of readdirSync(dir)) if (f !== 'blot-outlines.css') out.push(`not written by the generator: src/styles/blot/${f}`);
  return out;
}

export { ease };

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (process.argv.includes('--check')) {
    const d = drift();
    if (d.length) { console.error(`[blot outlines] ${d.length} drift(s); run node scripts/generate-blot-outlines.mjs:\n  ${d.join('\n  ')}`); process.exit(1); }
    console.log('[blot outlines] OK: src/styles/blot/blot-outlines.css is the generator\'s own');
  } else {
    mkdirSync(OUT_DIR, { recursive: true });
    writeFileSync(OUT_FILE, sheet());
    for (const f of Object.keys(FAMILIES)) console.log(`${f}: seeds ${seedsOf(f).map((p) => `${p.k}(${p.dl}/${p.dr}/${p.dt}/${p.db})`).join(' ')}`);
    console.log('wrote src/styles/blot/blot-outlines.css');
  }
}
