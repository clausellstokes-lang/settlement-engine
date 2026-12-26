#!/usr/bin/env node
// scripts/generate-wash-outlines.mjs: THE WASH'S OUTLINES, generated and never typed (SITE-GROUND 1; the
// seventeenth chair's T-25).
//
//   node scripts/generate-wash-outlines.mjs           writes src/styles/wash/wash-<name>.css for every name in
//                                                      WASH_NAMES (src/config/pageBackgrounds.js), and removes a
//                                                      wash-*.css whose name has left the list
//   node scripts/generate-wash-outlines.mjs --check   writes nothing; exits 1 when a file is missing, differs from
//                                                      what this script writes, or names no listed name
//
// Ported from the sixteenth chair's sample generator (site-look-research/samples/grammar/ground/gen-wash.cjs) at
// its FINAL SETTINGS (A: slope 1.7, amp 1.25, f 0.0028, 2 octaves, side 185..215, head 110..140, foot 170..210),
// seeded as the sample seeds it: FNV-1a of "<name>:wash", then xorshift32 for the band widths and the frequency.
// The SVG mask (desk and phone) was the sample's, character for character, until THE SEAMLESS FADE (2026-12-15) eased
// it and set one profile for every row (below): tests/build/washOutlines.test.js holds the sha256 of the terms and
// privacy masks this script now writes (the sample's moved by the chair's signing). What differs is only the frame around it: the
// product keys an outline on the painted wrapper of its view (`.page-wash[data-wash="<name>"]`, set by App.jsx
// from the config), where the sample set it on `main#main-content`; and the sample's phone position of the
// painting is a custom property here (`--wash-phone-pos`, read by src/styles/siteWash.css).
//
// How the outline is made (all inside one SVG, rendered at the size of the wash box, so the noise never stretches):
//   field  = (horizontal profile) x (vertical profile): 1 over the core, falling linearly to 0 across the dissolve
//            band at each side, head and foot (two SVG luminance masks, one nested in the other: a product).
//   noise  = feTurbulence fractalNoise with the page's seed.
//   env    = 4*field*(1-field): 0 over the core and at the outer end, 1 mid-band, so the noise can never open a
//            hole in the core nor cut the outer edge of the box.
//   alpha  = clamp( slope * (field - 0.5 + amp * env * (2*noise - 1)) + 0.5 )     three feComposite arithmetics,
//   then EASED (THE SEAMLESS FADE, DOSSIER GROUND 4; the twentieth chair's T-46 point 3 and its ruling on the trials):
//   a transfer by a table on that alpha, smootherstep sampled at 33 points, so that the ramp eases in and eases out and
//   no end of it is a corner an eye can find. ONE PROFILE FOR EVERY ROW (the ruling): slope 0.7 and amplitude 0.9, so the
//   ramp stays wide while the noise moves the outline (at the sample's 1.7 and 1.25 the noise's own gradient was the
//   edge, and a short band drew a crisp contour), and the noise's frequency 0.28 over the row's mean side band, so a
//   band of any length keeps the same shape. The side band is about 95 px: the shortest that showed no seam and did
//   not read straight, by trial with pictures (the lane's pictures-4/TRIALS.md).
import { readFileSync, writeFileSync, readdirSync, mkdirSync, unlinkSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WASH_NAMES } from '../src/config/pageBackgrounds.js';
import { semantic, color } from '../src/design/tokens.js';
import { paperParams, paperUrl, paperStripSvg, PAPER_STRIP } from '../src/design/paperEdge.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const OUT_DIR = join(ROOT, 'src/styles/wash');

export const FINAL = Object.freeze({ slope: 0.7, amp: 0.9, f: 0.00295, oct: 2, side: [88, 102], head: [57, 69], foot: [86, 105] });
/** The ease after the clamp (the transfer's table, 33 points): smootherstep over the clamp's own range at the profile's
 *  slope, 0.5 - slope / 2 to 0.5 + slope / 2 (the field's 0 and 1), so the band's outer end is exactly nothing, the core
 *  exactly opaque paper, and the curve flat at both ends; the half-strength line is where the clamp put it. At a slope
 *  over 1 that range runs past 0 and 1, where the clamp has already cut: the table then spans 0 to 1 itself, so a row
 *  with a steeper slope of its own (the bookmarks' box) still reaches nothing and full paper (DOSSIER GROUND 5: short of
 *  them it drew a faint rectangle out to its band's end and a step at the box's edge, two straight lines). */
const smoother = (t) => t * t * t * (t * (6 * t - 15) + 10);
const easeAt = (slope, v) => {
  const lo = Math.max(0, 0.5 - slope / 2), hi = Math.min(1, 0.5 + slope / 2);
  return smoother(Math.min(1, Math.max(0, (v - lo) / (hi - lo))));
};
export const ease = (slope) => Array.from({ length: 33 }, (_, i) => +easeAt(slope, i / 32).toFixed(4)).join(' ');
/** THE DARK'S TURN ALONG THE SHEET'S SIDES (DOSSIER GROUND 7, unit C, fault 1; the twentieth chair's T-52 point 2 (ab): "as
 *  seen, the dark is nowhere wider than the paper beneath it"): the table that takes the field to the share of the dark in
 *  the sheet's colour, the outline's own ease followed by a smootherstep from `lo` to `hi` of the sheet's strength, so the
 *  colour is the paper's wherever the sheet is at half strength or less and the full dark only well inside it. */
