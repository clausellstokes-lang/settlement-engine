#!/usr/bin/env node
// c2tmake.mjs <name> <dist> [store=2] [blend=256] (PAPER COST 2, unit B): C2' AS TUNED. The same eight alpha images a set and
// the same placing as C2' (c2pmake.mjs; the plant `c2t` in plants.mjs), but drawn from TODAY'S OWN NOISE instead of a new
// stitched torus: the generator's feTurbulence with the page's seed and frequencies, unstitched, in the box's own user space
// (x from the box's left edge, y from its top), exactly as today's mask reads it. So at the desk (the box's width is the sheet
// plus the two bands at every window from about 714 px up) the head band and the two top corners are today's pixel for pixel
// (but for the storage), and each side's first tile (rows dt to dt + 1024) is today's side. To let the side tile wrap, its last
// `blend` rows turn from today's noise at row y to today's noise at row y - 1024 by a variance-keeping blend
// (0.5 + (a - 0.5) cos t + (b - 0.5) sin t, t from 0 to pi/2), so its last row meets its first. The foot band and the foot
// corners take the rows that follow the tile's join (dt + j), so they meet the sides' phase there. On the phone the box is the
// window plus the two bands (390 + dl + dr at 390). The alpha is the generator's formula; each image stored at 1/store and
// stretched back. Writes <dist>/__c2t/<name>-<desk|phone>-<piece>.png and <name>.json. Measure only.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from '../../site-ground/tools/lib/open.mjs';
import { params } from '/home/user/settlement-engine/scripts/generate-wash-outlines.mjs';
import { phoneOf } from './plants.mjs';
const require = createRequire(import.meta.url);
const sharp = require('/home/user/settlement-engine/node_modules/sharp');
const [name, dist, st = '2', bl = '256'] = process.argv.slice(2);
const S = +st; const BL = +bl; const P = 1024;
const SHEET = { terms: 666, privacy: 666, guide: 666, pricing: 1040 };
const dir = `${dist}/__c2t`; mkdirSync(dir, { recursive: true });
const b = await chromium.launch();
const out = { P, S, BL };
let total = 0;
for (const [set, q, W] of [['desk', params(name), null], ['phone', phoneOf(params(name)), 390]]) {
  const w = (W ?? SHEET[name]) + q.dl + q.dr; const y0 = -BL; const H = q.dt + P + q.db + BL;
  const pg = await (await b.newContext({ viewport: { width: w, height: H }, deviceScaleFactor: 1 })).newPage();
  await pg.setContent(`<html><body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${H}" viewBox="0 ${y0} ${w} ${H}" style="display:block"><filter id="n" filterUnits="userSpaceOnUse" x="0" y="${y0}" width="${w}" height="${H}" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${q.fx} ${q.fy}" numOctaves="${q.oct}" seed="${q.seed}"/></filter><rect x="0" y="${y0}" width="${w}" height="${H}" filter="url(#n)"/></svg></body></html>`);
  const N = await sharp(await pg.screenshot({ omitBackground: true })).extractChannel(3).raw().toBuffer();
  await pg.context().close();
  const n = (x, y) => N[(y - y0) * w + x] / 255; // today's noise at the box's (x, y)
  const F = (f, v) => { const e = 4 * f * (1 - f); return Math.min(1, Math.max(0, 1.7 * (f - 0.5 + 1.25 * e * (2 * v - 1)) + 0.5)); };
  const side = (x, j) => { // the side tile's noise at its row j (0..P-1): today's row dt + j, blended at the end into row dt + j - P
    const a = n(x, q.dt + j); if (j < P - BL) return a;
    const t = ((j - (P - BL) + 0.5) / BL) * Math.PI / 2; return 0.5 + (a - 0.5) * Math.cos(t) + (n(x, q.dt + j - P) - 0.5) * Math.sin(t);
  };
  const { dl, dr, dt, db } = q; const xr = w - dr;
  const up = (i, d) => (i + 0.5) / d, down = (i, d) => 1 - (i + 0.5) / d;
  const pieces = {
    L: [dl, P, (x, y) => F(up(x, dl), side(x, y))],
    R: [dr, P, (x, y) => F(down(x, dr), side(xr + x, y))],
    T: [w - dl - dr, dt, (x, y) => F(up(y, dt), n(dl + x, y))],
    B: [w - dl - dr, db, (x, y) => F(down(y, db), n(dl + x, dt + y))],
    TL: [dl, dt, (x, y) => F(up(x, dl) * up(y, dt), n(x, y))],
    TR: [dr, dt, (x, y) => F(down(x, dr) * up(y, dt), n(xr + x, y))],
    BL: [dl, db, (x, y) => F(up(x, dl) * down(y, db), n(x, dt + y))],
    BR: [dr, db, (x, y) => F(down(x, dr) * down(y, db), n(xr + x, dt + y))],
  };
  out[set] = { ...q, w, bytes: {} };
  for (const [k, [pw, ph, fn]] of Object.entries(pieces)) {
    const px = Buffer.alloc(pw * ph * 4);
    for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) px[(y * pw + x) * 4 + 3] = Math.round(255 * fn(x, y));
    const img = await sharp(px, { raw: { width: pw, height: ph, channels: 4 } })
      .resize(Math.max(1, Math.round(pw / S)), Math.max(1, Math.round(ph / S)), { kernel: 'cubic', fit: 'fill' }).png({ compressionLevel: 9 }).toBuffer();
    writeFileSync(`${dir}/${name}-${set}-${k}.png`, img); out[set].bytes[k] = img.length; total += img.length;
  }
}
out.totalBytes = total;
writeFileSync(`${dir}/${name}.json`, JSON.stringify(out));
console.log(JSON.stringify({ S, BL, totalBytes: total, desk: out.desk.bytes, phone: out.phone.bytes }));
await b.close();
