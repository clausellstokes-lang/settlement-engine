/**
 * scripts/lib/namePlate.mjs: THE NAME'S PLAQUE, CUT OUT OF THE ARROW FOR THE CARD OF A LINK (the owner, 2026-12-26: nothing of the wood comes with it,
 * and nothing of the brass is lost).
 *
 * It is cut along NAME_PLATE.edge, the brass's own outer line, and a pixel on that line takes its colour from the brass inside it. The small openwork
 * in the middle of its head is cut through by the arrow's picture, whose first row runs across it, and the one at its foot lies in the shaft's shadow.
 * The arrow's other plate carries the same ornament whole, above and below: both are taken from there, pixel by pixel, bent to this plaque's rim.
 *
 * On the arrow the lit lip of the rim glows in the colour of the wood round it. Away from the wood that glow would look like a piece of it, so within a few
 * pixels of the edge it is brought to the brass's own hue; how light and how full it is stays as painted.
 *
 * No picture model draws anything here. Read by scripts/derive-brand-marks.mjs. Pure ESM.
 */
import { NAME_PLATE, cover } from './arrowPlates.mjs';

/** Rows of air above the strip's first row, for the whole openwork at the head. */
const AIR = 3;
/**
 * The two pieces of openwork. `at` and `from`: their middles on this plaque and on the other plate; `half`: half their width here; `size`: how large
 * the other plate's is drawn. `line`: the rim's inner dark line on this plaque, `rim`: its outer edge, `source` and `outer`: the same two on the
 * other plate, each as points [x, y]. `rise`: how far the openwork stands out over the rim in its middle.
 */
const OPENWORK = Object.freeze([
  { up: true, at: 305, from: 1751, half: 39, size: 0.8, rise: 3.5,
    line: [[262, 6.4], [275, 6.1], [290, 6], [330, 5.9], [350, 5.4]], rim: [[262, 2.9], [283, 2.8], [340, 1.9], [350, 1.8]],
    source: [[1695, 7], [1700, 7.5], [1710, 8.6], [1720, 9.5], [1730, 9.9], [1751, 10.4], [1770, 9.8], [1780, 9.1], [1790, 8.2], [1800, 7.7], [1810, 6.6]],
    outer: [[1695, 2.1], [1810, 2.1]] },
  { up: false, at: 305, from: 1751, half: 39, size: 0.8, rise: 3.4,
    line: [[262, 55.3], [275, 54.9], [288, 54.5], [330, 54.2], [350, 54.2]], rim: [[262, 58.5], [285, 58.2], [325, 57.9], [350, 57.8]],
    source: [[1695, 56.5], [1700, 56], [1710, 54.8], [1720, 53.9], [1735, 53.2], [1765, 53.1], [1775, 52.8], [1790, 53.4], [1800, 54.4], [1810, 55.5]],
    outer: [[1695, 58.9], [1710, 60.1], [1720, 60.7], [1740, 61.5], [1760, 61.5], [1770, 61], [1785, 60.5], [1800, 59.6], [1810, 59.1]] },
]);

const onLine = (points, x) => {
  const i = Math.max(1, points.findIndex(([px]) => px >= x));
  const [[x0, y0], [x1, y1]] = x > points[points.length - 1][0] ? points.slice(-2) : [points[i - 1], points[i]];
  return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
};
const smooth = (v) => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t); };
/** One colour of the picture between its pixels (Catmull and Rom's curve through the four nearest, each way). */
export const between = ({ data, width, height }, x, y, c) => {
  const px = x - 0.5, py = y - 0.5, x0 = Math.floor(px), y0 = Math.floor(py), u = px - x0, v = py - y0;
  const w = (t) => [((2 - t) * t - 1) * t / 2, ((3 * t - 5) * t * t + 2) / 2, ((4 - 3 * t) * t + 1) * t / 2, ((t - 1) * t * t) / 2];
  const wx = w(u), wy = w(v);
  let sum = 0;
  for (let j = 0; j < 4; j += 1) for (let i = 0; i < 4; i += 1) {
    const cx = Math.max(0, Math.min(width - 1, x0 - 1 + i)), cy = Math.max(0, Math.min(height - 1, y0 - 1 + j));
    sum += data[(cy * width + cx) * 4 + c] * wx[i] * wy[j];
  }
  return sum;
};

/** The brass's own hue, in degrees, and how wide the rim is that takes the wood's glow. */
const BRASS_HUE = 34, RIM_WIDE = 7;
/** A lit colour of the rim with the wood's glow taken out of it. Wax (nearly pure red) and the dark lines are left alone. */
const unlit = ([r, g, b]) => {
  const hue = r > g && g > b ? (60 * (g - b)) / (r - b) : 0;
  if (r < 96 || hue < 12 || hue >= BRASS_HUE) return [r, g, b];
  const to = BRASS_HUE + (hue - BRASS_HUE) * 0.2, much = Math.min(1, (r - 96) / 40);
  return [r, g + (b + ((r - b) * to) / 60 - g) * much, b];
};

