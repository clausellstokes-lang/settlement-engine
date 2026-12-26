/**
 * components/nav/arrowGeometry.js: THE PAINTED ARROW, AS NUMBERS.
 *
 * THE OWNER'S ORDERS (2026-09-16): "Replace the arrow ribbon entirely with the following
 * image however appropriate. This is the arrow we were trying and failing to create, so I
 * created it. I do not want you to emulate it. I want some copy/cut/cropped/pasted version
 * of this arrow as the header/ribbon of the entire website." And: "The top of the wooden
 * shaft (not the top feather) is where the page starts, so cut off that top feather."
 *
 * So the header is the owner's painting, cut once into a levelled STRIP (2133x182, row 0 is
 * the top of the wooden shaft) and a plain-wood FILLER tile (372x70) cut from the same
 * painting's own ink-free gaps. Nothing here draws an arrow. This module only says where
 * the painting's parts are and how the strip is laid across a page of a given width.
 *
 * Every coordinate below is a STRIP pixel, half-open [x0, x1), and every one was measured
 * from the shipped file's decoded pixels (tests/build/arrowHeaderAssets.test.js re-measures
 * them, so a re-cut of the art reds instead of mislinking a painted word).
 *
 * TWO COMPOSITIONS.
 *   - FULL (viewport 1024 px and wider): nock, feather, logo plate, the six painted words,
 *     the blank brass plate and the arrowhead, in one row across the page.
 *   - COMPACT (narrower): the brand crop (nock, feather, logo plate, first binding), a
 *     stretch of plain wood, and the tail crop (blank plate, right binding, arrowhead). The
 *     painted words leave the header and the bottom bar carries the destinations.
 *
 * HOW A WIDER PAGE IS FILLED. The painting is never stretched. It is cut at columns of plain
 * wood (CUTS) and the gap opened at each cut (a SLOT) is filled with the filler tile. Each
 * slot's filler is painted OPAQUE first, spanning the slot plus its cut's crossfade width
 * (`fe`, FE unless the cut says otherwise) on both sides, and the two painted segments beside
 * it fade to transparent across those overlaps. Two layers that BOTH fade across one zone dip
 * in opacity and show the page through as grey bands (the kit's canvas prototype showed it),
 * so only the painted segments fade. A cut therefore needs `fe` columns of plain, ink-free
 * wood on BOTH sides, and every cut below sits inside a measured WOOD_RUN with that margin.
 * At a slot width of zero the construction reproduces the uncut painting exactly. The
 * painting darkens toward the arrowhead while the filler is one tone, so each slot's filler
 * is toned to the painted wood beside its cut (SLOT_TONE).
 *
 * THE PLATE IS CENTRED IN ITS BAND, BY COMPOSITION (owner, 2026-11-09: "Centring it horizontally
 * ..."; the chair's method ruling, 2026-11-09: the painting stays byte-identical and the plate moves
 * the way the slots already move wood). The painting set the blank plate [1623, 1877) between
 * binding 7's right edge (1566) and the arrowhead's binding (1889): 57 columns of plain wood on
 * its left, 12 columns on its right, its centre 22.5 columns toward the head. So the
 * plate's band is re-composed at EVERY width, the uncut one included: PLATE_SHIFT columns of the
 * plain run before the plate are DROPPED at the stretch cut (the next range starts PLATE_SHIFT
 * columns on, joined by the cut's own crossfade over its filler), and PLATE_SHIFT columns of
 * filler are ADDED at a FIXED join in the gap after it (SHADED_GAP), toned to the plate's lit wood. The page width
 * is unchanged (one drop, one fill of the same width), and the plate sits 35 columns from binding
 * 7 and 34 from the arrowhead's binding. Above S_MAX the plate's one part of the extra width is
 * split in two halves, one at each of its joins, so it stays centred as the band grows.
 *
 * THE SIX SECTIONS ARE EQUAL (owner, 2026-11-08: "The spacing between the sections
 * ( represented by the banded thread red) are not equally spaced and scales as such can you
 * do that for me?"). A section is the shaft between two consecutive red bindings, 1 to 7,
 * each holding one painted word; the painting's own six are 131 or 132 columns, Compendium's
 * 160 (since 2026-12-23; they ran from 121 to 160 before). From
 * the width where the painting reaches S_MAX, the sections' share of every added page pixel
 * WATER-FILLS: it goes to the narrowest section(s) until they reach the next one, so the six
 * are as equal as the width allows (no section can shrink: the painting is never stretched or
 * cut inside ink). From the catch-up width (all six at Compendium's painted 160 columns) they
 * are EQUAL and grow together. Each section's two slots take half of its section's wood, and
 * a section's slots stay at zero width (the uncut painting, exactly) until it needs wood. The
 * blank plate's slot takes one part in seven of the extra throughout (it grows like one
 * section). The scale never passes S_MAX and never jumps (the chair's ruling, 2026-11-08).
 *
 * THE FEATHER HIDES ON SCROLL (owner, 2026-09-17): "once we start scrolling, the feather in
 * the arrow turns completely transparent, only to reappear fully if they scroll to the very
 * top." The feather is the strip's columns [0, FEATHER_X1) below the shaft band; the
 * arrowhead's lower barb is not the feather and stays (featherShown, FEATHER_FROM).
 *
 * SCALE (s = CSS px per strip px). JS rather than clamp()/vw: 100vw includes a classic
 * scrollbar, CSS round() is newer than the build target, and the slot and hit mapping is
 * piecewise. The painted extent always ends exactly at the page's clientWidth.
 *
 * Pure: no React, no window, no document. JSDoc-typed.
 *
 * @enforced-by tests/components/arrowGeometry.test.js
 * @enforced-by tests/build/arrowHeaderAssets.test.js
 */

