#!/usr/bin/env node
// c2make.mjs <base> <name> <dist> (PAPER COST 1): C2's images for one page, made so its RUNTIME cost can be measured: the
// page's own mask (today's SVG, desk at 1440 and phone at 390) is drawn once on a transparent page at the paper box's
// size there, and its four bands are cut out as ALPHA PNGs (left and right the whole height, top and bottom the length
// between the side bands): <dist>/__c2/<name>-<desk|phone>-<L|R|T|B>.png, served beside the build (scratch only), with
// the geometry in <dist>/__c2/<name>.json. They hold today's pixels at that one geometry: a build's generator could not
// know a page's height, which is C2's own problem (STATE says how). Also writes, for the bytes, the tile a generator
// WOULD ship (a 1024 px run of each side band, the top and bottom bands, the four corners) as alpha PNG and alpha WebP.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium, openPage } from '../../site-ground/tools/lib/open.mjs';
import { params, svg } from '/home/user/settlement-engine/scripts/generate-wash-outlines.mjs';
import { phoneOf } from './plants.mjs';
const require = createRequire(import.meta.url);
const sharp = require('/home/user/settlement-engine/node_modules/sharp');
const [base, name, dist] = process.argv.slice(2);
const dir = `${dist}/__c2`; mkdirSync(dir, { recursive: true });
const tiles = '/home/user/scratch/c2tiles'; mkdirSync(tiles, { recursive: true });
const b = await chromium.launch();
const geo = {};
for (const [kind, width] of [['desk', 1440], ['phone', 390]]) {
  const { ctx, p } = await openPage(b, { base, route: '/' + name, width });
  const box = await p.evaluate(() => { const m = document.querySelector('main#main-content'); const cs = getComputedStyle(m, '::before'); return { w: parseFloat(cs.width), h: parseFloat(cs.height) }; });
  await ctx.close();
  const q = kind === 'desk' ? params(name) : phoneOf(params(name));
  const W = Math.round(box.w), H = Math.ceil(box.h);
  const ctx2 = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const p2 = await ctx2.newPage();
  await p2.setContent(`<html><body style="margin:0;background:transparent"><img style="display:block;width:${box.w}px;height:${box.h}px" src="data:image/svg+xml,${encodeURIComponent(svg(q))}"></body></html>`);
  await p2.waitForTimeout(500);
  const shot = async (clip) => sharp(await p2.screenshot({ clip, omitBackground: true })).png({ compressionLevel: 9 }).toBuffer();
  const cuts = { L: { x: 0, y: 0, width: q.dl, height: H }, R: { x: W - q.dr, y: 0, width: q.dr, height: H },
    T: { x: q.dl, y: 0, width: W - q.dl - q.dr, height: q.dt }, B: { x: q.dl, y: H - q.db, width: W - q.dl - q.dr, height: q.db } };
  for (const [k, c] of Object.entries(cuts)) writeFileSync(`${dir}/${name}-${kind}-${k}.png`, await shot(c));
  // the tiles a generator would ship (for the bytes only)
  const tc = { side: { x: 0, y: q.dt, width: q.dl, height: 1024 }, sideR: { x: W - q.dr, y: q.dt, width: q.dr, height: 1024 },
    top: { x: q.dl, y: 0, width: W - q.dl - q.dr, height: q.dt }, bottom: cuts.B,
    cTL: { x: 0, y: 0, width: q.dl, height: q.dt }, cTR: { x: W - q.dr, y: 0, width: q.dr, height: q.dt },
    cBL: { x: 0, y: H - q.db, width: q.dl, height: q.db }, cBR: { x: W - q.dr, y: H - q.db, width: q.dr, height: q.db } };
  for (const [k, c] of Object.entries(tc)) {
    const raw = await p2.screenshot({ clip: c, omitBackground: true });
    writeFileSync(`${tiles}/${name}-${kind}-${k}.png`, await sharp(raw).png({ compressionLevel: 9, palette: false }).toBuffer());
    writeFileSync(`${tiles}/${name}-${kind}-${k}.webp`, await sharp(raw).webp({ quality: 80, alphaQuality: 80 }).toBuffer());
  }
  geo[kind] = { W: box.w, H: box.h, dl: q.dl, dr: q.dr, dt: q.dt, db: q.db };
  await ctx2.close();
}
writeFileSync(`${dir}/${name}.json`, JSON.stringify(geo));
console.log(JSON.stringify({ name, geo }));
await b.close();