export const turn = (slope, [lo, hi]) => Array.from({ length: 129 }, (_, i) => {
  const a = easeAt(slope, i / 128);
  return +smoother(Math.min(1, Math.max(0, (a - lo) / (hi - lo)))).toFixed(4);
}).join(' ');
// A NAME WITH SETTINGS OF ITS OWN (DOSSIER GROUND 1; the twentieth chair's T-30 point 3). `dossier`: a settlement's page,
// whose paper is the dossier's own, drawn past the dossier's box as the box's border image (src/styles/siteWash.css,
// section 6). Its side bands are sized for the dossier's own margins, which are narrower than the reading sheets';
// its head band is the shortest softening (DOSSIER GROUND 2; T-34 point 5 (b)): the sides whole within twelve pixels
// of the box's top, which on a made draft is the dark bar's foot, so no run of the sheet's side stands hard there. `paper`: the outline is
// written as an image of the paper itself, in the site's page tone (the token `--sem-page-bg`, the wash's own paper,
// which the rebuilt dossier's tabs paint inside the box), and not as a mask; on a phone its sides are flat paper reaching `reach` px past the box, to the window's edge and beyond.
// `cells` (DOSSIER GROUND 3; T-43 point 2 (c)): THE PAPER IS DRAWN AT A FIXED SIZE WHATEVER THE PAGE'S HEIGHT. An image
// sized 100% is rastered at the card's whole height, so its cost grew with the page. The outline is written once, for
// a fixed box: the ring's corners hold the head and the foot, and between them one middle slice across and one down,
// each as many of the noise's own periods as `cells` names ([across, down], desk and phone), so that the noise, stitched
// to that slice and tiled, repeats with no seam and keeps its grain. Down, two periods make the box about one screen.
// ONE SHEET, ONE OUTLINE (DOSSIER GROUND 6; the owner's word of 2026-12-15: "consider it all the same paper (fade
// included) where the black bar is simply turned black continuous and seamless"). The dark bar at a settlement's head lies
// INSIDE the sheet's one outline: the image's top slice (`top` rows under the head band) is the sheet's TOP BAND, drawn as
// a second image of the same outline and the same noise, `--wash-dark`, in the bar's dark (`dark`), turning to the paper's
// tone across its last `blend` rows; the paper's image keeps that slice clear, so the paper's sides begin where the dark's
// end, row for row of one noise (no seam, no notch, and no paper under the dark). The head band (34, was 12) is the dark's
// dissolve over the bar's top, at the depth the dark bars' own head had (DOSSIER GROUND 5). Each bar draws the top band
// as its layer, its top slice stretched to the bar's height (src/styles/siteWash.css, section 6).
// `turn` (DOSSIER GROUND 7, unit C, fault 1): along the sides the dark's colour turns to the paper's by the outline's own
// strength (`turn()` above), so the dark is nowhere wider than the paper beneath it; at the desk alone.
export const SETTINGS = Object.freeze({
  dossier: Object.freeze({ ...FINAL, side: [89, 101], head: [34, 34], foot: [114, 134], paper: semantic.pageBg, reach: 32,
    top: 90, blend: 10, dark: color['ink-900'], turn: [0.72, 0.98],
    // THE DARK'S FOOT AND ITS TWO ENDS WANDER (DOSSIER GROUND 7, unit C2; the twenty-first chair's order of 16:12 UTC on
    // 2026-12-15, by the owner's word "a bit more organic blend between them. like the borders"): at the desk, the dark
    // turns to the paper's tone along a wandering edge, one more pass of the same filter's recipe fed by a noise of its own
    // (the footer strip's two frequencies and octaves, its own seed, stitched to the middle slice). Each figure is one
    // named value: the foot's band runs from `above` px over the bar's foot to `below` px under it, THE SAME PX ON EVERY
    // BAR (the dark image ends at the band's foot and is drawn as its own bottom slice, never stretched); the two ends
    // wander in bands of `ends` px inside the corner slices, from the card's edge outward (always under fault (1)'s turn:
    // the dark is nowhere wider than the paper); `room` px more between the bar's foot and what follows it
    // (src/styles/siteWash.css, section 6). At a phone the same (CURES LOOK 1, unit (9), X-8 point 6 (9)).
    // THE SEED: the first draw left the foot nearly straight past the sheet's left side at 1,920 (31 of 38 columns stepped on one row;
    // e2e/dossier-bar-box-joint.spec.js (v)). Of the draws tried, this one wanders most there and keeps the phone's foot
    // (e2e/dossier-sheet-head.spec.js (d)).
    darkFoot: Object.freeze({ above: 9, below: 23, ends: 32, room: 10, noise: 'strip', seed: 'dossier:dark-foot:4' }),
    cells: Object.freeze({ desk: [2, 2], phone: [1, 2] }) }),
  // THE BOX'S OUTLINE (FIRST SCREEN 4, unit 5; T-34 point 2 (c) and point 5 (g); T-36 point 2): the bookmarks' box beside the
  // dossier's sheet, about 12rem wide and as tall as what it holds. Its own bands, sized to the box (the far one inside the 2rem
  // the box keeps), and a frequency about ten times the sheet's, so that each of its three free sides visibly wanders
  // (e2e/dossier-box-outline.spec.js measures it). It is no page: it is written into its page's file (`of`), as two images,
  // `--wash-box-l` for the box at the sheet's left and `--wash-box-r` at its right, each with no band on its near side, where
  // the box meets the sheet.
  // The box keeps its own noise (slope, amplitude, frequency, octaves) and takes the ease alone, which leaves its
  // half-strength line where it was: the one profile in its 30 px band fails the box's own case of an organic edge
  // (e2e/dossier-box-outline.spec.js), brought to the chair (DOSSIER GROUND 4's STATE).
  'dossier-box': Object.freeze({ ...FINAL, slope: 1.7, amp: 1.25, f: 0.035, oct: 3, side: [28, 32], head: [24, 32], foot: [28, 36], paper: semantic.pageBg, of: 'dossier' }),
  // THE FOOTER'S STRIP FADES AT ITS HEAD (DOSSIER GROUND 5; the twentieth chair's T-46 point 3 (f), its extension, and
  // T-49 point 13 (c)): the site's strip at the window's foot, on every page that stands on the picture, loses the line
  // across its head and dissolves upward through this mask (`--wash-strip`, written into every page's file: `every`), the
  // dark bars' own noise and head band. It has no ends and no foot.
  strip: Object.freeze({ ...FINAL, amp: 0.6, f: 0.014, side: [0, 0], head: [34, 34], foot: [0, 0], strip: true, every: true }),
  // THE FORGING SCREEN'S PAPER (FORGING 1; the twenty-second chair's Y-23 point 3 and drawings/FORGING-BOX.md, "THE EDGE,
  // TIGHTER"): the paper under the forging screen's words over the journey film dissolves in about half the distance the
  // pages' paper does and still wanders, by a steeper slope and a third octave inside shorter bands, in place of the one
  // profile; the frequency by this script's own rule, 0.28 over the mean side band (60 px). A mask, as the pages' own.
  // AT A PHONE ITS SIDES STAND EVEN (`phone`; the owner, 2026-12-25: "Can you better center the paper? This is from my phone"): there
  // the window cut the wide bands, and the slow wave leant the sheet to one side. The phone's own bands lie whole inside the window,
  // both alike, and wander half as far in shorter waves, so neither side is wider than the other for long.
  forging: Object.freeze({ ...FINAL, slope: 1.5, amp: 1.2, oct: 3, f: +(0.28 / 60).toFixed(5), side: [56, 64], head: [44, 50], foot: [52, 60],
    phone: Object.freeze({ side: 40, amp: 0.6, f: 0.009 }) }),
  // THE LANDING'S FOG (LANDING FOG 1; the owner's order of 00:32 UTC on 2026-12-19, the twenty-third chair's Z-11 point 8):
  // each scene of Home's lower part ends at its head and its foot in a fog bank and a layer of wisps ahead of it, never in a
  // straight line. Written into Home's file (`of`), one image per scene, edge and layer, each seeded by the page's name, the
  // scene, the edge and the layer, so no two edges are alike. An image is as wide as the window and as tall as its band
  // (the late sheet sizes it, src/styles/siteLate.css), its field running from nothing at the band's outer end to full at its
  // inner end over the image's whole height. `head`: the band above the scene (outer end up); `foot`: below it (outer end
  // down). The dark scene's head masks the scene's own picture, which comes up through it (the chair's (F6)). The bank
  // keeps the one profile (slope 0.7, amplitude 0.9); a foot's bank (`foot`) a longer wave across with a third octave, so
  // no stretch of its underside runs straight (the chair's look at the first scene's foot, (F6) point 3); the wisps are
  // patchier (a steeper slope, a larger amplitude, a finer and more octaved noise) and thin away over the inner `fade` of
  // their band, so they lie ahead of the bank and never thicken it.
  'home-fog': Object.freeze({
    of: 'home',
    fog: Object.freeze({
      scenes: Object.freeze({
        forge: ['head', 'foot'], voice: ['head', 'foot'], realm: ['head', 'foot'], commons: ['head', 'foot'], closer: ['head'],
      }),
      bank: Object.freeze({ slope: 0.7, amp: 0.9, f: [0.0032, 0.0065], oct: 2 }),
      foot: Object.freeze({ slope: 0.7, amp: 0.9, f: [0.0022, 0.0065], oct: 3 }),
      wisp: Object.freeze({ slope: 1, amp: 1.4, f: [0.0062, 0.013], oct: 3, fade: 0.45, on: ['head', 'foot'] }),
    }),
  }),
  // THE LANDING'S FOUR SHEETS, EACH ITS OWN EDGE (PAPER 1, unit P1; the owner's orders of 2026-12-19, the twenty-third chair's
  // Z-14 point 3): each cream scene's sheet (`.sf-home-sheet`) takes an outline of its own from the one recipe
  // (src/design/paperEdge.js), keyed by the scene, written into Home's file (`of`) as `--paper-<scene>`. Its bands
  // reach as far past the sheet's box as Home's own outline does (the page's `--wash-dl` and the rest, so no box moves) and
  // run on inward over `inward` px of the sheet's padding (36 px at the sides, 32 at the head and foot), so the fade is
  // longer and still ends outside the content's box; each sheet draws its own inward reach from its own number.
  'home-paper': Object.freeze({
    of: 'home',
    sheets: Object.freeze(['forge', 'voice', 'realm', 'commons']),
    inward: Object.freeze({ side: [24, 32], head: [20, 28], foot: [20, 28] }),
    // A SHEET DEALT AGAIN (PAPER 8, (5); the twenty-third chair's Z-34 point 8): the first and the fourth sheets' feet read
    // 224 and 257 px straight by the paper lane's measure; each takes the n-th deal of its outline's number, the first that
    // reads under 200 (123 and 173 px). Its inward reach keeps its own number; the other two sheets keep theirs.
    // Dealt once more at the one paper's widths (the owner, 2026-12-25: 1040, 1229 and 1480 px where the sheet was 1152): read at 1440,
    // 1920 and 2560, the first's longest run is 176, 155 and 207 px, the fourth's 135, 158 and 154.
    dealt: Object.freeze({ forge: 6, commons: 3 }),
    // A FOOT OF ITS OWN (LAST CHECKS 1): the outline's noise lies from the sheet's head, so the sheet's height, which its words
    // make, picks the stretch its foot falls on: the fourth sheet's foot read 160 to 276 px by the height alone, and no deal of
    // eight stayed under 200 at every height. Its foot is measured up from the paper's own foot by the n-th deal of a number of
    // its own (src/design/paperEdge.js, `foot`), the 6th, which reads 117 px at the most, at every height; its head and sides
    // keep their number.
    // Joined with the one paper's widths, the first sheet's foot still read 207 px and the second's 261 px at 2560: each takes a foot of
    // its own too, the 3rd and the 2nd deal, which read 148 and 182 px at the most at 1440, 1920 and 2560.
    footOf: Object.freeze({ forge: 3, voice: 2, commons: 6 }),
  }),
  // EVERY PAGE'S SHEET ITS OWN EDGE (PAPER 1, unit P2): the four strips of edge, one a side, written into every page's file
  // (`every`) as `--paper-strip-l`, `-r`, `-t` and `-b`, from the one recipe. A page shifts each along its side by its own
  // number (src/App.jsx, from its address), and its sheet is the solid paper less the four (src/styles/siteWash.css).
  'paper-strips': Object.freeze({ every: true, strips: Object.freeze(['l', 'r', 't', 'b']) }),
});
// The phone: where the head band looks into the painting, chosen by eye in the sample for three pages; any other
// page keeps the centre top.
export const PHONE_POS = Object.freeze({ terms: '50% 0%', pricing: '18% 0%', gallery: '64% 0%' });