/** The shipped strip, a root-absolute public URL (never a Vite import: it would inline). */
export const ARROW_STRIP_SRC = '/brand/arrow/arrow-strip.webp';
/** The shipped plain-wood filler tile. */
export const ARROW_FILLER_SRC = '/brand/arrow/arrow-filler.webp';
/** Both by night: ebony, gold letters, blue twine, the same outline to the pixel (scripts/derive-night-arrow.mjs). */
export const ARROW_STRIP_NIGHT_SRC = '/brand/arrow/arrow-strip-night.webp';
export const ARROW_FILLER_NIGHT_SRC = '/brand/arrow/arrow-filler-night.webp';

/** Strip canvas, in strip px. */
export const STRIP_W = 2133;
export const STRIP_H = 182;

/**
 * THE SHAFT BAND: rows [0, 68). The wood ends in one straight line, solid through row 65 and
 * clear from row 66 (the owner, 2026-12-26; it wandered over rows 66 to 72 before), and each
 * twine hangs a little lower. The header box is this band; everything below it is overhang.
 */
export const BAND_H = 68;

/**
 * THE HANG: rows [68, 178). The feather's last row with alpha of 8 or more is 177, so this
 * covers the whole feather, the barb and the shaft's lower edge.
 */
export const HANG_H = 110;

/** The arrowhead's lower barb: alpha of 8 or more ends at row 107, so rows [68, 108). */
export const BARB_HANG_H = 40;

/**
 * THE SEAM BETWEEN THE TWO PAINTED LAYERS. The header draws the band and a sticky layer under
 * it draws the overhang, and the two are separate composited layers. Butted at the band's own
 * bottom row, their clip edges fall between device pixels at fractional device pixel ratios
 * and a row of page ground shows through: measured in Chromium at 1.5 (and, fainter, at 1.25)
 * as a light hairline across the whole arrow, the seam metric's row difference against one
 * unclipped image of the strip reading 85 on the boundary rows against 3 elsewhere. Snapping
 * the band to device pixels did not cure it (layout rounds lengths to 1/64 px first).
 *
 * So the layers OVERLAP, inside the shaft's opaque body: the band draws rows [0, SEAM_BAND_TO)
 * and the hang draws rows [SEAM_HANG_FROM, the end), both at the same page position. On rows
 * 55 to 62 the strip is opaque from the nock to the socket (tests/build/arrowHeaderAssets.test.js
 * pins where it is not: the nock's tip, the socket's notch and the arrowhead's point), so the
 * two layers paint identical opaque wood over each other and each layer's fractional clip row
 * lies over the other's full coverage. The eight rows are at least 2 CSS px at the smallest
 * scale, and the band's lower edge (rows 63 to 72) is drawn once, by the hang.
 * The header BOX is still the full band, BAND_H: every sticky offset reads that.
 */
export const SEAM_HANG_FROM = 55;
export const SEAM_BAND_TO = 63;

/**
 * Row 0 (the page's first row) is opaque wood, alpha 250 or more, across these runs. The
 * gap between them, [1947, 1986), is the painted notch where the arrowhead's upper barb
 * leaves the socket: anti-aliased at its sides and fully transparent across [1956, 1985),
 * by the painting.
 * @type {ReadonlyArray<Readonly<{ x0: number, x1: number }>>}
 */
export const ROW0_OPAQUE = /* @__PURE__ */ Object.freeze([
  /* @__PURE__ */ Object.freeze({ x0: 60, x1: 1947 }),
  /* @__PURE__ */ Object.freeze({ x0: 1986, x1: 2061 }),
]);

/**
 * The filler tile, in strip px (rows [0, 70) of the shaft, opaque through row 62). The
 * chair's re-cut (2026-09-17): the eleven plain-wood runs in painting order, then again in a
 * different order, mirrored, without the bright knot beside binding 7, each row's lighting
 * matched and the column brightness flattened, so it wraps seamlessly and no knot repeats.
 */
export const FILLER_W = 372;
export const FILLER_H = 70;

/** The crossfade width on each side of a cut, in strip px (a cut may name its own `fe`). */
export const FE = 10;

/** The largest scale the arrow takes while there is room to insert wood. */
export const S_MAX = 0.6;

/**
 * The smallest scale at which the painted words stay legible (capitals about 10 CSS px).
 * It sets the switch: 2133 x 0.48 = 1023.8.
 */
export const WORD_FLOOR = 0.48;

/** The viewport width (useIsMobile's breakpoint) from which the FULL arrow shows. */
export const FULL_MIN_VIEWPORT = 1024;

