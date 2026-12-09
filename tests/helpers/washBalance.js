/**
 * tests/helpers/washBalance.js: THE VISIBLE SHAPE OF A WASH OUTLINE, READ OFF ITS MASK WITHOUT A BROWSER (GROUND SHAPES
 * 1). The mask is the generator's SVG (scripts/generate-wash-outlines.mjs): a field (1 over the core, falling linearly
 * across each band), an envelope 4f(1-f), fractalNoise by feTurbulence, and alpha = clamp(slope * (f - 0.5 + amp *
 * env * (2n - 1)) + 0.5). feTurbulence below is the SVG 1.1 reference code (fractalNoise, no stitching; the alpha
 * channel, which the mask reads). Against Chromium's own render of the product (the paper alone, 13 pages at four
 * windows) it reads within 0.7 px: docs/chair/2026-12-08/seventeenth/site-ground/shapes/rows/unit1-model-vs-browser.txt.
 */
const BSize = 0x100, BM = 0xff, PerlinN = 0x1000;
const RAND_m = 2147483647, RAND_a = 16807, RAND_q = 127773, RAND_r = 2836;
const setupSeed = (s) => { if (s <= 0) s = -(s % (RAND_m - 1)) + 1; if (s > RAND_m - 1) s = RAND_m - 1; return s; };
const rnd = (s) => { let r = RAND_a * (s % RAND_q) - RAND_r * Math.floor(s / RAND_q); if (r <= 0) r += RAND_m; return r; };
function lattice(seed) {
  let s = setupSeed(Math.round(seed));
  const sel = new Int32Array(BSize + BSize + 2);
  const grad = [0, 1, 2, 3].map(() => new Float64Array((BSize + BSize + 2) * 2));
  let i, j, k;
  for (k = 0; k < 4; k++) {
    for (i = 0; i < BSize; i++) {
      sel[i] = i;
      for (j = 0; j < 2; j++) { s = rnd(s); grad[k][i * 2 + j] = ((s % (BSize + BSize)) - BSize) / BSize; }
      const g0 = grad[k][i * 2], g1 = grad[k][i * 2 + 1], n = Math.sqrt(g0 * g0 + g1 * g1);
      grad[k][i * 2] = g0 / n; grad[k][i * 2 + 1] = g1 / n;
    }
  }
  while (--i) { k = sel[i]; s = rnd(s); j = s % BSize; sel[i] = sel[j]; sel[j] = k; }
  for (i = 0; i < BSize + 2; i++) {
    sel[BSize + i] = sel[i];
    for (k = 0; k < 4; k++) for (j = 0; j < 2; j++) grad[k][(BSize + i) * 2 + j] = grad[k][i * 2 + j];
  }
  return { sel, grad };
}
const sc = (t) => t * t * (3 - 2 * t);
function noise2(L, ch, vx, vy) {
  let t = vx + PerlinN; let bx0 = Math.trunc(t) & BM; const bx1 = (bx0 + 1) & BM; const rx0 = t - Math.trunc(t), rx1 = rx0 - 1;
  t = vy + PerlinN; let by0 = Math.trunc(t) & BM; const by1 = (by0 + 1) & BM; const ry0 = t - Math.trunc(t), ry1 = ry0 - 1;
  const { sel, grad } = L; const G = grad[ch];
  const i = sel[bx0], j = sel[bx1];
  const b00 = sel[i + by0], b10 = sel[j + by0], b01 = sel[i + by1], b11 = sel[j + by1];
  const sx = sc(rx0), sy = sc(ry0);
  let u = rx0 * G[b00 * 2] + ry0 * G[b00 * 2 + 1], v = rx1 * G[b10 * 2] + ry0 * G[b10 * 2 + 1];
  const a = u + sx * (v - u);
  u = rx0 * G[b01 * 2] + ry1 * G[b01 * 2 + 1]; v = rx1 * G[b11 * 2] + ry1 * G[b11 * 2 + 1];
  const b = u + sx * (v - u);
  return a + sy * (b - a);
}
/** fractalNoise value in [0,1] of channel ch (3 = alpha) at user-space point (x, y). */
function fractal(L, ch, x, y, fx, fy, oct) {
  let vx = x * fx, vy = y * fy, sum = 0, ratio = 1;
  for (let o = 0; o < oct; o++) { sum += noise2(L, ch, vx, vy) / ratio; vx *= 2; vy *= 2; ratio *= 2; }
  return Math.min(1, Math.max(0, (sum + 1) / 2));
}