export function fnv(s) { let h = 0x811c9dc5; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
function rng(seed) { let x = seed || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }

export function params(name, c = SETTINGS[name] || FINAL) {
  const seed = fnv(name + ':wash');
  const r = rng(seed);
  const pick = ([a, b]) => Math.round(a + (b - a) * r());
  return {
    seed: seed % 100000,
    dl: pick(c.side), dr: pick(c.side), dt: pick(c.head), db: pick(c.foot),
    fx: +(c.f * (0.85 + 0.3 * r())).toFixed(5), fy: +(c.f * (0.85 + 0.3 * r())).toFixed(5),
    slope: c.slope, amp: c.amp, oct: c.oct,
  };
}

/** The SVG of one outline (its alpha eased after the clamp: EASE). With `box` (a paper outline drawn at a fixed size: `w`, `h`, and the repeated middle slice
 *  `x`, `y`, `q` across, `pp` down), the image takes that size, its noise is stitched to the slice and tiled over the
 *  image, and the core (the box but its one edge pixel) is cut out, so the image paints nothing over the box. Without
 *  it, the sample's own frame. */
export function svg(p, flood = '#fff', box = null, dark = null) {
  const k2 = p.slope, k3 = 2 * p.amp * p.slope, k4 = p.slope * (-0.5 - p.amp) + 0.5;
  const g = (id, x1, y1, x2, y2) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0"/><stop offset="1" stop-opacity="0"/></linearGradient>`;
  const foot = dark?.foot || null;
  const noise = box
    ? `<feTurbulence type="fractalNoise" baseFrequency="${p.fx} ${p.fy}" numOctaves="${p.oct}" seed="${p.seed}" stitchTiles="stitch" x="${box.x}" y="${box.y}" width="${box.q}" height="${box.pp}" result="t"/><feTile in="t" result="n"/>`
    : `<feTurbulence type="fractalNoise" baseFrequency="${p.fx} ${p.fy}" numOctaves="${p.oct}" seed="${p.seed}" result="n"/>`;
  // the paper's image keeps clear its top slice (`box.t` rows: the head band and the sheet's top band) and the core; the
  // dark's image is that top slice alone
  const cut = box
    ? `<clipPath id="c"><path clip-rule="evenodd" d="${dark ? `M0 0H${box.w}V${box.t + (foot ? foot.below : 0)}H0Z` : `M0 ${box.pt === undefined ? box.t : 0}H${box.w}V${box.h}H0Z M${box.x} ${box.pt === undefined ? box.t : 0}H${box.x + box.q}V${box.h - p.db - 1}H${box.x}Z`}"/></clipPath>`
    : '';
  // the dark's colour: its own tone, turning to the paper's across its last `blend` rows (the alpha is the one outline's)
  // with a wandering foot the dark is one tone: the foot's own pass turns it to the paper's
  const tone = foot
    ? `<linearGradient id="v"><stop offset="0" stop-color="${dark.tone}"/><stop offset="1" stop-color="${dark.tone}"/></linearGradient>`
    : dark
    ? `<linearGradient id="v" gradientUnits="userSpaceOnUse" x1="0" y1="${box.t - dark.blend}" x2="0" y2="${box.t}"><stop offset="0" stop-color="${dark.tone}"/><stop offset="1" stop-color="${flood}"/></linearGradient>`
    : '';
  const shape = `<g mask="url(#y)"><rect width="100%" height="100%" fill="#fff" mask="url(#x)"/></g>`;
  const filter = (id, table, nz = noise) => `<filter id="${id}" filterUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">`
    + nz
    + `<feComposite in="SourceGraphic" in2="SourceGraphic" operator="arithmetic" k1="-4" k2="4" k3="0" k4="0" result="e"/>`
    + `<feComposite in="e" in2="n" operator="arithmetic" k1="1" k2="-0.5" k3="0" k4="0.5" result="q"/>`
    + `<feComposite in="SourceGraphic" in2="q" operator="arithmetic" k1="0" k2="${k2.toFixed(4)}" k3="${k3.toFixed(4)}" k4="${k4.toFixed(4)}" result="m0"/>`
    + `<feComponentTransfer in="m0" result="m"><feFuncA type="table" tableValues="${table}"/></feComponentTransfer>`
    + `<feFlood flood-color="${dark ? '#fff' : flood}"/><feComposite in2="m" operator="in"/></filter>`;
  // THE WANDERING FOOT AND ENDS (unit C2): a shape full over the dark, falling to nothing across the foot's band (from
  // `above` over the bar's foot to `below` under it) and across each end's band (`ends` px out from the card's edge), taken
  // through the same recipe with its own noise and the outline's own ease; the dark lies under it and under the side turn
  const fy0 = foot ? box.t - foot.above : 0, fy1 = foot ? box.t + foot.below : 0, xr = box ? box.x + box.q : 0;
  const footDefs = foot
    ? g('fl', box.x - foot.ends, 0, box.x, 0) + g('fr', xr + foot.ends, 0, xr, 0) + g('fb', 0, fy1, 0, fy0)
      + g('gl', box.x, 0, box.x + foot.ends, 0) + g('gr', xr, 0, xr - foot.ends, 0) + g('fw', 0, fy0, 0, box.t)
      + `<mask id="w" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><rect y="${fy0}" width="100%" height="${fy1 - fy0}" fill="#fff"/>`
      + `<rect y="${fy0}" width="100%" height="${box.t - fy0}" fill="url(#fw)"/></mask>`
      + `<mask id="o" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><rect width="100%" height="100%" fill="#fff"/>`
      + `<rect width="${box.x - foot.ends}" height="100%"/><rect x="${box.x - foot.ends}" width="${foot.ends}" height="100%" fill="url(#fl)"/>`
      + `<rect x="${xr}" width="${foot.ends}" height="100%" fill="url(#fr)"/><rect x="${xr + foot.ends}" width="${box.w - xr - foot.ends}" height="100%"/>`
      + `<rect y="${fy0}" width="100%" height="${fy1 - fy0}" fill="url(#fb)"/>`
      // UNDER THE BAR'S FOOT THE ENDS TURN INWARD (unit C3): from the band's top to the bar's foot the ends' bands move in from
      // outside the card's edge to inside it, both by the one ramp (so the dark's end is never cut along the card's edge), and
      // under the foot no dark lies past the card's edge (where the box stands)
      // (each end a group of its own, standing where it is drawn; a turned band moves the two outward: src/lib/edgeSeeds.js, turnBand)
      + `<g mask="url(#w)"><g transform="translate(0)"><rect width="${box.x}" height="100%"/>`
      + `<rect x="${box.x}" width="${foot.ends}" height="100%" fill="url(#gl)"/></g><g transform="translate(0)">`
      + `<rect x="${xr}" width="${box.w - xr}" height="100%"/><rect x="${xr - foot.ends}" width="${foot.ends}" height="100%" fill="url(#gr)"/></g></g></mask>`
      + filter('k', ease(p.slope), `<feTurbulence type="fractalNoise" baseFrequency="${foot.fx} ${foot.fy}" numOctaves="${foot.oct}" seed="${foot.seed}" stitchTiles="stitch" x="${box.x}" y="0" width="${box.q}" height="${fy1}" result="t"/><feTile in="t" result="n"/>`)
      + `<mask id="u" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><g filter="url(#k)"><rect width="100%" height="100%" fill="#fff" mask="url(#o)"/></g></mask>`
    : '';
  // with a wandering foot the image ends at the foot's band (its own bottom slice); the drawing keeps the outline's whole
  // height inside a nested viewport, so the outline's own bands stay where they are
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${box ? box.w : '100%'}" height="${box ? (foot ? fy1 : box.h) : '100%'}">${foot ? `<svg width="${box.w}" height="${box.h}">` : ''}<defs>${cut}${tone}`
    + g('l', 0, 0, p.dl, 0) + g('r', 0, 0, -p.dr, 0) + g('t', 0, 0, 0, p.dt) + g('b', 0, 0, 0, -p.db)
    + `<mask id="x" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><rect width="100%" height="100%" fill="#fff"/>`
    + `<rect width="${p.dl}" height="100%" fill="url(#l)"/><svg x="100%" overflow="visible"><rect x="-${p.dr}" width="${p.dr}" height="100%" fill="url(#r)"/></svg></mask>`
    + `<mask id="y" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><rect width="100%" height="100%" fill="#fff"/>`
    + `<rect width="100%" height="${p.dt}" fill="url(#t)"/><svg y="100%" overflow="visible"><rect y="-${p.db}" width="100%" height="${p.db}" fill="url(#b)"/></svg></mask>`
    + filter('f', ease(p.slope))
    // with a turn, a second filter of the same outline and noise: the sides alone (no head band), through the turn's table
    + (dark?.turn ? filter('h', turn(p.slope, dark.turn)) : '')
    + (dark
      ? `<mask id="a" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><g filter="url(#f)">${shape}</g></mask>`
        + (dark.turn
          // the sheet's alpha is the one outline's; its colour the paper's, the dark laid over it by the turn along the sides
          ? `<mask id="s" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><g filter="url(#h)"><rect width="100%" height="100%" fill="#fff" mask="url(#x)"/></g></mask>${footDefs}</defs>`
            // ONE LAYER PAINTS THE PAPER (unit C3, the chair's ruling on the seam): with a wandering foot the image carries the dark
            // alone, no paper at all, its turn along the sides by its coverage over the card's own paper, which begins at the card's
            // own top under the whole bar (src/styles/siteWash.css, section 6), so no two images of paper meet anywhere
            + (foot
              ? `<g mask="url(#a)" clip-path="url(#c)"><g mask="url(#u)"><rect width="100%" height="100%" fill="url(#v)" mask="url(#s)"/></g></g></svg></svg>`
              : `<g mask="url(#a)" clip-path="url(#c)"><rect width="100%" height="100%" fill="${flood}"/><rect width="100%" height="100%" fill="url(#v)" mask="url(#s)"/></g></svg>`)
          : `</defs><rect width="100%" height="100%" fill="url(#v)" mask="url(#a)" clip-path="url(#c)"/></svg>`)
      : `</defs><g filter="url(#f)"${box ? ' clip-path="url(#c)"' : ''}>${shape}</g></svg>`);
}

/** One image of the landing's fog (`home-fog`): the outline's own recipe (the field, the noise under its envelope, the
 *  clamp at the layer's slope and the ease after it) over a field that runs the image's whole height, from nothing at the
 *  outer end (`up`: the top) to full at the inner end. `fade` (the wisps): the image thins to nothing over that inner share
 *  of its height, so the layer stands ahead of the bank. Seeded by `key`; its frequencies drawn within 0.85 to 1.15 of the
 *  layer's own. */
export function fogSvg(key, layer, up, fade = 0) {
  const r = rng(fnv(key));
  const seed = fnv(key) % 100000;
  const fx = +(layer.f[0] * (0.85 + 0.3 * r())).toFixed(5), fy = +(layer.f[1] * (0.85 + 0.3 * r())).toFixed(5);
  const k2 = layer.slope, k3 = 2 * layer.amp * layer.slope, k4 = layer.slope * (-0.5 - layer.amp) + 0.5;
  const [o, i] = up ? ['0', '1'] : ['1', '0'];
  const thin = fade
    ? `<linearGradient id="w" x1="0" y1="${o}" x2="0" y2="${i}"><stop offset="${(1 - fade).toFixed(2)}" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>`
      + `<mask id="m" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#w)"/></mask>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%"><defs>`
    + `<linearGradient id="v" x1="0" y1="${o}" x2="0" y2="${i}"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>${thin}`
    + `<filter id="f" filterUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">`
    + `<feTurbulence type="fractalNoise" baseFrequency="${fx} ${fy}" numOctaves="${layer.oct}" seed="${seed}" result="n"/>`
    + `<feComposite in="SourceGraphic" in2="SourceGraphic" operator="arithmetic" k1="-4" k2="4" k3="0" k4="0" result="e"/>`
    + `<feComposite in="e" in2="n" operator="arithmetic" k1="1" k2="-0.5" k3="0" k4="0.5" result="q"/>`
    + `<feComposite in="SourceGraphic" in2="q" operator="arithmetic" k1="0" k2="${k2.toFixed(4)}" k3="${k3.toFixed(4)}" k4="${k4.toFixed(4)}" result="m0"/>`
    + `<feComponentTransfer in="m0" result="m"><feFuncA type="table" tableValues="${ease(layer.slope)}"/></feComponentTransfer>`
    + `<feFlood flood-color="#fff"/><feComposite in2="m" operator="in"/></filter></defs>`
    + `<g${fade ? ' mask="url(#m)"' : ''}><rect width="100%" height="100%" fill="url(#v)" filter="url(#f)"/></g></svg>`;
}

/** The landing sheets' outlines for Home's file: `--paper-<scene>`, each from the one recipe by its own key, over the page's
 *  own bands (`p`) and its own inward reach. */
function sheetVars(c, p) {
  return c.sheets.map((scene) => {
    const key = `home:sheet:${scene}`;
    const r = rng(fnv(`${key}:inward`));
    const pick = ([a, b]) => Math.round(a + (b - a) * r());
    const bands = { l: p.dl + pick(c.inward.side), r: p.dr + pick(c.inward.side), t: p.dt + pick(c.inward.head), b: p.db + pick(c.inward.foot) };
    const dealt = c.dealt?.[scene] ? `${key}:${c.dealt[scene]}` : key;
    return `\n  --paper-${scene}: ${paperUrl({ ...paperParams(dealt, bands), ...(c.footOf?.[scene] ? { foot: paperParams(`${key}:foot:${c.footOf[scene]}`, {}) } : null) })};`;
  }).join('');
}

/** The fog's custom properties for Home's file: `--fog-<scene>-<edge>` (the bank) and `--fog-<scene>-<edge>-wisp`. */
function fogVars(fog) {
  const url = (s) => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
  return Object.entries(fog.scenes).map(([scene, edges]) => edges.map((edge) => {
    const up = edge === 'head';
    const bank = `\n  --fog-${scene}-${edge}: ${url(fogSvg(`home:fog:${scene}:${edge}:bank`, edge === 'foot' ? fog.foot : fog.bank, up))};`;
    const wisp = fog.wisp.on.includes(edge)
      ? `\n  --fog-${scene}-${edge}-wisp: ${url(fogSvg(`home:fog:${scene}:${edge}:wisp`, fog.wisp, up, fog.wisp.fade))};`
      : '';
    return bank + wisp;
  }).join('')).join('');
}

/** The fixed box of a paper outline (`cells`): the ring's corners around one middle slice across (`q`, from the left
 *  band's slice to the right's) and one down (`pp`, from the head band to the foot band's slice), each a whole number of
 *  the noise's periods at its own frequency. `l` and `r` are the side slices' bands (on a phone, the reach). */
function boxOf(p, l, r, [across, down], top = 0) {
  const q = Math.round(across / p.fx), pp = Math.round(down / p.fy), t = p.dt + top;
  return { x: l + 1, y: t, t, q, pp, w: l + 1 + q + r + 1, h: t + pp + p.db + 1 };
}

/** A paper outline's ring: the image is sliced and drawn ONLY past the box (its sides and its foot; nothing above it and
 *  nothing over it), so the box's own ground stays its own, and over the box's one edge pixel, which keeps no line
 *  (`--wash-paper-reach`, the outset; `--wash-paper-band`, the widths, one pixel deeper; `--wash-paper-slice`, the
 *  slice in the image's px, as deep as the widths). The head band `t` lies in the top corners (the image is drawn at a
 *  fixed size and its middle slices repeat; the top edge between the corners is cut out of the image). */
// With a top band (`dt`, the head band): the paper's top width is the page's own (the rows the dark covers; siteWash.css
// sets it), `--wash-paper-sides` its other three; the dark's image takes the same slice, all of its top slice over the
// bar's layer and its head band above it (`--wash-dark-band`, `--wash-dark-reach`), and no foot; `--wash-dark-clip`, its
// farthest reach, one length (the card's clip margin, which takes no calc in this browser).
// With a wandering foot (`foot`, unit C2): the dark's own slice, its top slice stretched over the bar and its foot's band
// (`above` + `below` rows) drawn at its own px; at the desk the card's paper's sides begin at the card's own top under the whole bar (unit C3: the dark's image
// carries no paper; src/styles/siteWash.css), the layer reaching `below` px under the bar's foot (`--wash-dark-below`)
// and the bar keeps `room` px over what follows it (`--wash-dark-room`); without one, the dark's slice is the paper's and
// its layer ends 4 px under the bar's foot, as before.
// THE TURNED BAND'S SLICES (EDGES 1): the ramps that turn the foot inward at the band's ends lie in the first and the last `ends` px of the
// middle slice, which repeats, so at every joint of two tiles the foot was bare, at one place whatever the noise. A turned band's corners are
// `ends` px deeper (`--wash-dark-slice-in`, `--wash-dark-band-in`), so its ramps are drawn once, at its ends, and its tile holds noise alone,
// stitched to the narrower tile (src/lib/edgeSeeds.js). The first band keeps its slices.
const ring = (l, r, b, t, dt = null, foot = null) => `--wash-paper-slice: ${t} ${r + 1} ${b + 1} ${l + 1}; --wash-paper-band: ${t}px ${r + 1}px ${b + 1}px ${l + 1}px; `
  + `--wash-paper-reach: 0 ${r}px ${b}px ${l}px;`
  + (dt === null ? '' : ` --wash-paper-sides: ${r + 1}px ${b + 1}px ${l + 1}px; --wash-dark-band: ${foot ? `calc(100% - ${foot.above + foot.below}px)` : '100%'} ${r + 1}px ${foot ? foot.above + foot.below : 0}${foot ? 'px' : ''} ${l + 1}px; --wash-dark-reach: ${dt}px ${r}px 0 ${l}px; --wash-dark-clip: ${Math.max(l, r, dt)}px;`
    + ` --wash-dark-slice: ${foot ? `${t} ${r + 1} ${foot.above + foot.below} ${l + 1}` : `${t} ${r + 1} ${b + 1} ${l + 1}`}; --wash-dark-below: ${foot ? foot.below : 4}px; --wash-dark-room: ${foot ? foot.room : 0}px;`
    + (foot ? ` --wash-dark-slice-in: ${t} ${r + 1 + foot.ends} ${foot.above + foot.below} ${l + 1 + foot.ends}; --wash-dark-band-in: calc(100% - ${foot.above + foot.below}px) ${r + 1 + foot.ends}px ${foot.above + foot.below}px ${l + 1 + foot.ends}px;` : ''));

/** The outline of one name: its parameters, both masks, and the stylesheet the product imports. */
export function outline(name) {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(name)) throw new Error('wash name must be lower-case letters, digits and dashes: ' + name);
  const own = SETTINGS[name];
  const p = params(name);
  // the phone's outline: same seed, the head and foot bands shortened (the side bands lie beyond the screen; a paper
  // outline's sides are flat paper there, so its side bands are none)
  const ph = own?.phone || null;
  const pp = { ...p, dt: Math.min(96, Math.round(p.dt * 0.8)), db: Math.round(p.db * 0.8), ...(own?.paper && { dl: 0, dr: 0 }),
    ...(ph && { dl: ph.side, dr: ph.side, amp: ph.amp, fx: ph.f, fy: ph.f }) };
  const prop = own?.paper ? '--wash-paper' : '--wash-mask';
  const flood = own?.paper || '#fff';
  // the dark's wandering foot at the desk (unit C2): its noise the footer strip's frequencies and octaves, its own seed
  const sp = own?.darkFoot ? params(own.darkFoot.noise) : null;
  const foot = own?.darkFoot ? { ...own.darkFoot, fx: sp.fx, fy: sp.fy, oct: sp.oct, seed: fnv(own.darkFoot.seed) % 100000 } : null;
  // (with it, the paper's sides begin `above` rows higher (`pt`, the foot band's top: unit C3, where the dark's image keeps
  // no paper) and the image is as many rows shorter, the noise's tile where it was: the paper's repeated side slice stays
  // one whole period of the noise, and the bar's head is not moved)
  const deskBox0 = own?.cells ? boxOf(p, p.dl, p.dr, own.cells.desk, own.top) : null;
  const deskBox = deskBox0 && foot ? { ...deskBox0, pt: deskBox0.t - foot.above, h: deskBox0.h - foot.above } : deskBox0;
  // AT A PHONE TOO (CURES LOOK 1, unit (9); the twenty-first chair's X-8 point 6 (9)): the made draft's dark bar takes the edge it
  // has at the desk, by the same recipe: the wandering foot, its paper's sides begun at the foot band's top, and the turn
  const phoneBox0 = own?.cells ? boxOf(pp, own.reach, own.reach, own.cells.phone, own.top) : null;
  const phoneBox = phoneBox0 && foot ? { ...phoneBox0, pt: phoneBox0.t - foot.above, h: phoneBox0.h - foot.above } : phoneBox0;
  const desk = `url("data:image/svg+xml,${encodeURIComponent(svg(p, flood, deskBox))}")`;
  const phone = `url("data:image/svg+xml,${encodeURIComponent(svg(pp, flood, phoneBox))}")`;
  // the sheet's top band, dark (ONE SHEET, ONE OUTLINE): the same outline and noise, its top slice alone
  // (the turn along the sides at the desk alone: the phone reads right as it stands, T-52 point 2 (ab))
  const darkOf = (q, bx, desk) => (own?.dark ? `\n  --wash-dark: url("data:image/svg+xml,${encodeURIComponent(svg(q, flood, bx, { tone: own.dark, blend: own.blend, ...(desk && own.turn && { turn: own.turn }), ...(desk && foot && { foot }) }))}");` : '');
  const top = (q, bx) => (own?.top ? (bx.pt ?? bx.t) : (own?.cells ? q.dt : 0));
  const pos = PHONE_POS[name];
  const sel = `.page-wash[data-wash="${name}"]`;
  // the outlines of the rows written into this page's file (`of`): a box's bands and its two images, the near side bare
  const boxes = Object.entries(SETTINGS).filter(([, c]) => c.of === name || c.every).map(([n, c]) => {
    // the landing's fog: its images alone, no bands of a box
    if (c.fog) return fogVars(c.fog);
    // the landing's sheets: their outlines alone
    if (c.sheets) return sheetVars(c, p);
    // the pages' strips of edge: their images alone
    if (c.strips) return `\n  --paper-strip-len: ${PAPER_STRIP.length}px;` + c.strips.map((side) => `\n  --paper-strip-${side}: url("data:image/svg+xml,${encodeURIComponent(paperStripSvg(`page:strip:${side}`, side))}");`).join('');
    const b = params(n);
    // the footer's strip's mask: its head band alone
    if (c.strip) return `\n  --wash-strip-dt: ${b.dt}px;\n  --wash-strip: url("data:image/svg+xml,${encodeURIComponent(svg(b))}");`;
    const img = (q) => `url("data:image/svg+xml,${encodeURIComponent(svg(q, c.paper))}")`;
    return `\n  --wash-box-dl: ${b.dl}px; --wash-box-dr: ${b.dr}px; --wash-box-dt: ${b.dt}px; --wash-box-db: ${b.db}px;`
      + `\n  --wash-box-l: ${img({ ...b, dr: 0 })};\n  --wash-box-r: ${img({ ...b, dl: 0 })};`;
  }).join('');
  const css = `/* GENERATED by scripts/generate-wash-outlines.mjs from WASH_NAMES (src/config/pageBackgrounds.js). Never typed:\n`
    + `   run the script; \`--check\` fails on drift (tests/build/washOutlines.test.js). Imported by the page that stands on it.\n`
    + `   wash-${name}: page seed ${p.seed} (FNV-1a of "${name}:wash"), sides ${p.dl}/${p.dr}, head ${p.dt}, foot ${p.db}, freq ${p.fx} ${p.fy}; ${own ? `its own settings, ${own.paper ? 'the paper itself' : 'a mask'}` : 'final settings A'} */\n`
    + `${sel} {\n  --wash-dl: ${p.dl}px; --wash-dr: ${p.dr}px; --wash-dt: ${p.dt}px; --wash-db: ${p.db}px;\n`
    + `  ${prop}: ${desk};${own?.paper ? `\n  ${ring(p.dl, p.dr, p.db, top(p, deskBox), own.top ? p.dt : null, foot)}` : ''}${darkOf(p, deskBox, true)}${boxes}\n}\n`
    + `@media (max-width: 600px) {\n  ${sel} { ${own?.paper ? `--wash-dl: ${own.reach}px; --wash-dr: ${own.reach}px; ` : ''}${ph ? `--wash-dl: ${pp.dl}px; --wash-dr: ${pp.dr}px; ` : ''}--wash-dt: ${pp.dt}px; --wash-db: ${pp.db}px;\n`
    + `    ${prop}: ${phone};${pos ? ` --wash-phone-pos: ${pos};` : ''}${own?.paper ? `\n    ${ring(own.reach, own.reach, pp.db, top(pp, phoneBox), own.top ? pp.dt : null, foot)}` : ''}${darkOf(pp, phoneBox, true).replace('\n  ', '\n    ')} }\n`
    + `}\n`;
  return { name, params: p, phone: pp, desk, phoneMask: phone, css };
}