/** Landscape phones: the compact arrow is also capped at this scale. */
export const SHORT_CAP = 0.36;
/** The media query that marks a short (landscape phone) viewport. */
export const SHORT_QUERY = '(max-height: 480px)';

/** The compact arrow's slot is never narrower than this many strip px (times s). */
export const COMPACT_MIN_SLOT = 40;

/**
 * @typedef {{ x0: number, x1: number }} Span
 * @typedef {{ x0: number, x1: number, y0: number, y1: number }} Box
 */

/**
 * The red cord bindings, measured as the columns with four or more dark shaft pixels around
 * each crimson core. The last one is the arrowhead's binding.
 *
 * EACH HAS A THICKNESS OF ITS OWN, AND THEY STAND EVENLY (owner, 2026-12-23: "The threads in the
 * arrow, please give them relatively different thicknesses (still evenly spaced out) to make it
 * feel more handmade."). Bindings 1 to 7 are 27 to 42 columns wide (32 to 36 before): the same
 * turns, wound of a finer or a fuller thread. The wood between two of them is 131 or 132
 * columns; Compendium's, the longest word, 160.
 * @type {ReadonlyArray<Readonly<Span>>}
 */
export const BINDINGS = /* @__PURE__ */ Object.freeze([
  /* @__PURE__ */ Object.freeze({ x0: 512, x1: 542 }),
  /* @__PURE__ */ Object.freeze({ x0: 673, x1: 713 }),
  /* @__PURE__ */ Object.freeze({ x0: 844, x1: 877 }),
  /* @__PURE__ */ Object.freeze({ x0: 1009, x1: 1036 }),
  /* @__PURE__ */ Object.freeze({ x0: 1196, x1: 1238 }),
  /* @__PURE__ */ Object.freeze({ x0: 1369, x1: 1398 }),
  /* @__PURE__ */ Object.freeze({ x0: 1530, x1: 1566 }),
  /* @__PURE__ */ Object.freeze({ x0: 1889, x1: 1958 }),
]);

/**
 * Plain, ink-free wood along the shaft: maximal runs of columns with no cord pixel and at
 * most one dark pixel (a grain fleck) in rows 4 to 62, where dark means under half the
 * row's median luminance across the shaft. Read off the shipped strip.
 * @type {ReadonlyArray<Readonly<Span>>}
 */
export const WOOD_RUNS = /* @__PURE__ */ Object.freeze([
  // Read again on 2026-12-23, when the bindings got their own thicknesses (BINDINGS) and the wood
  // between two of them moved whole, its word in the middle.
  /* @__PURE__ */ Object.freeze({ x0: 543, x1: 576 }),
  /* @__PURE__ */ Object.freeze({ x0: 640, x1: 673 }),
  /* @__PURE__ */ Object.freeze({ x0: 713, x1: 736 }),
  /* @__PURE__ */ Object.freeze({ x0: 821, x1: 844 }),
  /* @__PURE__ */ Object.freeze({ x0: 877, x1: 907 }),
  /* @__PURE__ */ Object.freeze({ x0: 979, x1: 1009 }),
  // Compendium's two gaps, 10 and 11 columns wide: narrower than 2 x FE, so each takes a cut
  // with a 5-column crossfade (COMPENDIUM_FE).
  /* @__PURE__ */ Object.freeze({ x0: 1036, x1: 1046 }),
  /* @__PURE__ */ Object.freeze({ x0: 1185, x1: 1196 }),
  /* @__PURE__ */ Object.freeze({ x0: 1238, x1: 1260 }),
  /* @__PURE__ */ Object.freeze({ x0: 1346, x1: 1369 }),
  /* @__PURE__ */ Object.freeze({ x0: 1398, x1: 1429 }),
  /* @__PURE__ */ Object.freeze({ x0: 1499, x1: 1530 }),
  // Binding 7 to the blank plate (the run's last six columns carry the plate's one-pixel tip).
  /* @__PURE__ */ Object.freeze({ x0: 1566, x1: 1629 }),
]);

/**
 * Compendium's crossfade width: its two plain-wood gaps are 10 and 11 columns, so a cut in
 * each has exactly 5 columns of wood on both sides (about 3 CSS px at S_MAX).
 */
export const COMPENDIUM_FE = 5;

/** The columns the plate's re-composition moves it left by: dropped before it, filled after it. */
export const PLATE_SHIFT = 22;

/**
 * THE GAP between the plate's right tip (its outline ends at column 1876) and the arrowhead's
 * binding: columns [1877, 1885). The name is from the painting as it was first cut, when the
 * binding's shade lay on this wood. Since 2026-12-23 (the owner: the off-colour band behind the
 * sign-in plate goes) it is LIT wood: plain by the shaft's own light (at most one dark pixel a
 * column, no cord), in the light of the wood before the plate (SLOT_TONE). The plain wood runs
 * on to column 1886 and the binding's edge starts at 1887. The plate's fixed fill joins the
 * painting in the gap's middle with a 4-column crossfade (PLATE_FILL_FE) on each side.
 */
export const SHADED_GAP = /* @__PURE__ */ Object.freeze({ x0: 1877, x1: 1885 });

