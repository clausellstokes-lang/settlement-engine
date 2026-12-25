// src/design/paperEdge.js: THE PAPER'S EDGE, ONE RECIPE FOR EVERY PAPER (PAPER 1; the owner's orders of 2026-12-19,
// "For the entire website no straight edges in the paper. Make it a mixture of fade and torn as we have done. Also no
// paper's fade or tear should look the same as another's" and "make sure every paper organically fades into the filter
// it's over, seamlessly, not rushed"; the twenty-third chair's Z-14 point 3).
//
// One module, read by the generator (scripts/generate-wash-outlines.mjs, which writes the sheets the pages import) and by
// any page that must feed a paper's own number into it. Nothing about an edge is typed by hand: a paper gives its KEY
// (what it is: a scene, a page's address, a box's name), the key gives a number, the number gives every figure below.
//
// The outline is a mask image, an SVG the browser rasters once for a box's size: NO LIVE FILTER ON ANY ELEMENT (the
// material law, src/design/organic/material.js). Inside the image:
//   field  = (horizontal profile) x (vertical profile): 0 at the image's edge, rising linearly to 1 at the band's inner
//            end, which lies at or outside the paper's content box (its padding), so words never stand on thinned paper.
//   wander = two noises of different sizes (a long wave and a short one), mixed, so the edge wanders at more than one
//            size and an eye finds no straight run in it.
//   env    = min(1, 6 * field * (1 - field)): the wander is whole across the band's middle and falls to nothing only at
//            the band's two ends, so even the faintest part of the fade wanders, the image's own edge is exactly nothing
//            and the content's box exactly full paper.
//   alpha  = smootherstep( field + amp * env * (2 * wander - 1) ): THE LONG, UNHURRIED FADE, eased at both ends.
//   tear   = along stretches picked by a third, slow noise (the share of torn stretches differs paper to paper), the
//            paper's strength steps down by `step` outside a ragged line that follows the fade's own half-strength
//            contour, softened over a few px: a torn deckle's fibres inside the fade, never a cut.

import { fnv, rng, STRIP_LENGTH } from './paperNumber.js';

export { fnv, paperOffsets } from './paperNumber.js';

/** THE RECIPE'S RANGES: each paper draws its own figures inside them from its number. */
export const PAPER_EDGE = Object.freeze({
  amp: [0.5, 0.62],            // how far the wander moves the fade, in shares of the band
  long: [0.0034, 0.0046],      // the long wave's frequency (about 220 to 300 px a period)
  short: [0.016, 0.022],       // the short wave's (about 45 to 60 px)
  mix: [0.66, 0.78],           // the long wave's share of the wander
  gate: [0.0024, 0.0034],      // the slow noise that picks the torn stretches
  torn: [0.42, 0.58],          // the gate's threshold: the higher, the fewer torn stretches
  fibre: [0.045, 0.06],        // the ragged line's own noise
  step: [0.12, 0.18],          // how much strength the paper loses outside the tear's line
  at: [0.42, 0.55],            // where the tear's line lies, as the fade's strength
});

const smoother = (t) => t * t * t * (t * (6 * t - 15) + 10);
/** The ease after the clamp: smootherstep sampled at 33 points, exactly nothing at 0 and exactly full at 1. */
export const PAPER_EASE = Array.from({ length: 33 }, (_, i) => +smoother(i / 32).toFixed(4)).join(' ');

/** A paper's figures from its key and its bands: `bands` = { l, r, t, b }, the depth of each side's band in the image's
 *  px (a side of 0 has no band: the paper runs on past the image there). */
export function paperParams(key, bands) {
  const seed = fnv(`${key}:paper`);
  const r = rng(seed);
  const pick = ([a, b], d = 5) => +(a + (b - a) * r()).toFixed(d);
  return {
    key, seed: seed % 100000, ...bands,
    amp: pick(PAPER_EDGE.amp, 3), long: pick(PAPER_EDGE.long), short: pick(PAPER_EDGE.short), mix: pick(PAPER_EDGE.mix, 3),
    gate: pick(PAPER_EDGE.gate), torn: pick(PAPER_EDGE.torn, 3), fibre: pick(PAPER_EDGE.fibre), step: pick(PAPER_EDGE.step, 3),
    at: pick(PAPER_EDGE.at, 3),
  };
}

