/**
 * scripts/lib/bareArrow.mjs: THE HEADER'S ARROW, BARE, FOR THE CARD OF A LINK (the owner, 2026-12-26: "make it mirror the site
 * where the top has the arrow without the lettering"; a twine "at the end where the back of the fletching meets the arrow"
 * and one "right before the arrow head", and two between them that "partition the arrow into three segments").
 *
 * The same arrow as at the head of every page, cut at the top of its shaft in the same way, with its one feather below. Its
 * words and its two plates are left off, and of its twines four stay. Nothing is drawn for it. Every pixel is one of the
 * painting's own, moved:
 *   the nock with its twine   the strip's first columns, where they are;
 *   the feather   the strip's own, FEATHER.shift columns further on: in the painting the nock's twine lies over the back of it, and on the
 *     card it is to begin where that twine ends (the owner, 2026-12-26: "the back part of the feather is overlapping with the first twine");
 *   the bare shaft   the plain-wood filler, laid end to end, every second time turned round;
 *   the two twines on it   two of the strip's own, a finer and a fuller one, so that three equal lengths of wood stay free;
 *   the head with its twine   the strip's last columns.
 *
 * Pure arithmetic over two raw RGBA buffers. Pure ESM.
 */
import { NAME_PLATE, cover } from './arrowPlates.mjs';

/** The four twines in the strip: behind the feather, the two for the open shaft, the head's. `side`: how softly it joins the wood. */
export const TWINES = Object.freeze({
  back: Object.freeze({ x0: 79, x1: 123, side: 8 }),
  first: Object.freeze({ x0: 844, x1: 877, side: 7 }),
  second: Object.freeze({ x0: 1196, x1: 1238, side: 7 }),
  head: Object.freeze({ x0: 1889, x1: 1958, side: 3 }),
});
/** The last row of the shaft, the last row a twine reaches under it, how two pieces of wood overlap, and the feather's last column. */
const SHAFT = 68, TWINE_FOOT = 78, LAP = 46, FEATHER_END = 480;
/** Where the wood ends (its first clear row). */
const WOOD_FOOT = 66;
/**
 * The feather set free of the twine behind it. `twine`: the lower outline of that twine and its shadow over the feather, as points [x, y]; what lies
 * above it is no feather. `quill`: the columns where the twine hid the shadow between shaft and quill; it goes on there as it stands to the right.
 */
export const FEATHER = Object.freeze({
  shift: 31,
  twine: Object.freeze([[60, 66], [80, 69], [86, 72.6], [90, 75], [93, 77], [96, 78], [99, 76.6], [102, 73.6], [105, 72.4], [118, 72.4], [124, 73.2], [130, 73.2], [133, 71], [136, 70]].map((p) => Object.freeze(p))),
  quill: Object.freeze({ x0: 98, x1: 136, fade: 9, shadow: 70 }),
});
/** How far a twine's round foot hangs under the wood in its middle. */
const FOOT = 3.6;

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (v) => { const t = clamp(v); return t * t * (3 - 2 * t); };

/** @typedef {{ data: Uint8Array | Buffer, width: number, height: number }} Pixels  raw RGBA */

/** @param {Pixels} p @param {number} x @param {number} y @returns {number[]} */
const at = (p, x, y) => {
  if (x < 0 || y < 0 || x >= p.width || y >= p.height) return [0, 0, 0, 0];
  const i = (y * p.width + x) * 4;
  return [p.data[i], p.data[i + 1], p.data[i + 2], p.data[i + 3]];
};
const onLine = (points, x) => {
  const i = points.findIndex(([px]) => px >= x);
  if (i <= 0) return i < 0 ? points[points.length - 1][1] : points[0][1];
  const [[x0, y0], [x1, y1]] = [points[i - 1], points[i]];
  return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
};
/** One pixel of the feather alone, without the twine that lies over the back of it in the painting. */
const feather = (strip, x, y) => {
  const { twine, quill } = FEATHER, first = Math.ceil(onLine(twine, x + 0.5));
  if (x >= quill.x1 || y >= (x < quill.x0 ? first + 1 : first)) return at(strip, x, y);
  if (x < quill.x0) return [0, 0, 0, 0];
  // above the vane the shadow between shaft and quill goes on as it stands to the right; between the two, the vane's own first rows
  const p = y < quill.shadow ? at(strip, 2 * quill.x1 - x, y) : at(strip, x, 2 * first - y);
  p[3] *= smooth((x + 1 - quill.x0) / quill.fade);
  return p;
};
/** Lay one pixel over what is there. */
const over = (p, x, y, [r, g, b, a]) => {
  if (a <= 0 || x < 0 || y < 0 || x >= p.width || y >= p.height) return;
  const i = (y * p.width + x) * 4, s = a / 255, under = (p.data[i + 3] / 255) * (1 - s), all = s + under;
  [r, g, b].forEach((v, c) => { p.data[i + c] = Math.round((v * s + p.data[i + c] * under) / all); });
  p.data[i + 3] = Math.round(all * 255);
};