/** The plate's fixed fill's crossfade width: half the gap (SHADED_GAP). */
export const PLATE_FILL_FE = 4;

/**
 * THE CUT TABLE (full arrow). Each cut is a column of plain wood with `fe` columns of plain
 * wood on both sides (the crossfade width there). Two per painted word beside its bindings,
 * one before and one after the lettering, so a word's hit region widens by its own slots;
 * Compendium's two sit in its narrow gaps at COMPENDIUM_FE. The other ten are the columns the
 * kit's canvas prototype rendered seamlessly.
 *
 * THE PLATE'S TWO JOINS (2026-11-09; the plate's one cut was 1596 until then). 1586, in the
 * middle of the run [1566, 1629), DROPS PLATE_SHIFT columns: the next range starts at 1608, and
 * the crossfade shows [1586, 1596) from the left and [1598, 1608) from the right, all plain wood,
 * fifteen columns clear of the plate's tip. 1881, in the middle of SHADED_GAP, adds a FIXED
 * PLATE_SHIFT columns of filler (times s) at every width. Each takes half the plate's part.
 * @type {ReadonlyArray<Readonly<{ x: number, fe: number, drop?: number, fixed?: number }>>}
 */
export const CUTS = /* @__PURE__ */ Object.freeze([
  ...[558, 657, 724, 834, 892, 993, 1041, 1190, 1249, 1358, 1413, 1516].map((x) => Object.freeze({
    x, fe: x === 1041 || x === 1190 ? COMPENDIUM_FE : FE,
  })),
  /* @__PURE__ */ Object.freeze({ x: 1586, fe: FE, drop: PLATE_SHIFT }),
  /* @__PURE__ */ Object.freeze({ x: 1881, fe: PLATE_FILL_FE, fixed: PLATE_SHIFT }),
]);

/** The plate's two joins alone: the composition below S_MAX, where no other slot opens. */
const PLATE_CUTS = CUTS.slice(-2);

/**
 * SLOT_TONE: the CSS brightness each slot's filler takes, keyed by cut column. The painting
 * darkens toward the arrowhead while the filler is one tone, so an untoned slot reads as a
 * pale patch before the blank plate. Each value is the painted plain wood's mean luma
 * (band rows 6 to 59, across the wood run holding the cut) over the filler tile's median
 * luma: the chair's measurement, re-measured on the shipped pixels by
 * tests/build/arrowHeaderAssets.test.js to within 0.02, so a re-cut of either image reds.
 * The compact arrow's one slot takes its left cut's tone at its left end and its right cut's
 * tone at its right end.
 * @type {Readonly<Record<number, number>>}
 */
export const SLOT_TONE = /* @__PURE__ */ Object.freeze({
  558: 1.034, 657: 1.033, 724: 1.035, 834: 1.016, 892: 1.022, 993: 1.020, 1041: 1.043,
  1190: 0.954, 1249: 0.981, 1358: 0.964, 1413: 0.961, 1516: 0.909,
  // The plate's joins: both sides of the drop are the run [1566, 1629), the fixed fill stands in
  // the gap [1877, 1885). Since 2026-12-23 the wood round the plate has one light on both sides
  // of it (the owner: "can you remove that off color band behind the sign in plaque"), so one
  // tone serves them all; the painter's shade in the gap (0.526) had shown the fill as a band.
  1586: 0.857, 1608: 0.857, 1881: 0.857,
  // The compact arrow's tail crop still starts at 1596, in the same run.
  1596: 0.857,
});

/**
 * THE COMPACT JOIN. The brand crop ends at column 558 and the tail crop starts at column
 * 1596, both inside wood runs with FE of margin. (A join at column 511, right against the
 * first binding, has five columns of wood to its left and none to its right, so the brand
 * crop carries the first binding and 10 columns of wood.)
 */
export const COMPACT_JOIN = /* @__PURE__ */ Object.freeze({ left: 558, right: 1596 });

/** The compact arrow's natural width, strip px (the two crops without a slot). */
export const COMPACT_W = COMPACT_JOIN.left + (STRIP_W - COMPACT_JOIN.right);

/** The home control: the nock, feather and logo plate, up to the first binding. */
export const HOME = /* @__PURE__ */ Object.freeze({ x0: 0, x1: 512 });

/** The logo plate inside HOME, ornament tip to ornament tip (the home control's hover glow). */
export const LOGO_PLATE = /* @__PURE__ */ Object.freeze({ x0: 128, x1: 505 });

/**
 * THE HOVER GLOW's box: a word's lettering widened by GLOW_PAD columns on each side (still
 * inside its region, and clipped at a cut: glowSpan), or a plate, over band rows GLOW_ROWS.
 */
export const GLOW_PAD = 10;
export const GLOW_ROWS = /* @__PURE__ */ Object.freeze({ top: 4, bottom: 64 });

/**
 * THE FEATHER. Its hanging pixels lie in columns [19, 464) and reach row 177; from column 475
 * to the barb, nothing below row 68 carries more than the shaft's own anti-aliased edge,
 * which is clear (alpha 0) past row 68 from column 480. So the feather's layer is columns
 * [0, FEATHER_X1) below the band, and the always-drawn hang is everything else.
 */
