#!/usr/bin/env node
// c2pmake.mjs <name> <dist> [store=4] (PAPER COST 1): candidate C2' (the uneven edge drawn ahead of time, fitting any box),
// its images for one page, made as a generator would make them (here with the browser's own feTurbulence; a build would
// carry the same noise in Node). One noise torus per set (desk: x period = the sheet's width, 1040 working or 666 reading;
// phone: 390), y period P = 1024, the page's seed and frequencies, stitchTiles so it wraps without a seam; from it the
// edge's alpha = clamp(1.7 (f - 0.5 + 1.25 * 4f(1-f) * (2n - 1)) + 0.5), the generator's own formula, with f the band's
// ramp (the product of the two ramps in a corner). Eight alpha images a set: the two side tiles (repeated by `round`
// between the head and foot bands, so the phase is 0 at both joins), the head and foot bands (stretched between the side
// bands, so their ends meet the corners), the four corners (fixed). Each is stored at 1/store of its size (the noise and
// the ramps are smooth) and stretched back by mask-size. Writes <dist>/__c2p/<name>-<set>-<piece>.png and the geometry.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from '../../site-ground/tools/lib/open.mjs';
import { params } from '/home/user/settlement-engine/scripts/generate-wash-outlines.mjs';
import { phoneOf } from './plants.mjs';
const require = createRequire(import.meta.url);
const sharp = require('/home/user/settlement-engine/node_modules/sharp');
const [name, dist, st = '4'] = process.argv.slice(2);
const S = +st; const P = 1024;
const SHEET = { terms: 666, pricing: 1040 };
const dir = `${dist}/__c2p`; mkdirSync(dir, { recursive: true });
const b = await chromium.launch();
const out = { P, S };
let total = 0;
for (const [set, q, Ld] of [['desk', params(name), SHEET[name]], ['phone', phoneOf(params(name)), 390]]) {
  const pg = await (await b.newContext({ viewport: { width: Ld, height: P }, deviceScaleFactor: 1 })).newPage();
  await pg.setContent(`<html><body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="${Ld}" height="${P}" style="display:block"><filter id="n" filterUnits="userSpaceOnUse" x="0" y="0" width="${Ld}" height="${P}" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${q.fx} ${q.fy}" numOctaves="${q.oct}" seed="${q.seed}" stitchTiles="stitch"/></filter><rect width="${Ld}" height="${P}" filter="url(#n)"/></svg></body></html>`);
  const N = await sharp(await pg.screenshot({ omitBackground: true })).extractChannel(3).raw().toBuffer();
  await pg.context().close();
  const n = (x, y) => N[(((y % P) + P) % P) * Ld + (((x % Ld) + Ld) % Ld)] / 255;
  const F = (f, v) => { const e = 4 * f * (1 - f); return Math.min(1, Math.max(0, 1.7 * (f - 0.5 + 1.25 * e * (2 * v - 1)) + 0.5)); };
  const { dl, dr, dt, db } = q;
  const up = (i, d) => (i + 0.5) / d, down = (i, d) => 1 - (i + 0.5) / d;
  const pieces = {
    L: [dl, P, (x, y) => F(up(x, dl), n(x + Ld - dl, y))],
    R: [dr, P, (x, y) => F(down(x, dr), n(x, y))],
    T: [Ld, dt, (x, y) => F(up(y, dt), n(x, y + P - dt))],
    B: [Ld, db, (x, y) => F(down(y, db), n(x, y))],
    TL: [dl, dt, (x, y) => F(up(x, dl) * up(y, dt), n(x + Ld - dl, y + P - dt))],
    TR: [dr, dt, (x, y) => F(down(x, dr) * up(y, dt), n(x, y + P - dt))],
    BL: [dl, db, (x, y) => F(up(x, dl) * down(y, db), n(x + Ld - dl, y))],
    BR: [dr, db, (x, y) => F(down(x, dr) * down(y, db), n(x, y))],
  };
  out[set] = { ...q, Ld, bytes: {} };
  for (const [k, [w, h, fn]] of Object.entries(pieces)) {
    const px = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) px[(y * w + x) * 4 + 3] = Math.round(255 * fn(x, y));
    const img = await sharp(px, { raw: { width: w, height: h, channels: 4 } })
      .resize(Math.max(1, Math.round(w / S)), Math.max(1, Math.round(h / S)), { kernel: 'cubic', fit: 'fill' }).png({ compressionLevel: 9 }).toBuffer();
    writeFileSync(`${dir}/${name}-${set}-${k}.png`, img); out[set].bytes[k] = img.length; total += img.length;
  }
}
out.totalBytes = total;
writeFileSync(`${dir}/${name}.json`, JSON.stringify(out));
console.log(JSON.stringify(out));
await b.close();
