#!/usr/bin/env node
// noiseTile.mjs <name> [period=1024] [store=64] (PAPER COST 1): the noise a generator would ship in place of feTurbulence
// (candidate C3n): the page's own turbulence (its seed, its frequencies, 2 octaves) drawn ONCE with stitchTiles="stitch"
// over a period x period square (the browser rounds each frequency to a whole number of cycles in the period, so the
// square tiles without a seam), its ALPHA (the only channel the mask's arithmetic reads) kept, scaled down to store x
// store, written as an alpha PNG at /home/user/scratch/noise/<name>-<store>.png. Scratch only.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from '../../site-ground/tools/lib/open.mjs';
import { params } from '/home/user/settlement-engine/scripts/generate-wash-outlines.mjs';
const require = createRequire(import.meta.url);
const sharp = require('/home/user/settlement-engine/node_modules/sharp');
const [name, P = '1024', S = '64'] = process.argv.slice(2);
const p = params(name);
const b = await chromium.launch();
const pg = await (await b.newContext({ viewport: { width: +P, height: +P }, deviceScaleFactor: 1 })).newPage();
await pg.setContent(`<html><body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="${P}" height="${P}" style="display:block">
<filter id="n" filterUnits="userSpaceOnUse" x="0" y="0" width="${P}" height="${P}" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${p.fx} ${p.fy}" numOctaves="${p.oct}" seed="${p.seed}" stitchTiles="stitch"/></filter>
<rect width="${P}" height="${P}" filter="url(#n)"/></svg></body></html>`);
const raw = await pg.screenshot({ omitBackground: true });
await b.close();
const alpha = await sharp(raw).extractChannel(3).resize(+S, +S, { kernel: 'cubic' }).raw().toBuffer();
const rgba = Buffer.alloc(+S * +S * 4); for (let i = 0; i < +S * +S; i++) rgba[i * 4 + 3] = alpha[i];
mkdirSync('/home/user/scratch/noise', { recursive: true });
const out = await sharp(rgba, { raw: { width: +S, height: +S, channels: 4 } }).png({ compressionLevel: 9 }).toBuffer();
writeFileSync(`/home/user/scratch/noise/${name}-${S}.png`, out);
console.log(JSON.stringify({ name, period: +P, store: +S, bytes: out.length }));