export const FEATHER_X1 = 480;

/**
 * The feather's layer starts FEATHER_FROM rows down, OVERLAPPING the always-drawn hang's rows
 * [FEATHER_FROM, BAND_H) over the feather's columns, so no row of page ground shows between
 * the two layers while both are shown. It fades in across its first FEATHER_RAMP rows and is
 * whole for the rest of the overlap: the hang's mask edge at BAND_H lands up to a device
 * pixel early (measured in Chromium at 390 px and a device pixel ratio of 3, where a feather
 * still fading at that edge let a light line of page ground through), and four whole rows
 * are more than a device pixel at the smallest scale. Eight rows of overlap are at least
 * 2 CSS px there.
 */
export const FEATHER_FROM = 60;
export const FEATHER_RAMP = 4;

/**
 * The feather shows only while the page is at its very top: scrollY under 1 px (sub-pixel
 * positions count as the top). Anything else, a NaN included, hides it only when it is at
 * least 1 px down.
 * @param {number} scrollY
 * @returns {boolean}
 */
export const featherShown = (scrollY) => !(scrollY >= 1);

/**
 * NAV_HIT: each painted word's control, keyed by its NAV id, from the edge of one binding to
 * the edge of the next. tests/components/arrowGeometry.test.js holds the keys to NAV's ids
 * in NAV's order, so a relabel or reorder in lib/routes.js reds instead of mislinking.
 * @type {Readonly<Record<string, Readonly<Span>>>}
 */
export const NAV_HIT = /* @__PURE__ */ Object.freeze({
  generate: /* @__PURE__ */ Object.freeze({ x0: 542, x1: 673 }),
  settlements: /* @__PURE__ */ Object.freeze({ x0: 713, x1: 844 }),
  realm: /* @__PURE__ */ Object.freeze({ x0: 877, x1: 1009 }),
  compendium: /* @__PURE__ */ Object.freeze({ x0: 1036, x1: 1196 }),
  gallery: /* @__PURE__ */ Object.freeze({ x0: 1238, x1: 1369 }),
  'about-what-this-is': /* @__PURE__ */ Object.freeze({ x0: 1398, x1: 1530 }),
});

/**
 * THE SECTIONS' PAINTED WIDTHS, strip px: NAV_HIT's six regions, binding to binding.
 * Literals throughout this block (no reduction over NAV_HIT), so the first-paint bundle keeps
 * only what the layout reads; tests/components/arrowGeometry.test.js holds every one of them
 * to NAV_HIT and BINDINGS.
 * @type {ReadonlyArray<number>}
 */
export const SECTION_W = /* @__PURE__ */ Object.freeze([131, 131, 132, 160, 131, 132]);

/** The same widths, narrowest first: the order the water fills them in. */
export const SECTION_W_SORTED = /* @__PURE__ */ Object.freeze([131, 131, 131, 132, 132, 160]);

/** The widest painted section (Compendium): the six are equal once every one reaches it. */
export const SECTION_W_MAX = 160;

/** The mean painted section, strip px. */
export const SECTION_W_MEAN = 817 / 6;

/** The parts the extra width is laid in: one per section and one for the blank plate's slot. */
export const PARTS = 7;

/**
 * The CATCH-UP: the extra width, strip px at the scale, that lifts every section to
 * SECTION_W_MAX with the plate taking its part, PARTS x (160 - 817 / 6) = 166.83, so the six
 * are equal from (STRIP_W + EQUAL_EXTRA) x S_MAX = 1379.9 CSS px.
 */
export const EQUAL_EXTRA = PARTS * (SECTION_W_MAX - SECTION_W_MEAN);

/**
 * The water level, strip px: the width L every section below it is lifted to when `wood`
 * strip px are poured over the six painted sections, narrowest first, so that the sum of
 * max(0, L - painted) is `wood`. It is the least of the running means (wood + the j narrowest)
 * / j: the first j whose level does not reach the next section gives the smallest of them.
 * At or past the catch-up, L = mean + wood / 6.
 * @param {number} wood
 * @returns {number}
 */
export function waterLevel(wood) {
  let sum = 0;
  return Math.min(...SECTION_W_SORTED.map((w, j) => (wood + (sum += w)) / (j + 1)));
}

/**
 * The slot at each cut of the full arrow, CSS px, for one part of the extra width (`part`)
 * at scale s. The six sections' share (six parts) water-fills to the level L, so a section's
 * width is max(painted, L) x s and each of its two slots takes half of what it gained; the
 * plate's two joins (in no section) take half a part each, and the fixed fill its PLATE_SHIFT
 * columns.
 * @param {number} part
 * @param {number} s
 * @returns {number[]}
 */
export function fullSlots(part, s) {
  const level = waterLevel((6 * part) / s);
  return CUTS.map(({ x, fixed = 0 }) => {
    const hit = Object.values(NAV_HIT).find((h) => x > h.x0 && x < h.x1);
    return hit ? (Math.max(0, level - hit.x1 + hit.x0) * s) / 2 : part / 2 + fixed * s;
  });
}