/** The one filter of an outline, over the user space's stretch from `y`, `height` tall: the wander, the ease and the tear. */
function edgeFilter(id, y, height, p) {
  const f4 = (v) => +v.toFixed(4);
  const kt = 5, aj = 0.6;      // the tear's line: its softness (a few px of the fade) and the fibres' reach
  const kg = 7;                // the gate's softness: a torn stretch comes and goes over a long run
  return `<filter id="${id}" filterUnits="userSpaceOnUse" x="0" y="${y}" width="100%" height="${height}" color-interpolation-filters="sRGB">`
    + `<feTurbulence type="fractalNoise" baseFrequency="${p.long}" numOctaves="2" seed="${p.seed}" result="nl"/>`
    + `<feTurbulence type="fractalNoise" baseFrequency="${p.short}" numOctaves="2" seed="${(p.seed + 7) % 100000}" result="ns"/>`
    + `<feComposite in="nl" in2="ns" operator="arithmetic" k1="0" k2="${p.mix}" k3="${f4(1 - p.mix)}" k4="0" result="n"/>`
    // env = min(1, 6 f (1 - f))
    + `<feComposite in="SourceGraphic" in2="SourceGraphic" operator="arithmetic" k1="-6" k2="6" k3="0" k4="0" result="e"/>`
    // q = env * wander - env / 2 + 1/2  (the wander about its middle, held to the band)
    + `<feComposite in="e" in2="n" operator="arithmetic" k1="1" k2="-0.5" k3="0" k4="0.5" result="q"/>`
    // a0 = field + 2 amp (q - 1/2)
    + `<feComposite in="SourceGraphic" in2="q" operator="arithmetic" k1="0" k2="1" k3="${f4(2 * p.amp)}" k4="${f4(-p.amp)}" result="a0"/>`
    + `<feComponentTransfer in="a0" result="m"><feFuncA type="table" tableValues="${PAPER_EASE}"/></feComponentTransfer>`
    // THE TEAR: u = 1 inside the ragged line (toward the content), 0 outside it, softened by the same ease
    + `<feTurbulence type="fractalNoise" baseFrequency="${p.fibre}" numOctaves="3" seed="${(p.seed + 13) % 100000}" result="j"/>`
    + `<feComposite in="m" in2="j" operator="arithmetic" k1="0" k2="${kt}" k3="${f4(kt * aj)}" k4="${f4(0.5 - kt * (p.at + aj / 2))}" result="u0"/>`
    + `<feComponentTransfer in="u0" result="u"><feFuncA type="table" tableValues="${PAPER_EASE}"/></feComponentTransfer>`
    + `<feTurbulence type="fractalNoise" baseFrequency="${p.gate}" numOctaves="1" seed="${(p.seed + 29) % 100000}" result="g0"/>`
    + `<feComponentTransfer in="g0" result="g"><feFuncA type="linear" slope="${kg}" intercept="${f4(0.5 - kg * p.torn)}"/></feComponentTransfer>`
    // w = gate * (1 - u); the paper outside the line keeps 1 - step of its strength where the gate is open
    + `<feComposite in="g" in2="u" operator="arithmetic" k1="-1" k2="1" k3="0" k4="0" result="w"/>`
    + `<feComposite in="m" in2="w" operator="arithmetic" k1="${-p.step}" k2="1" k3="0" k4="0" result="o"/>`
    + `<feFlood flood-color="white"/><feComposite in2="o" operator="in"/></filter>`;
}

/** The SVG of one paper's outline: a white mask, full over the core, sized 100% of the box it is drawn on. */
export function paperSvg(p) {
  const g = (id, x2, y2) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0"/><stop offset="1" stop-opacity="0"/></linearGradient>`;
  // A FOOT OF ITS OWN (LAST CHECKS 1): the noise lies over the image from its head, so a sheet's height, which its words make,
  // picked the stretch of noise its foot fell on, and at some heights that stretch reads straight. `p.foot` (another paper's
  // figures) draws the foot band alone, measured up from the image's own foot, so it is one edge at every height; the head and the
  // sides are drawn as if the paper ran on, and the paper is the product of the two, as a page's four strips are.
  const own = !!p.foot && !!p.b;
  const foot = own
    ? `<linearGradient id="b" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="-${p.b}"><stop offset="0" stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="white"/></linearGradient>`
      + edgeFilter('h', -p.b, p.b, p.foot) + `<mask id="z" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">`
      // the core stops 1 px inside the band, whose inner end is full, so no hairline opens where the two meet
      + `<svg height="100%" y="-${p.b - 1}" overflow="visible"><rect width="100%" height="100%" fill="white"/></svg>`
      + `<svg y="100%" overflow="visible"><g filter="url(#h)"><rect y="-${p.b}" width="100%" height="${p.b}" fill="url(#b)"/></g></svg></mask>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%"><defs>`
    + (p.l ? g('l', p.l, 0) : '') + (p.r ? g('r', -p.r, 0) : '') + (p.t ? g('t', 0, p.t) : '') + (p.b && !own ? g('b', 0, -p.b) : '')
    + `<mask id="x" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><rect width="100%" height="100%" fill="white"/>`
    + (p.l ? `<rect width="${p.l}" height="100%" fill="url(#l)"/>` : '')
    + (p.r ? `<svg x="100%" overflow="visible"><rect x="-${p.r}" width="${p.r}" height="100%" fill="url(#r)"/></svg>` : '') + `</mask>`
    + `<mask id="y" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><rect width="100%" height="100%" fill="white"/>`
    + (p.t ? `<rect width="100%" height="${p.t}" fill="url(#t)"/>` : '')
    + (p.b && !own ? `<svg y="100%" overflow="visible"><rect y="-${p.b}" width="100%" height="${p.b}" fill="url(#b)"/></svg>` : '') + `</mask>`
    + edgeFilter('f', 0, '100%', p) + `${foot}</defs>`
    + (own ? '<g mask="url(#z)">' : '') + `<g filter="url(#f)"><g mask="url(#y)"><rect width="100%" height="100%" fill="white" mask="url(#x)"/></g></g>` + (own ? '</g>' : '') + '</svg>';
}