/**
 * The bare arrow.
 * @param {Pixels} strip   public/brand/arrow/arrow-strip.webp
 * @param {Pixels} filler  public/brand/arrow/arrow-filler.webp
 * @param {number} length  how long it is, in the strip's pixels
 * @returns {Pixels & { fields: Array<[number, number]> }}  as high as the strip, row 0 the top of the shaft; `fields` are the
 *   three free lengths of wood between the twines, first and last column
 */
export function bareArrow(strip, filler, length) {
  const out = { data: Buffer.alloc(length * strip.height * 4), width: length, height: strip.height };
  const { back, first, second, head } = TWINES;
  const headShift = length - strip.width;
  const [from, to] = [back.x1, head.x0 + headShift];
  const free = (to - from - (first.x1 - first.x0) - (second.x1 - second.x0)) / 3;
  const starts = [Math.round(from + free), Math.round(to - free) - (second.x1 - second.x0)];

  // what hangs under the shaft: the feather, from where the twine behind it ends
  for (let y = WOOD_FOOT; y < strip.height; y += 1) for (let x = 0; x < FEATHER_END; x += 1) over(out, x + FEATHER.shift, y, feather(strip, x, y));

  // the open shaft, from the middle of one twine to the middle of the last; it darkens a little towards the head, as the painting's does
  const turn = filler.width - LAP;
  const wood = (x, y) => {
    const n = Math.floor(x / turn), u = x - n * turn;
    const piece = (k, v) => at(filler, k % 2 ? filler.width - 1 - v : v, y);
    const p = piece(n, u);
    if (u >= LAP || n === 0) return p;
    const q = piece(n - 1, u + turn);
    return p.map((v, c) => mix(q[c], v, smooth(u / LAP)));
  };
  for (let x = (back.x0 + back.x1) >> 1; x < head.x0 + headShift + 30; x += 1) {
    const tone = mix(1, 0.92, smooth((x - length * 0.4) / (length * 0.5)));
    for (let y = 0; y < filler.height; y += 1) { const p = wood(x, y); over(out, x, y, [p[0] * tone, p[1] * tone, p[2] * tone, p[3]]); }
  }

  // the nock with the twine behind the feather; the plate's tip, which touches that twine, is no part of it. In the painting this twine
  // runs down into the feather: here it has a round foot of its own, as the others have
  const reach = (x) => { const t = (x + 0.5 - (back.x0 + back.x1 + 2) / 2) / ((back.x1 - back.x0 + 2) / 2); return WOOD_FOOT + (Math.abs(t) < 1 ? FOOT * Math.sqrt(1 - t * t) : 0); };
  for (let y = 0; y < WOOD_FOOT + 6; y += 1) {
    for (let x = 0; x < back.x1 + back.side; x += 1) {
      const p = at(strip, x, y);
      p[3] *= smooth((back.x1 + back.side - x - 0.5) / back.side) * (1 - cover(NAME_PLATE.rim, x, y)) * clamp(reach(x) - y);
      over(out, x, y, p);
    }
  }

  // the two twines on the open shaft
  for (const [{ x0, x1, side }, start] of [[first, starts[0]], [second, starts[1]]]) {
    const shift = start - x0;
    for (let y = 0; y < TWINE_FOOT; y += 1) {
      for (let x = x0 - side; x < x1 + side; x += 1) {
        const p = at(strip, x, y);
        p[3] *= smooth(Math.min(x - x0 + side + 0.5, x1 + side - x - 0.5) / side);
        over(out, x + shift, y, p);
      }
    }
  }

  // the head with its twine
  for (let y = 0; y < strip.height; y += 1) {
    for (let x = head.x0 - head.side; x < strip.width; x += 1) {
      const p = at(strip, x, y);
      if (y < SHAFT + 4) p[3] *= smooth((x - head.x0 + head.side + 0.5) / head.side);
      over(out, x + headShift, y, p);
    }
  }
  return { ...out, fields: [[from, starts[0]], [starts[0] + first.x1 - first.x0, starts[1]], [starts[1] + second.x1 - second.x0, to]] };
}