/**
 * NAV_WORD: the painted lettering inside each region (Forge, Library, Realm, Compendium,
 * Gallery, About), measured as the columns carrying three or more ink pixels. Forge's was
 * re-measured on the owner's repaint of 2026-12-16; the other five moved whole with their wood on
 * 2026-12-23, none by a column of its own.
 * @type {Readonly<Record<string, Readonly<Span>>>}
 */
export const NAV_WORD = /* @__PURE__ */ Object.freeze({
  generate: /* @__PURE__ */ Object.freeze({ x0: 576, x1: 640 }),
  settlements: /* @__PURE__ */ Object.freeze({ x0: 736, x1: 821 }),
  realm: /* @__PURE__ */ Object.freeze({ x0: 907, x1: 979 }),
  compendium: /* @__PURE__ */ Object.freeze({ x0: 1046, x1: 1185 }),
  gallery: /* @__PURE__ */ Object.freeze({ x0: 1260, x1: 1346 }),
  'about-what-this-is': /* @__PURE__ */ Object.freeze({ x0: 1429, x1: 1499 }),
});

/**
 * A word's hover-glow span, strip px: its lettering widened by GLOW_PAD columns on each side,
 * but never past a cut, so the glow never stretches across a slot. Only Compendium's cuts sit
 * that close (5 columns from its lettering), so only its pad is 5.
 * @param {string} id - a NAV_HIT key
 * @returns {Span}
 */
export function glowSpan(id) {
  const { x0, x1 } = NAV_WORD[id];
  const xs = CUTS.map((c) => c.x);
  return {
    x0: Math.max(x0 - GLOW_PAD, ...xs.filter((x) => x <= x0)),
    x1: Math.min(x1 + GLOW_PAD, ...xs.filter((x) => x >= x1)),
  };
}

/**
 * The lettering's rows: capitals [19, 41), descenders (the y of Library and Gallery, the p
 * of Compendium) down to row 49.
 */
export const WORD_ROWS = /* @__PURE__ */ Object.freeze({ top: 19, baseline: 41, bottom: 50 });

/**
 * THE ACTIVE PAGE HAS NO MARK ON THE SHAFT (owner, 2026-09-19: "remove that as well", under
 * "revert it back to the way before with no parchment").
 *
 * This module carried two of them in turn and now carries neither. UNDERLINE_ROW with a 2-row
 * PARCH_100 rule came first; the 2026-09-18 review found it invisible (one device pixel at the
 * smallest full-arrow scale), and PLAQUE_ROWS / PLAQUE_PAD replaced it with a ten-row
 * parchment slip at 8.49:1. The owner has since removed the whole idea: the header is the
 * painting, and parchment laid over the shaft is not part of it.
 *
 * So there is no plaque rect in the layout and no constant for one. `aria-current="page"`
 * (components/nav/ArrowHeader.jsx) is the only current-page signal the header emits. The hit
 * regions, the hover/focus glow boxes and the focus ring are unaffected — they are pointer and
 * focus affordances, not a current-page mark.
 */

/** The blank brass plate, ornament tip to ornament tip (the account's home at every width). */
export const PLATE = /* @__PURE__ */ Object.freeze({ x0: 1623, x1: 1877 });

/** The plate's flat field inside its engraved frame. */
export const PLATE_FIELD = /* @__PURE__ */ Object.freeze({ x0: 1672, x1: 1833, y0: 11, y1: 51 });

/**
 * The plate's two rivets, inside the flat field's ends.
 * @type {ReadonlyArray<Readonly<Box>>}
 */
export const PLATE_RIVETS = /* @__PURE__ */ Object.freeze([
  /* @__PURE__ */ Object.freeze({ x0: 1664, x1: 1679, y0: 25, y1: 37 }),
  /* @__PURE__ */ Object.freeze({ x0: 1829, x1: 1843, y0: 25, y1: 37 }),
]);

/**
 * THE SLIP: the parchment label's field on the plate, between the rivets and inside the
 * frame, with no engraved line or rivet under it.
 */
export const SLIP = /* @__PURE__ */ Object.freeze({ x0: 1683, x1: 1825, y0: 13, y1: 49 });

/**
 * THE SLIP'S TYPE SIZE, which is a fact about the PAINTING and so lives with the
 * painting's other numbers (it moved here from components/AccountMenu.jsx, which draws
 * the slip, so a census can execute it without mounting a React tree).
 *
 * ⛔ IT RETURNS 10 ON A PHONE, BELOW THE 12 px CHROME FLOOR, AND THAT IS A REGISTERED
 * EXCEPTION rather than an oversight (ODQ §934.26; the row is in
 * tests/components/publicChromeFloor.census.test.js, where the floor is enforced).
 *
 * The compact arrow's scale is clientWidth / 1135. MEASURED by executing layoutArrow()
 * over the shipped geometry — the slip's CONTENT box, after its 1 px border and 3 px
 * side padding:
 *
 *     cw=320  s=0.2819  font 10  32.04 x  8.15 css px
 *     cw=375  s=0.3304  font 10  38.92 x  9.89 css px
 *     cw=391  s=0.3445  font 10  40.92 x 10.40 css px
 *     cw=430  s=0.3789  font 10  45.80 x 11.64 css px
 *
 * A 12 px line at lineHeight 1 needs 12 px of HEIGHT, and the slip is under 12 px tall at
 * every one of those widths; "SIGN IN" at 12 px bold uppercase would want roughly 50 px
 * of the 38.92 available at 375. Raising the type means growing the plate, which means
 * re-cutting the owner's painting, and the header law forbids that. The word keeps the
 * painting's own size; the CONTROL is the whole plate, padded to at least 44 x 44 on a
 * phone (`padTarget`), so the target is usable even where the word is small.
 *
 * @param {number} s the layout's scale (CSS px per strip px)
 * @returns {number} CSS px
 */
