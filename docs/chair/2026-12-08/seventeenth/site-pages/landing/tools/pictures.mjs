#!/usr/bin/env node
// pictures.mjs: the landing's stops at 1440, today beside rebuilt, one viewport each (SITE-PAGE LANDING 4, unit 1).
//
//   node docs/chair/2026-12-08/seventeenth/site-pages/landing/tools/pictures.mjs \
//        --left http://localhost:4181 --right http://localhost:4182 --out <dir> [--stops forge,realm,closer] [--prefix 15]
//
// Each served build is opened signed out at 1440 by 900 (lib/landing.mjs: requests off localhost aborted), walked by
// real screens so the lazy parts mount, then each stop is brought to the top of the viewport by its id and the
// viewport taken (never a whole page). The two shots are set side by side with a 24 px gap and written as one JPEG,
// quality 70, under 200 KB (the width is stepped down until it is).
import sharp from 'sharp';
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium, args, openLanding, settleFonts, scrollThrough } from './lib/landing.mjs';

const a = args(process.argv.slice(2), { left: 'http://localhost:4181', right: 'http://localhost:4182', out: '.', stops: 'forge,realm,closer', prefix: '15' });
const stops = String(a.stops).split(',');
mkdirSync(a.out, { recursive: true });
const browser = await chromium.launch();

async function shots(base) {
  const { ctx, p, outside } = await openLanding(browser, { base, width: 1440 });
  await settleFonts(p);
  await scrollThrough(p, { dwell: 900 });
  const out = {};
  for (const id of stops) {
    const found = await p.evaluate((id) => { const el = document.getElementById(id); if (!el) return false; el.scrollIntoView({ block: 'start' }); return true; }, id);
    if (!found) throw new Error(`#${id} not found on ${base}`);
    await p.waitForTimeout(1500);
    out[id] = await p.screenshot({ type: 'png' });
  }
  await ctx.close();
  return { out, outside: outside.length };
}

const L = await shots(a.left);
const R = await shots(a.right);
await browser.close();

let n = +a.prefix;
for (const id of stops) {
  const gap = 24;
  const pair = await sharp({ create: { width: 1440 * 2 + gap, height: 900, channels: 3, background: '#ffffff' } })
    .composite([{ input: L.out[id], left: 0, top: 0 }, { input: R.out[id], left: 1440 + gap, top: 0 }])
    .png().toBuffer();
  let width = 1440 * 2 + gap; let buf;
  for (;;) {
    buf = await sharp(pair).resize({ width }).jpeg({ quality: 70, mozjpeg: true }).toBuffer();
    if (buf.length < 200 * 1024 || width < 1200) break;
    width = Math.round(width * 0.9);
  }
  const name = `${String(n).padStart(2, '0')}-landing-1440-${id}-today-rebuilt.jpg`;
  writeFileSync(`${a.out}/${name}`, buf);
  console.log(`${name}\t${buf.length} B\t${width} px wide`);
  n += 1;
}
console.log(`requests off localhost aborted: left ${L.outside}, right ${R.outside}`);
