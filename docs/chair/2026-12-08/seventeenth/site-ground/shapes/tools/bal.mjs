// balance of an outline: per-row edges once, then the visible centre's offset from the window's line for any paper height
import { maskModel } from './shape.mjs';
export function rowsOf(p, core, maxY) {
  const W = core + p.dl + p.dr; const A = maskModel(p, W, 1e9);  // huge H: rows free of the foot band
  const mid = new Float64Array(maxY + 1);
  for (let y = 0; y <= maxY; y++) {
    let l = 0; while (l <= p.dl && A(l, y) < 0.5) l++;
    let r = W; while (r >= W - p.dr && A(r - 1, y) < 0.5) r--;
    mid[y] = (l + r) / 2 - W / 2 + (p.dr - p.dl) / 2; // offset of this row's midpoint from the window's line (box centre is +(dr-dl)/2)
  }
  return { W, mid };
}
export function headFoot(p, core, H, hdr = 41) {
  const W = core + p.dl + p.dr; const A = maskModel(p, W, H); const cx = Math.round(W / 2);
  let head = hdr; while (head < H && A(cx, head) < 0.5) head++;
  let foot = Math.floor(H); while (foot > head && A(cx, foot - 1) < 0.5) foot--;
  return [head, foot];
}
export function offsetAt(rows, p, core, H, hdr = 41) {
  const [head, foot] = headFoot(p, core, H, hdr);
  const y0 = Math.round(head + (foot - head) / 4), y1 = Math.round(foot - (foot - head) / 4);
  let s = 0, n = 0; for (let y = y0; y <= y1; y += 2) { s += rows.mid[y]; n++; }
  return s / n;
}
