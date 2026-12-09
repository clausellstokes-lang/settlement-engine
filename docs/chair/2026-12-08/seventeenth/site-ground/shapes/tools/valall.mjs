import { params } from '../../../../../../../scripts/generate-wash-outlines.mjs';
import { edges } from './shape.mjs';
import { readFileSync } from 'node:fs';
const rows = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const WASH = { '/terms': 'terms', '/refunds': 'terms', '/privacy': 'privacy', '/first-hundred': 'first-hundred', '/about/what-this-is': 'about', '/roadmap': 'roadmap', '/about/guide': 'guide' };
export function modelShape(p, win2, H, head, foot, core = 666) {
  const W = core + p.dl + p.dr, left = win2 / 2 - core / 2 - p.dl;
  const y0 = Math.round(head + (foot - head) / 4), y1 = Math.round(foot - (foot - head) / 4);
  const e = edges(p, W, H, y0, y1).filter((r) => r.l >= 0);
  return e.reduce((s, r) => s + (Math.max(0, left + r.l) + Math.min(win2, left + r.r)) / 2, 0) / e.length;
}
for (const o of rows) {
  const name = WASH[o.route] || 'signin'; const p = params(name);
  const win2 = o.win * 2; const H = o.hdr + o.flow - 44;
  const m = modelShape(p, win2, H, o.head, o.foot);
  console.log(o.view, o.route, 'browser', o.shape, 'model', m.toFixed(1), 'diff', (m - o.shape).toFixed(1));
}