export const slipFont = (s) => (s >= 0.55 ? 12 : s >= 0.4 ? 11 : 10);

/**
 * @typedef {{ x: number, y: number, w: number, h: number }} Rect
 * @typedef {{
 *   x: number, w: number, from: number, to: number,
 *   fadeL: number, fadeR: number, coreX: number, coreW: number,
 * }} Segment
 *   x and w: the element's box in CSS px, crossfade overlaps included. from and to: the strip
 *   columns that box shows. fadeL and fadeR: the CSS px of fade at each end (0 for none).
 *   coreX and coreW: the part of the box that is not a crossfade.
 * @typedef {{ x: number, w: number, slot: number, phase: number, toneL: number, toneR: number }} Filler
 *   x and w: the opaque filler's box (the slot plus its cut's fe times s on both sides). slot: the
 *   slot's own width. phase: the tile's horizontal offset in CSS px. toneL and toneR: the
 *   brightness at its left and right ends (equal on the full arrow, SLOT_TONE of its cut).
 * @typedef {{
 *   mode: 'full' | 'compact',
 *   width: number,
 *   s: number,
 *   share: number,
 *   bandPx: number,
 *   hangPx: number,
 *   barbHangPx: number,
 *   stripPx: { w: number, h: number },
 *   fillerPx: { w: number, h: number },
 *   segments: Segment[],
 *   fillers: Filler[],
 *   hits: {
 *     home: Rect,
 *     nav: Record<string, Rect>,
 *     plate: Rect,
 *     slip: Rect,
 *     glow: { home: Rect, nav: Record<string, Rect>, plate: Rect },
 *   },
 *   mapX: (x: number) => number,
 * }} ArrowLayout
 */

/**
 * The strip columns each composition shows, in order, the joins between them: the cut
 * columns on each side of each join (for its tone) and the join's crossfade width.
 * @param {'full' | 'compact'} mode
 * @param {number} share - CSS px per part (full) or the one slot's width (compact)
 * @param {number} s
 * @returns {{ ranges: Array<[number, number]>, slots: number[], joins: Array<[number, number, number]> }}
 */
function composition(mode, share, s) {
  if (mode === 'compact') {
    return {
      ranges: [[0, COMPACT_JOIN.left], [COMPACT_JOIN.right, STRIP_W]],
      slots: [share],
      joins: [[COMPACT_JOIN.left, COMPACT_JOIN.right, FE]],
    };
  }
  // Below S_MAX only the plate's two joins open: its drop and its fixed fill.
  const cuts = share > 0 ? CUTS : PLATE_CUTS;
  /** @type {Array<[number, number]>} */
  const ranges = [];
  let from = 0;
  for (const cut of cuts) {
    ranges.push([from, cut.x]);
    from = cut.x + (cut.drop ?? 0);
  }
  ranges.push([from, STRIP_W]);
  return {
    ranges,
    slots: share > 0 ? fullSlots(share, s) : cuts.map((c) => (c.fixed ?? 0) * s),
    joins: cuts.map((cut) => [cut.x, cut.x + (cut.drop ?? 0), cut.fe]),
  };
}



/**
 * The full arrow's scale and wood per part (one seventh of the extra width), from the page's
 * clientWidth: s = min(S_MAX, cw / STRIP_W) at every width (the chair's ruling, 2026-11-08), so
 * below STRIP_W x S_MAX (1279.8 px) the painting is uncut and shrinks with the page, and from
 * there the scale holds and the extra width water-fills the sections (fullSlots). The scale
 * never passes S_MAX and never jumps (the old double-share threshold dropped it 0.611 -> 0.6).
 * @param {number} cw
 * @returns {{ s: number, share: number }}
 */
export function fullScale(cw) {
  return cw < STRIP_W * S_MAX ? { s: cw / STRIP_W, share: 0 } : { s: S_MAX, share: (cw - STRIP_W * S_MAX) / PARTS };
}

/**
 * The compact arrow's scale and slot width.
 * @param {number} cw
 * @param {boolean} short - true on a short (landscape phone) viewport
 * @returns {{ s: number, share: number }}
 */
export function compactScale(cw, short) {
  const cap = short ? Math.min(S_MAX, SHORT_CAP) : S_MAX;
  const s = Math.min(cap, cw / (COMPACT_W + COMPACT_MIN_SLOT));
  return { s, share: cw - COMPACT_W * s };
}

