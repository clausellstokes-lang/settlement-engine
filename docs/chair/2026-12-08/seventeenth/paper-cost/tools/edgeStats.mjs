#!/usr/bin/env node
// edgeStats.mjs <paper.png> <box json> [--only L,R,T,B] (PAPER COST 2, unit B): the paper's edge measured from a picture of
// the paper alone at rest (maskDiff.mjs --shots: black paper on white, 1 device pixel; alpha = 1 - value/255) and the
// paper's box (maskDiff's `box`: x, y, w, h and the bands dl, dr, dt, db). For each side, line by line across the band
// (a row for a side band, a column for the head and foot; the corners left out), measured from the box's outer edge
// inward, in px:
//   HALF   where the alpha first reaches 0.5 (the edge the eye reads): mean, sd, 5th and 95th percentile, min, max;
//          BITES the depth of the bites and lumps = p95 - p5 of HALF;
//   OUTER  where the alpha first reaches 0.02 (how far out the fade reaches): mean and min;
//   INNER  where the opaque middle begins (the alpha at 0.98 or more from there inward): mean and max;
//   SOFT   how soft the edge is where it stands: from where the alpha first reaches 0.1 to where it first reaches 0.9,
//          the mean over the lines (the band's own ramp and the noise's slope together);
//   LUMP   the mean length along the side between crossings of HALF's mean (half a wave: the size of a lump or a bite).
// Lines whose band lies outside the picture are skipped (a phone's side bands lie beyond the screen). Measure only.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const sharp = require('/home/user/settlement-engine/node_modules/sharp');
const [file, boxArg] = process.argv.slice(2);
const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',') : ['L', 'R', 'T', 'B'];
const B = JSON.parse(boxArg.startsWith('{') ? boxArg : readFileSync(boxArg, 'utf8'));
const { data, info } = await sharp(file).raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, C = info.channels;
const A = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? null : 1 - data[(y * W + x) * C] / 255);
const pct = (a, q) => { const s = [...a].sort((u, v) => u - v); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; };
const mean = (a) => a.reduce((t, v) => t + v, 0) / a.length;
const sd = (a) => { const m = mean(a); return Math.sqrt(a.reduce((t, v) => t + (v - m) ** 2, 0) / (a.length - 1)); };
const r1 = (v) => Math.round(v * 10) / 10;
const x0 = Math.round(B.x), y0 = Math.round(B.y), x1 = Math.round(B.x + B.w), y1 = Math.round(B.y + B.h);
// a side: lines along it (t), and for each, the alpha at depth d from the outer edge
const SIDES = {
  L: { from: y0 + B.dt, to: y1 - B.db, band: B.dl, at: (t, d) => A(x0 + d, t) },
  R: { from: y0 + B.dt, to: y1 - B.db, band: B.dr, at: (t, d) => A(x1 - 1 - d, t) },
  T: { from: x0 + B.dl, to: x1 - B.dr, band: B.dt, at: (t, d) => A(t, y0 + d) },
  B: { from: x0 + B.dl, to: x1 - B.dr, band: B.db, at: (t, d) => A(t, y1 - 1 - d) },
};
const out = {};
for (const k of only) {
  const s = SIDES[k]; const half = [], outer = [], inner = [], soft = [];
  for (let t = Math.max(0, Math.round(s.from)); t < Math.round(s.to); t++) {
    const span = s.band + 40; const v = [];
    let ok = true; for (let d = 0; d < span; d++) { const a = s.at(t, d); if (a === null) { ok = false; break; } v.push(a); }
    if (!ok) continue;
    const first = (th) => { const i = v.findIndex((a) => a >= th); return i < 0 ? span : i; };
    let last = -1; for (let d = 0; d < span; d++) if (v[d] < 0.98) last = d;
    half.push(first(0.5)); soft.push(first(0.9) - first(0.1)); outer.push(first(0.02)); inner.push(last + 1);
  }
  if (!half.length) { out[k] = { lines: 0 }; continue; }
  const m = mean(half); let cross = 0; for (let i = 1; i < half.length; i++) if ((half[i - 1] - m) * (half[i] - m) < 0) cross++;
  out[k] = { lines: half.length, band: s.band,
    HALF: { mean: r1(m), sd: r1(sd(half)), p5: pct(half, 0.05), p95: pct(half, 0.95), min: Math.min(...half), max: Math.max(...half) },
    BITES: pct(half, 0.95) - pct(half, 0.05),
    SOFT: r1(mean(soft)), OUTER: { mean: r1(mean(outer)), min: Math.min(...outer) }, INNER: { mean: r1(mean(inner)), max: Math.max(...inner) },
    LUMP: cross ? r1(half.length / cross) : null };
}
console.log(JSON.stringify({ file: file.split('/').pop(), box: { w: B.w, h: B.h, dl: B.dl, dr: B.dr, dt: B.dt, db: B.db }, ...out }));