/** The outline as a CSS image. */
export const paperUrl = (p) => `url("data:image/svg+xml,${encodeURIComponent(paperSvg(p))}")`;

/** THE STRIPS (PAPER 1, unit P2): a page's sheet is cut by four strips of edge, one a side, each a fixed image `band` px
 *  across and `length` px along, its noise stitched so that it tiles along its length with no seam. A page shifts each
 *  strip along its side by its own number (src/App.jsx hands `--paper-o*` from the page's address), so no two pages show
 *  the same stretch of edge, and the browser rasters each strip once at its fixed size. Each strip carries the paper's
 *  MISSING strength (1 - alpha): the sheet's mask is the solid paper less the four strips, which is the product of the
 *  four sides' strengths (src/styles/siteWash.css). */
export const PAPER_STRIP = Object.freeze({ band: 128, length: STRIP_LENGTH });

/** One side's strip: `side` is 'l', 'r', 't' or 'b' (where the paper's outer edge lies). */
export function paperStripSvg(key, side) {
  const { band, length } = PAPER_STRIP;
  const across = side === 'l' || side === 'r';
  const w = across ? band : length, h = across ? length : band;
  // a strip's wander is a little wider than a whole sheet's: the head and foot bands it is drawn into are short
  const p0 = paperParams(key, {}), p = { ...p0, amp: +(p0.amp * 1.2).toFixed(3) };
  const f4 = (v) => +v.toFixed(4);
  // the field: 0 at the outer edge, 1 at the inner end of the band
  const [x1, y1, x2, y2] = { l: [0, 0, band, 0], r: [band, 0, 0, 0], t: [0, 0, 0, band], b: [0, band, 0, 0] }[side];
  const st = `stitchTiles="stitch" x="0" y="0" width="${w}" height="${h}"`;
  const kt = 5, aj = 0.6, kg = 7;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs>`
    + `<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="white"/></linearGradient>`
    + `<filter id="f" filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}" color-interpolation-filters="sRGB">`
    + `<feTurbulence type="fractalNoise" baseFrequency="${p.long}" numOctaves="2" seed="${p.seed}" ${st} result="nl"/>`
    + `<feTurbulence type="fractalNoise" baseFrequency="${p.short}" numOctaves="2" seed="${(p.seed + 7) % 100000}" ${st} result="ns"/>`
    + `<feComposite in="nl" in2="ns" operator="arithmetic" k1="0" k2="${p.mix}" k3="${f4(1 - p.mix)}" k4="0" result="n"/>`
    + `<feComposite in="SourceGraphic" in2="SourceGraphic" operator="arithmetic" k1="-6" k2="6" k3="0" k4="0" result="e"/>`
    + `<feComposite in="e" in2="n" operator="arithmetic" k1="1" k2="-0.5" k3="0" k4="0.5" result="q"/>`
    + `<feComposite in="SourceGraphic" in2="q" operator="arithmetic" k1="0" k2="1" k3="${f4(2 * p.amp)}" k4="${f4(-p.amp)}" result="a0"/>`
    + `<feComponentTransfer in="a0" result="m"><feFuncA type="table" tableValues="${PAPER_EASE}"/></feComponentTransfer>`
    + `<feTurbulence type="fractalNoise" baseFrequency="${p.fibre}" numOctaves="3" seed="${(p.seed + 13) % 100000}" ${st} result="j"/>`
    + `<feComposite in="m" in2="j" operator="arithmetic" k1="0" k2="${kt}" k3="${f4(kt * aj)}" k4="${f4(0.5 - kt * (p.at + aj / 2))}" result="u0"/>`
    + `<feComponentTransfer in="u0" result="u"><feFuncA type="table" tableValues="${PAPER_EASE}"/></feComponentTransfer>`
    + `<feTurbulence type="fractalNoise" baseFrequency="${p.gate}" numOctaves="1" seed="${(p.seed + 29) % 100000}" ${st} result="g0"/>`
    + `<feComponentTransfer in="g0" result="g"><feFuncA type="linear" slope="${kg}" intercept="${f4(0.5 - kg * p.torn)}"/></feComponentTransfer>`
    + `<feComposite in="g" in2="u" operator="arithmetic" k1="-1" k2="1" k3="0" k4="0" result="w"/>`
    + `<feComposite in="m" in2="w" operator="arithmetic" k1="${-p.step}" k2="1" k3="0" k4="0" result="o"/>`
    // the missing strength: 1 - alpha
    + `<feComponentTransfer in="o" result="c"><feFuncA type="linear" slope="-1" intercept="1"/></feComponentTransfer>`
    + `<feFlood flood-color="white"/><feComposite in2="c" operator="in"/></filter></defs>`
    + `<rect width="${w}" height="${h}" fill="url(#g)" filter="url(#f)"/></svg>`;
}