/**
 * Lay the strip across a page.
 *
 * @param {{ clientWidth: number, full: boolean, short?: boolean }} input
 *   clientWidth: the page's clientWidth in CSS px (never 100vw). full: true from
 *   FULL_MIN_VIEWPORT. short: the SHORT_QUERY flag (read by the compact arrow only; a short
 *   desktop window keeps the full arrow's word floor).
 * @returns {ArrowLayout}
 */
export function layoutArrow({ clientWidth, full, short = false }) {
  const width = Math.max(0, Number.isFinite(clientWidth) ? clientWidth : 0);
  /** @type {'full' | 'compact'} */
  const mode = full ? 'full' : 'compact';
  const { s, share } = full ? fullScale(width) : compactScale(width, short);
  const { ranges, slots, joins } = composition(mode, share, s);

  /** @type {Segment[]} */
  const segments = [];
  /** @type {Filler[]} */
  const fillers = [];
  /** @type {number[]} the CSS x where each range's first column lands */
  const starts = [];
  let x = 0;
  ranges.forEach(([a, b], i) => {
    const feL = i > 0 ? joins[i - 1][2] : 0;
    const feR = i < ranges.length - 1 ? joins[i][2] : 0;
    const fadeL = feL * s;
    const fadeR = feR * s;
    starts.push(x);
    segments.push({
      x: x - fadeL,
      w: (b - a) * s + fadeL + fadeR,
      from: a - feL,
      to: b + feR,
      fadeL,
      fadeR,
      coreX: x,
      coreW: (b - a) * s,
    });
    x += (b - a) * s;
    if (i < ranges.length - 1) {
      const slot = slots[i];
      // A per-slot phase so neighbouring slots do not repeat the same knot at the same place.
      fillers.push({
        x: x - fadeR, w: slot + 2 * fadeR, slot, phase: ((i * 67) % FILLER_W) * s,
        toneL: SLOT_TONE[joins[i][0]], toneR: SLOT_TONE[joins[i][1]],
      });
      x += slot;
    }
  });

  /**
   * Where a strip column lands on the page: its scaled position plus every slot opened at
   * or before it. A column the composition does not show (the compact arrow's middle)
   * lands where the join begins.
   * @param {number} col
   * @returns {number}
   */
  const mapX = (col) => {
    for (let i = ranges.length - 1; i >= 0; i -= 1) {
      const [a, b] = ranges[i];
      if (col >= a) {
        if (col <= b) return starts[i] + (col - a) * s;
        // col lies past this range's end: in the compact gap, or beyond the strip.
        return i === ranges.length - 1 ? width : starts[i] + (b - a) * s;
      }
    }
    return 0;
  };

  /**
   * @param {{ x0: number, x1: number }} span
   * @param {number} y0 - strip row
   * @param {number} h - CSS px
   * @returns {Rect}
   */
  const rect = (span, y0, h) => {
    const left = mapX(span.x0);
    return { x: left, y: y0 * s, w: mapX(span.x1) - left, h };
  };

  const bandPx = BAND_H * s;
  const glowH = (GLOW_ROWS.bottom - GLOW_ROWS.top) * s;
  /** @type {Record<string, Rect>} */
  const nav = {};
  /** @type {Record<string, Rect>} */
  const glowNav = {};
  if (full) {
    for (const [id, span] of Object.entries(NAV_HIT)) nav[id] = rect(span, 0, bandPx);
    for (const id of Object.keys(NAV_WORD)) {
      // A glow clipped at a cut ends where the column before it ends, before the slot.
      const span = glowSpan(id);
      const left = mapX(span.x0);
      glowNav[id] = { x: left, y: GLOW_ROWS.top * s, w: mapX(span.x1 - 1) + s - left, h: glowH };
    }
  }

  return {
    mode,
    width,
    s,
    share,
    bandPx,
    hangPx: HANG_H * s,
    barbHangPx: BARB_HANG_H * s,
    stripPx: { w: STRIP_W * s, h: STRIP_H * s },
    fillerPx: { w: FILLER_W * s, h: FILLER_H * s },
    segments,
    fillers,
    hits: {
      home: rect(HOME, 0, bandPx),
      nav,
      plate: rect(PLATE, 0, bandPx),
      slip: rect(SLIP, SLIP.y0, (SLIP.y1 - SLIP.y0) * s),
      glow: {
        home: rect(LOGO_PLATE, GLOW_ROWS.top, glowH),
        nav: glowNav,
        plate: rect(PLATE, GLOW_ROWS.top, glowH),
      },
    },
    mapX,
  };
}

/**
 * Grow a control's box to a minimum target size: wider symmetrically (kept inside
 * [0, maxX]) and taller downward from the top of the shaft, into the transparent space
 * under the band. For coarse pointers and phones (44 x 44).
 * @param {Rect} r
 * @param {number} min - CSS px
 * @param {number} maxX - the page's width
 * @returns {Rect}
 */
export function padTarget(r, min, maxX) {
  const w = Math.min(Math.max(r.w, min), maxX);
  const left = Math.min(Math.max(0, r.x - (w - r.w) / 2), Math.max(0, maxX - w));
  return { x: left, y: r.y, w, h: Math.max(r.h, min) };
}
