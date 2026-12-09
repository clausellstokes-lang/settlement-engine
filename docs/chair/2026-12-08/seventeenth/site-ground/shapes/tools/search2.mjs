import { params, fnv } from '../../../../../../../scripts/generate-wash-outlines.mjs';
import { rowsOf, offsetAt } from './bal.mjs';
const PAGES = { terms: [3937], privacy: [4096], 'first-hundred': [1020], about: [5784], roadmap: [1925], guide: [11025], signin: [718, 584] };
const LEAVING = { signin: [1090, 874, 772] };
const TOL = +(process.env.TOL || 1.5), K = +(process.env.K || 300), SPAN = 48;
const worstOf = (p, rows, hs) => { let w = 0; for (const h of hs) for (let d = -SPAN; d <= SPAN; d += 8) for (const hdr of [33, 41]) w = Math.max(w, Math.abs(offsetAt(rows, p, 666, h + d, hdr))); return w; };
for (const name of (process.argv[2] ? [process.argv[2]] : Object.keys(PAGES))) {
  const hs = PAGES[name]; const p0 = params(name); const b = Math.round((p0.dl + p0.dr) / 2);
  let best = null;
  for (let k = 0; k <= K; k++) {
    const seed = k === 0 ? p0.seed : fnv(`${name}:wash:${k}`) % 100000;
    const p = { ...p0, dl: b, dr: b, seed };
    const rows = rowsOf(p, 666, Math.max(...hs) + SPAN + 10);
    const w = worstOf(p, rows, hs);
    if (!best || w < best.w) best = { k, seed, w, p, rows };
    if (w <= TOL) break;
  }
  const { p, rows } = best;
  const at = hs.map((h) => offsetAt(rows, p, 666, h).toFixed(1)).join(' ');
  const lv = (LEAVING[name] || []).map((h) => { const r2 = rowsOf(p, 666, h + 10); return `${h}:${offsetAt(r2, p, 666, h).toFixed(1)}`; }).join(' ');
  console.log(`${name} bands ${p0.dl}/${p0.dr} -> ${b}/${b} seed ${p0.seed} -> ${best.seed} (k ${best.k}) worst+-2lines ${best.w.toFixed(2)} at ${at}${lv ? ' leaving ' + lv : ''}`);
}
