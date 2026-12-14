#!/usr/bin/env node
// pictures.mjs: the owner's pictures of a page, base beside tip (SITE-PAGE FOUNDERS; the start file's PICTURES step).
//
//   node pictures.mjs --base http://localhost:4181 --tip http://localhost:4182 --route /first-hundred --name first-hundred --out <dir>
//
// For each width (1440 x 900 at dsf 1, 390 x 844 at dsf 2) and each build (base, tip): the top of the page, and one
// screen from its middle (scrolled so the page's middle stands at the screen's middle; the top again when the page is
// one screen high). A viewport each, never a whole page; JPEG at quality 70. Motion reduced, fonts awaited, the pointer
// parked outside the page. Prints each file with its size.
import { chromium } from 'playwright';
import { statSync } from 'node:fs';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const builds = { base: arg('base'), tip: arg('tip') };
const route = arg('route'); const name = arg('name'); const out = arg('out');
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
for (const [w, h, dsf] of [[1440, 900, 1], [390, 844, 2]]) {
  for (const [which, url] of Object.entries(builds)) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    await p.route('**/*', (r) => (/^https?:\/\/localhost/.test(r.request().url()) ? r.continue() : r.abort()));
    await p.goto(url + route, { waitUntil: 'networkidle' });
    await p.evaluate(async () => { await document.fonts.ready; });
    await p.mouse.move(w - 1, h - 1);
    await p.waitForTimeout(400);
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    for (const [part, y] of [['top', 0], ['middle', Math.max(0, Math.round(H / 2 - h / 2))]]) {
      await p.evaluate((yy) => window.scrollTo(0, yy), y); await p.waitForTimeout(300);
      const f = `${out}/${name}-${w}-${which}-${part}.jpg`;
      await p.screenshot({ path: f, type: 'jpeg', quality: 70 });
      console.log(f, statSync(f).size, `scrollY ${y} of ${H}`);
    }
    await ctx.close();
  }
}
await browser.close();