/** The figures of a desk mask, read from its `url("data:image/svg+xml,...")` (the generator's output). */
export function figuresOf(dataUri) {
  const svg = decodeURIComponent(/^url\("data:image\/svg\+xml,(.*)"\)$/.exec(dataUri)[1]);
  const num = (re) => +re.exec(svg)[1];
  const [fx, fy] = /baseFrequency="([\d.]+) ([\d.]+)"/.exec(svg).slice(1).map(Number);
  const k2 = num(/k2="([-\d.]+)" k3="[-\d.]+" k4="[-\d.]+" result="m"/), k3 = num(/k3="([-\d.]+)" k4="[-\d.]+" result="m"/);
  return {
    seed: num(/seed="(\d+)"/), oct: num(/numOctaves="(\d+)"/), fx, fy,
    dl: num(/id="l"[^>]*x2="([\d.]+)"/), dr: -num(/id="r"[^>]*x2="(-[\d.]+)"/),
    dt: num(/id="t"[^>]*y2="([\d.]+)"/), db: -num(/id="b"[^>]*y2="(-[\d.]+)"/),
    slope: k2, amp: k3 / (2 * k2),
  };
}

function maskModel(p, W, H) {
  const L = lattice(p.seed);
  return (x, y) => {
    const X = x + 0.5, Y = y + 0.5;
    const f = Math.max(0, Math.min(1, X / p.dl, (W - X) / p.dr)) * Math.max(0, Math.min(1, Y / p.dt, (H - Y) / p.db));
    const n = fractal(L, 3, X, Y, p.fx, p.fy, p.oct);
    return Math.min(1, Math.max(0, p.slope * (f - 0.5 + p.amp * 4 * f * (1 - f) * (2 * n - 1)) + 0.5));
  };
}

/**
 * The visible shape's centre against the window's centre line (px, + right) for a paper of height H on a sheet whose
 * core is `core` px, read as tools/paperCentre.mjs reads it: the head and foot as seen on the centre line (the head
 * not above the header's foot `hdr`), then on every second row of the middle half the outermost pixels of alpha >= 0.5.
 * `rows` (from rowEdges) may be shared by every height of one outline.
 */
export function rowEdges(p, core, maxY) {
  const W = core + p.dl + p.dr; const A = maskModel(p, W, 1e9); const mid = new Float64Array(maxY + 1);
  for (let y = 0; y <= maxY; y++) {
    let l = 0; while (l <= p.dl && A(l, y) < 0.5) l++;
    let r = W; while (r >= W - p.dr && A(r - 1, y) < 0.5) r--;
    mid[y] = (l + r) / 2 - W / 2 + (p.dr - p.dl) / 2;
  }
  return mid;
}
export function shapeOffset(p, core, H, hdr, mid) {
  const W = core + p.dl + p.dr; const A = maskModel(p, W, H); const cx = Math.round(W / 2);
  let head = hdr; while (head < H && A(cx, head) < 0.5) head++;
  let foot = Math.floor(H); while (foot > head && A(cx, foot - 1) < 0.5) foot--;
  const y0 = Math.round(head + (foot - head) / 4), y1 = Math.round(foot - (foot - head) / 4);
  let s = 0, n = 0; for (let y = y0; y <= y1; y += 2) { s += mid[y]; n++; }
  return s / n;
}