export const fileOf = (name) => join(OUT_DIR, `wash-${name}.css`);

// THE POP-UPS' STRIPS (PAPER 3, unit (4)): a pop-up stands outside every page's wash, so the pages' four strips of edge
// are written once more into a file of their own, `.paper-pop`'s, imported by src/styles/paperPop.css (each pop-up's
// own lazy module loads it). The same four images, from the same keys, as every page's file carries.
export const POP_FILE = join(ROOT, 'src/styles/paperPopStrips.css');
export function popStrips() {
  const { strips } = SETTINGS['paper-strips'];
  return `/* GENERATED by scripts/generate-wash-outlines.mjs: the pages' four strips of edge, for the pop-ups (src/styles/paperPop.css).\n`
    + `   Never typed: run the script; \`--check\` fails on drift (tests/build/washOutlines.test.js). */\n`
    + `.paper-pop, .sf-home-phone {\n  --paper-strip-len: ${PAPER_STRIP.length}px;`
    + strips.map((side) => `\n  --paper-strip-${side}: url("data:image/svg+xml,${encodeURIComponent(paperStripSvg(`page:strip:${side}`, side))}");`).join('')
    + `\n}\n`;
}

// THE RIBBON'S HEAD WHERE A PAGE HAS NO PAPER (the owner, 2026-12-25): the same mask from the same settings, its own seed, for the
// footer of a page with no outline file of its own (src/styles/footerStrip.css imports it).
export const STRIP_FILE = join(ROOT, 'src/styles/footerStripMask.css');
export function footerStrip() {
  const b = params('strip');
  return `/* GENERATED by scripts/generate-wash-outlines.mjs: the ribbon's torn head, for a page with no paper (src/styles/footerStrip.css).\n`
    + `   Never typed: run the script; \`--check\` fails on drift (tests/build/washOutlines.test.js). */\n`
    + `.page-strip {\n  --wash-strip-dt: ${b.dt}px;\n  --wash-strip: url("data:image/svg+xml,${encodeURIComponent(svg(b))}");\n}\n`;
}

