// feTurbulence per the SVG 1.1 reference code (fractalNoise, no stitching), one channel.
const BSize = 0x100, BM = 0xff, PerlinN = 0x1000;
const RAND_m = 2147483647, RAND_a = 16807, RAND_q = 127773, RAND_r = 2836;
const setupSeed = (s) => { if (s <= 0) s = -(s % (RAND_m - 1)) + 1; if (s > RAND_m - 1) s = RAND_m - 1; return s; };
const rnd = (s) => { let r = RAND_a * (s % RAND_q) - RAND_r * Math.floor(s / RAND_q); if (r <= 0) r += RAND_m; return r; };
export function lattice(seed) {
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
export function fractal(L, ch, x, y, fx, fy, oct) {
  let vx = x * fx, vy = y * fy, sum = 0, ratio = 1;
  for (let o = 0; o < oct; o++) { sum += noise2(L, ch, vx, vy) / ratio; vx *= 2; vy *= 2; ratio *= 2; }
  return Math.min(1, Math.max(0, (sum + 1) / 2));
}
