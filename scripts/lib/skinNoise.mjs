/**
 * scripts/lib/skinNoise.mjs: THE NOISE A SHEET OF VELLUM IS MADE OF. Arithmetic alone: no picture of anybody's goes in, nothing is
 * drawn at random twice (every field is named, and its name is its seed), and no browser ever runs it. scripts/gen-vellum.mjs bakes the
 * site's skin with it.
 */

/** FNV-1a, as every generator of the site seeds itself. @param {string} s */
const fnv = (s) => { let h = 0x811c9dc5; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; };

/** Numbers in [0, 1), the same for the same name. @param {string} name */
export function dice(name) {
  let a = fnv(name) || 1;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Numbers spread as a bell round 0. @param {string} name */
function bell(name) {
  const r = dice(name); let spare = NaN;
  return () => {
    if (!Number.isNaN(spare)) { const s = spare; spare = NaN; return s; }
    let u = r(); while (!u) u = r();
    const m = Math.sqrt(-2 * Math.log(u)), a = 2 * Math.PI * r();
    spare = m * Math.sin(a); return m * Math.cos(a);
  };
}

/** A line of 2^n numbers turned into its waves, or back (in place). @param {Float64Array} re @param {Float64Array} im @param {boolean} back */
function waves(re, im, back) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const turn = (2 * Math.PI / len) * (back ? 1 : -1), wr = Math.cos(turn), wi = Math.sin(turn), half = len >> 1;
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = i; k < i + half; k++) {
        const b = k + half, xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr;
        re[b] = re[k] - xr; im[b] = im[k] - xi; re[k] += xr; im[k] += xi;
        [cr, ci] = [cr * wr - ci * wi, cr * wi + ci * wr];
      }
    }
  }
}

/** The same over a sheet, row by row and then column by column. */
function sheetWaves(re, im, w, h, back) {
  for (let y = 0; y < h; y++) waves(re.subarray(y * w, y * w + w), im.subarray(y * w, y * w + w), back);
  const r = new Float64Array(h), i = new Float64Array(h);
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) { r[y] = re[y * w + x]; i[y] = im[y * w + x]; }
    waves(r, i, back);
    for (let y = 0; y < h; y++) { re[y * w + x] = r[y]; im[y * w + x] = i[y]; }
  }
}

/**
 * A field of noise on a sheet of w by h (powers of two), SEAMLESS on all four sides, its mean 0 and its spread 1. It holds the waves
 * between `lo` and `hi` px long; the longer ones are the stronger, by 1/f^beta. `flat` above 1 draws its shapes out sideways.
 * @param {string} name @param {number} w @param {number} h @param {{ beta: number, lo: number, hi: number, flat?: number }} shape
 */
export function field(name, w, h, { beta, lo, hi, flat = 1 }) {
  const g = bell(name), n = w * h, re = new Float64Array(n), im = new Float64Array(n);
  for (let i = 0; i < n; i++) re[i] = g();
  sheetWaves(re, im, w, h, false);
  for (let y = 0; y < h; y++) {
    const fy = (y <= h / 2 ? y : y - h) / h;
    for (let x = 0; x < w; x++) {
      const f = Math.hypot((x <= w / 2 ? x : x - w) / w * flat, fy), i = y * w + x;
      const keep = f === 0 ? 0 : f ** (-beta / 2) / (1 + (1 / (hi * f)) ** 8) / (1 + (f * lo) ** 8);
      re[i] *= keep; im[i] *= keep;
    }
  }
  sheetWaves(re, im, w, h, true);
  return evened(re);
}

/** Mean 0, spread 1 (in place). @param {Float64Array} a */
function evened(a) {
  let mean = 0; for (const v of a) mean += v; mean /= a.length;
  let spread = 0; for (const v of a) spread += (v - mean) ** 2; spread = Math.sqrt(spread / a.length) || 1;
  for (let i = 0; i < a.length; i++) a[i] = (a[i] - mean) / spread;
  return a;
}

/** 0 below a, 1 above b, a soft step between them. */
export const step = (x, a, b) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Light from the upper left over a height: how far each spot leans into it, its spread 1, seamless. @param {Float64Array} height */
export function lit(height, w, h) {
  const at = (x, y) => height[((y + h) % h) * w + (x + w) % w], out = new Float64Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) out[y * w + x] = at(x + 1, y) - at(x - 1, y) + at(x, y + 1) - at(x, y - 1);
  return evened(out);
}

/**
 * Fine hairs laid over a sheet, seamless: soft short bent lines, a few pale (below 0) and a few dark (above 0), none stronger than 1.
 * @param {string} name @param {number} w @param {number} h @param {{ count: number, from: number, to: number, wide: number }} shape
 */
export function hairs(name, w, h, { count, from, to, wide }) {
  const r = dice(name), g = bell(`${name}:bend`), out = new Float64Array(w * h);
  for (let n = 0; n < count; n++) {
    const cx = r() * w, cy = r() * h, way = 0.5 + 0.55 * g(), long = from + r() * (to - from), bend = 0.5 * g();
    const tone = (r() < 0.58 ? -1 : 1) * (0.28 + 0.72 * r()), steps = Math.ceil(long * 2);
    for (let k = 0; k <= steps; k++) {
      const s = k / steps, a = way + bend * s, px = cx + long * s * Math.cos(a), py = cy + long * s * Math.sin(a);
      const thin = Math.sqrt(Math.sin(Math.PI * Math.min(1, 0.12 + s * 0.88)));
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const qx = Math.floor(px) + dx, qy = Math.floor(py) + dy, d = Math.hypot(px - qx - 0.5, py - qy - 0.5);
        const i = ((qy % h + h) % h) * w + (qx % w + w) % w, v = tone * thin * Math.exp(-((d / wide) ** 2)) * 0.6;
        if (Math.abs(v) > Math.abs(out[i])) out[i] = v;
      }
    }
  }
  return out;
}