/** Every drift between the files on disk and what this script writes, as sentences; [] when none. */
export function drift(names = WASH_NAMES) {
  const out = [];
  for (const n of names) {
    const f = fileOf(n);
    if (!existsSync(f)) { out.push(`missing: src/styles/wash/wash-${n}.css`); continue; }
    if (readFileSync(f, 'utf8') !== outline(n).css) out.push(`not the generator's own: src/styles/wash/wash-${n}.css`);
  }
  if (existsSync(OUT_DIR)) {
    for (const f of readdirSync(OUT_DIR)) {
      const m = /^wash-(.+)\.css$/.exec(f);
      if (!m || !names.includes(m[1])) out.push(`not a listed name: src/styles/wash/${f}`);
    }
  }
  if (!existsSync(POP_FILE)) out.push('missing: src/styles/paperPopStrips.css');
  else if (readFileSync(POP_FILE, 'utf8') !== popStrips()) out.push("not the generator's own: src/styles/paperPopStrips.css");
  if (!existsSync(STRIP_FILE)) out.push('missing: src/styles/footerStripMask.css');
  else if (readFileSync(STRIP_FILE, 'utf8') !== footerStrip()) out.push("not the generator's own: src/styles/footerStripMask.css");
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (process.argv.includes('--check')) {
    const d = drift();
    if (d.length) { console.error(`[wash outlines] ${d.length} drift(s); run node scripts/generate-wash-outlines.mjs:\n  ${d.join('\n  ')}`); process.exit(1); }
    console.log(`[wash outlines] OK: ${WASH_NAMES.length} outline(s) are the generator's own (${WASH_NAMES.join(', ')})`);
  } else {
    mkdirSync(OUT_DIR, { recursive: true });
    for (const f of readdirSync(OUT_DIR)) {
      const m = /^wash-(.+)\.css$/.exec(f);
      if (m && !WASH_NAMES.includes(m[1])) unlinkSync(join(OUT_DIR, f));
    }
    for (const n of WASH_NAMES) {
      const o = outline(n);
      writeFileSync(fileOf(n), o.css);
      console.log(`wrote src/styles/wash/wash-${n}.css (seed ${o.params.seed}, sides ${o.params.dl}/${o.params.dr}, head ${o.params.dt}, foot ${o.params.db})`);
    }
    writeFileSync(POP_FILE, popStrips());
    console.log('wrote src/styles/paperPopStrips.css (the four strips for the pop-ups and for the home page\'s paper on a phone)');
    writeFileSync(STRIP_FILE, footerStrip());
    console.log('wrote src/styles/footerStripMask.css (the ribbon\'s head for a page with no paper)');
  }
}
