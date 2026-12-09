import { lattice, fractal } from './turb.mjs';
// alpha of the desk mask at box pixel (x, y), box W x H, params p ({seed, dl, dr, dt, db, fx, fy, slope, amp, oct})
export function maskModel(p, W, H, off = 0.5) {
  const L = lattice(p.seed);
  return (x, y) => {
    const X = x + off, Y = y + off;
    const hx = Math.min(1, X / p.dl, (W - X) / p.dr), vy = Math.min(1, Y / p.dt, (H - Y) / p.db);
    const f = Math.max(0, hx) * Math.max(0, vy);
    const env = 4 * f * (1 - f);
    const n = fractal(L, 3, X, Y, p.fx, p.fy, p.oct);
    return Math.min(1, Math.max(0, p.slope * (f - 0.5 + p.amp * env * (2 * n - 1)) + 0.5));
  };
}
// the per-row visible edges (box coordinates) on rows y0..y1 step 2: [{y, l, r}] where alpha >= 0.5
export function edges(p, W, H, y0, y1, step = 2) {
  const A = maskModel(p, W, H); const out = [];
  for (let y = y0; y <= y1; y += step) {
    let l = -1; for (let x = 0; x < p.dl + 1; x++) if (A(x, y) >= 0.5) { l = x; break; }
    let r = -1; for (let x = W - 1; x > W - p.dr - 2; x--) if (A(x, y) >= 0.5) { r = x + 1; break; }
    out.push({ y, l, r });
  }
  return out;
}
