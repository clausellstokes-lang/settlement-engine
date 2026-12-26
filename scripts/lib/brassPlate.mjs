/**
 * scripts/lib/brassPlate.mjs: THE ARROW'S EMPTY PLATE AS A BUTTON'S GROUND (the owner, 2026-12-26: "purchase more credits should have a button thematic to
 * our brand"). The plate that carries "Sign in" is painted empty, so nothing is taken off it. It is cut along the brass's own outer line
 * (lib/arrowPlates.mjs) in two pictures: `plate`, its two ends and between them the plain brass of both, running from one into the other, that stretches to any width, and `crest`, the
 * openwork in its middle, which never stretches and fades at both sides into the plain rim under it.
 *
 * No picture model draws anything here. Read by scripts/derive-brand-marks.mjs. Pure ESM.
 */
import { BLANK_PLATE, cover } from './arrowPlates.mjs';
import { between, brassWithin } from './namePlate.mjs';

/** The rows of the strip the plate stands on, and how many of the picture's they become: twice the button's 44. */
export const BRASS_ROWS = Object.freeze({ from: 1, to: 62, high: 88 });
/** The columns of its pieces, in strip px: the two ends, how many of each one's inmost columns the plain middle is made of, how wide that is drawn, and the openwork with its fade. */
export const BRASS_PIECES = Object.freeze({ left: [1628, 1691], right: [1812, 1877], inmost: 4, plain: 16, crest: [1688, 1816], fade: 10 });

const scale = BRASS_ROWS.high / (BRASS_ROWS.to - BRASS_ROWS.from);
const wideOf = ([a, b]) => Math.round((b - a) * scale);
/** The widths of the plate's three pieces in its picture, for the page's sheet (src/styles/brassPlate.css) and its test. */
export const BRASS_SLICES = Object.freeze({ left: wideOf(BRASS_PIECES.left), plain: wideOf([0, BRASS_PIECES.plain]), right: wideOf(BRASS_PIECES.right) });

/** @param {{ data: Buffer, width: number, height: number }} strip the arrow's strip, four channels */
export const brassPlate = (strip) => {
  const left = 1626, across = 254, brass = brassWithin(strip, BLANK_PLATE.edge, left, across);
  const edge = BLANK_PLATE.edge.map(([x, y]) => [x * scale, (y - BRASS_ROWS.from) * scale]);
  const piece = ([from, to]) => {
    const width = wideOf([from, to]), height = BRASS_ROWS.high, data = Buffer.alloc(width * height * 4);
    for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) {
      const px = from + (x + 0.5) / scale, py = BRASS_ROWS.from + (y + 0.5) / scale, k = (y * width + x) * 4;
      for (let c = 0; c < 3; c += 1) data[k + c] = Math.max(0, Math.min(255, Math.round(between(brass, px - left, py, c))));
      data[k + 3] = Math.round(255 * cover(edge, from * scale + x, y));
    }
    return { data, width, height };
  };
  const [first, last] = [piece(BRASS_PIECES.left), piece(BRASS_PIECES.right)], n = Math.round(BRASS_PIECES.inmost * scale);
  /** Each row's own colour at an end's inner side. */
  const inmost = (p, x0) => (y, c) => { let sum = 0; for (let x = x0; x < x0 + n; x += 1) sum += p.data[(y * p.width + x) * 4 + c]; return sum / n; };
  const [from, to] = [inmost(first, first.width - n), inmost(last, 0)];
  const middle = { data: Buffer.alloc(BRASS_SLICES.plain * BRASS_ROWS.high * 4), width: BRASS_SLICES.plain, height: BRASS_ROWS.high };
  for (let y = 0; y < middle.height; y += 1) for (let x = 0; x < middle.width; x += 1) {
    const k = (y * middle.width + x) * 4, much = (x + 0.5) / middle.width;
    for (let c = 0; c < 4; c += 1) middle.data[k + c] = Math.round(from(y, c) * (1 - much) + to(y, c) * much);
  }
  const parts = [first, middle, last];
  const width = parts.reduce((sum, p) => sum + p.width, 0), plate = Buffer.alloc(width * BRASS_ROWS.high * 4);
  let at = 0;
  for (const p of parts) {
    for (let y = 0; y < p.height; y += 1) p.data.copy(plate, (y * width + at) * 4, y * p.width * 4, (y + 1) * p.width * 4);
    at += p.width;
  }
  const crest = piece(BRASS_PIECES.crest), fade = BRASS_PIECES.fade * scale;
  for (let y = 0; y < crest.height; y += 1) for (let x = 0; x < crest.width; x += 1) {
    const near = Math.min(1, (Math.min(x, crest.width - 1 - x) + 0.5) / fade), k = (y * crest.width + x) * 4 + 3;
    crest.data[k] = Math.round(crest.data[k] * near * near * (3 - 2 * near));
  }
  return { plate: { data: plate, width, height: BRASS_ROWS.high }, crest };
};