/**
 * A plate's brass inside its line, carried a little out over the line: no pixel of the wood is ever read.
 * @param {{ data: Buffer, width: number, height: number }} strip @param {ReadonlyArray<ReadonlyArray<number>>} outline @param {number} left @param {number} across
 */
export const brassWithin = (strip, outline, left, across) => {
  const deep = 66, brass = { data: Buffer.alloc(across * deep * 4), width: across, height: deep };
  const known = new Uint8Array(across * deep);
  for (let y = 0; y < deep; y += 1) for (let x = 0; x < across; x += 1) {
    if (cover(outline, x + left, y) < 1) continue;
    known[y * across + x] = 1;
    for (let c = 0; c < 4; c += 1) brass.data[(y * across + x) * 4 + c] = strip.data[(y * strip.width + x + left) * 4 + c];
  }
  const nearEdge = (x, y) => {
    for (let j = -RIM_WIDE; j <= RIM_WIDE; j += 1) for (let i = -RIM_WIDE; i <= RIM_WIDE; i += 1) {
      if (i * i + j * j <= RIM_WIDE * RIM_WIDE && !known[(y + j) * across + x + i]) return true;
    }
    return false;
  };
  for (let y = 0; y < deep; y += 1) for (let x = 0; x < across; x += 1) {
    const k = (y * across + x) * 4;
    if (known[y * across + x] && nearEdge(x, y)) unlit([brass.data[k], brass.data[k + 1], brass.data[k + 2]]).forEach((v, c) => { brass.data[k + c] = Math.round(v); });
  }
  for (let turn = 0; turn < 5; turn += 1) {
    const add = [];
    for (let y = 0; y < deep; y += 1) for (let x = 0; x < across; x += 1) {
      if (known[y * across + x]) continue;
      const sum = [0, 0, 0]; let n = 0;
      for (let j = -1; j <= 1; j += 1) for (let i = -1; i <= 1; i += 1) {
        const cx = x + i, cy = y + j;
        if (cx < 0 || cy < 0 || cx >= across || cy >= deep || !known[cy * across + cx]) continue;
        n += 1; for (let c = 0; c < 3; c += 1) sum[c] += brass.data[(cy * across + cx) * 4 + c];
      }
      if (n) add.push([y * across + x, sum.map((v) => v / n)]);
    }
    for (const [k, rgb] of add) { known[k] = 1; for (let c = 0; c < 3; c += 1) brass.data[k * 4 + c] = Math.round(rgb[c]); brass.data[k * 4 + 3] = 255; }
  }
  return brass;
};

/**
 * @param {{ data: Buffer, width: number, height: number }} strip the arrow's strip, four channels
 * @param {number} wide the plaque's width in pixels of the card
 * @returns {{ data: Buffer, width: number, height: number, above: number }} the plaque, cut free; `above` = rows of it that stand over the strip's first row
 */
export const namePlate = (strip, wide) => {
  const xs = NAME_PLATE.edge.map(([x]) => x), left = Math.floor(Math.min(...xs)) - 1, across = Math.ceil(Math.max(...xs)) + 1 - left;
  const size = wide / across, high = Math.round((AIR + 65) * size);
  const brass = brassWithin(strip, NAME_PLATE.edge, left, across);
  const out = Buffer.alloc(wide * high * 4), edge = NAME_PLATE.edge.map(([x, y]) => [(x - left) * size, (y + AIR) * size]);
  for (let y = 0; y < high; y += 1) for (let x = 0; x < wide; x += 1) {
    const px = left + (x + 0.5) / size, py = (y + 0.5) / size - AIR, k = (y * wide + x) * 4;
    const rgb = [0, 1, 2].map((c) => between(brass, px - left, py, c));
    let shows = cover(edge, x, y);
    for (const { up, at, from, half, size: drawn, rise, line, rim, source, outer } of OPENWORK) {
      const off = px - at, t = Math.abs(off) / half;
      if (t >= 1.08) continue;
      const u = from + off / drawn, way = up ? -1 : 1, inner = onLine(line, px), swell = rise * Math.sqrt(Math.max(0, 1 - t * t));
      const end = onLine(rim, px) + way * swell, far = onLine(outer, u), near = onLine(source, u);
      const v = near + ((py - inner) * (far - near)) / (end - inner);
      const here = smooth((1.08 - t) / 0.12) * smooth(way * (py - inner) + 1.3);
      if (here <= 0 || way * (py - end) > 1) continue;
      const there = unlit([0, 1, 2].map((c) => between(strip, u, way * (v - far) > -0.45 ? far - way * 0.45 : v, c)));
      for (let c = 0; c < 3; c += 1) rgb[c] += (there[c] - rgb[c]) * here;
      shows = Math.max(shows, Math.max(0, Math.min(1, way * (end - py) * size + 0.5)) * smooth((1.02 - t) / 0.04) * (way * (py - inner) > 0 ? 1 : 0));
    }
    for (let c = 0; c < 3; c += 1) out[k + c] = Math.max(0, Math.min(255, Math.round(rgb[c])));
    out[k + 3] = Math.round(255 * shows);
  }
  return { data: out, width: wide, height: high, above: AIR * size };
};
