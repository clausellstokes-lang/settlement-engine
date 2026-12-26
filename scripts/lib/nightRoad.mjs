/**
 * scripts/lib/nightRoad.mjs: THE ROAD OF THE JOURNEY FILM BY NIGHT (the owner, 2026-12-26: "what about the animations red road can we turn it
 * blue?"). In public/videos/realm-journey.mp4 a red star on a map becomes a red road; by night both are the blue of the seal and the twine.
 *
 * One frame at a time. The road is the one large thing in the film that is deep red through and through (`CORE`, at least `LEAST` pixels of it
 * hanging together); with it goes every red pixel that touches it, and whatever red bleeds into the two pixels beside, as much as there is red in
 * it: the black line along the road, the sand at the star's points. In the first second and a half the star is small and fades, so where it
 * stands (`START`, plain map all round) a paler red counts too. The books, the lantern, the land and the needle points of the compasses are no
 * part of it and keep every colour they have.
 *
 * Pure ESM, no picture library.
 */
import { NIGHT_WAX, nightWax } from './nightWax.mjs';

/** The road is matt paint in a pale land: a little fuller and lighter than the wax, or it would read as black. */
export const NIGHT_ROAD = Object.freeze({ ...NIGHT_WAX, full: 0.78, lift: 1.3 });

const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** How red a pixel is: 1 is pure red; brown and gold, where green stands over blue, count for less. */
const redness = (r, g, b) => (r ? (r - g - 1.2 * Math.max(0, g - b)) / r : 0);
/** Deep red: as red as this, and neither black nor a bright one. From there the road runs on through every pixel that is still red (`edge`). */
const CORE = Object.freeze({ red: 0.6, edge: 0.15, from: 44, to: 170 });
const LEAST = 200;
/** Where the star stands and the road begins, on a frame of 1920 by 1080, up to this frame: the map alone, whose lower rim runs up to the right. */
const START = Object.freeze({ left: 990, top: 620, right: 1460, bottom: (x) => 935 - 0.42 * Math.max(0, x - 1060), until: 40, red: 0.2, to: 215 });
const REACH = 2;

const turned = new Map();
const turnOf = (r, g, b) => {
  const key = (r << 16) | (g << 8) | b;
  let to = turned.get(key);
  if (!to) { to = nightWax([r, g, b], NIGHT_ROAD); turned.set(key, to); }
  return to;
};

/**
 * Turns the road of one frame, in place.
 * @param {Buffer | Uint8Array} rgb three bytes a pixel @param {number} width @param {number} height @param {number} frame counted from 0
 * @returns {number} how many pixels were turned
 */
export function blueRoad(rgb, width, height, frame) {
  const road = new Uint8Array(width * height), seen = new Uint8Array(width * height), near = new Uint8Array(width * height);
  const red = (p) => redness(rgb[p * 3], rgb[p * 3 + 1], rgb[p * 3 + 2]);
  const start = (p) => {
    if (frame >= START.until) return false;
    const x = p % width, y = (p - x) / width;
    return x >= START.left && x < START.right && y >= START.top && y < START.bottom(x) && rgb[p * 3] >= CORE.from && rgb[p * 3] <= START.to && red(p) >= START.red;
  };
  const deep = (p) => rgb[p * 3] >= CORE.from && rgb[p * 3] <= CORE.to && red(p) >= CORE.red;
  for (let first = 0; first < seen.length; first += 1) {
    if (seen[first] || rgb[first * 3] < CORE.from || !(deep(first) || start(first))) continue;
    const patch = [first]; seen[first] = 1; let depth = 0, begins = false;
    for (let n = 0; n < patch.length; n += 1) {
      const p = patch[n], x = p % width;
      if (deep(p)) depth += 1;
      if (!begins && start(p)) begins = true;
      for (const q of [x ? p - 1 : p, x < width - 1 ? p + 1 : p, p - width, p + width]) {
        if (q < 0 || q >= seen.length || seen[q] || rgb[q * 3] < CORE.from / 2 || red(q) < CORE.edge) continue;
        seen[q] = 1; patch.push(q);
      }
    }
    if (depth >= LEAST || begins) for (const p of patch) road[p] = 1;
  }
  for (let p = 0; p < road.length; p += 1) {
    if (!road[p]) continue;
    const x = p % width, y = (p - x) / width;
    for (let v = Math.max(0, y - REACH); v <= Math.min(height - 1, y + REACH); v += 1) near.fill(1, v * width + Math.max(0, x - REACH), v * width + Math.min(width - 1, x + REACH) + 1);
  }
  let count = 0;
  for (let p = 0; p < near.length; p += 1) {
    if (!near[p]) continue;
    const i = p * 3, r = rgb[i], g = rgb[i + 1], b = rgb[i + 2];
    const share = smooth(0.06, 0.26, redness(r, g, b));
    if (!share) continue;
    const to = turnOf(r, g, b);
    rgb[i] = Math.round(r + (to[0] - r) * share); rgb[i + 1] = Math.round(g + (to[1] - g) * share); rgb[i + 2] = Math.round(b + (to[2] - b) * share);
    count += 1;
  }
  return count;
}
