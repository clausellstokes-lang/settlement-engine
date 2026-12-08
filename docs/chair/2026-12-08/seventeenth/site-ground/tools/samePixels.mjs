#!/usr/bin/env node
// samePixels.mjs: two served builds, one list of routes, both widths: the first screen and the whole page compared
// pixel for pixel, and the page's printed text (main's innerText, whitespace normalised) by sha256 with its count
// of words. SITE-GROUND 1's own check that parts 1 and 2 change nothing a visitor sees, until the guard lane's proof
// tool is joined (that tool is the proof; this is the seat's interim check).
//
//   node samePixels.mjs --a http://localhost:4181 --b http://localhost:4182 [--routes /terms,/pricing] [--widths 1440,390]
import { createHash } from 'node:crypto';
import { chromium, openPage, args } from './lib/open.mjs';
const o = args(process.argv.slice(2), { a: 'http://localhost:4181', b: 'http://localhost:4182', routes: '/create,/pricing,/terms,/privacy,/compendium/arcane-magic-as-economic-buffer,/gallery', widths: '1440,390' });
const browser = await chromium.launch();
async function shot(base, route, width) {
  const { ctx, p } = await openPage(browser, { base, route, width });
  await p.addStyleTag({ content: '*, *::before, *::after { animation-play-state: paused !important; transition: none !important; caret-color: transparent !important; } video { visibility: hidden !important; }' });
  await p.waitForTimeout(300);
  const first = await p.screenshot();
  const full = await p.screenshot({ fullPage: true });
  const text = await p.evaluate(() => (document.querySelector('main#main-content')?.innerText || '').replace(/\s+/g, ' ').trim());
  await ctx.close();
  return { first, full, text };
}
async function diff(x, y) {
  const page = await browser.newPage();
  const r = await page.evaluate(async ([x, y]) => {
    const load = async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return { w: i.width, h: i.height, d: g.getImageData(0, 0, i.width, i.height).data }; };
    const A = await load(x), B = await load(y);
    if (A.w !== B.w || A.h !== B.h) return { size: `${A.w}x${A.h} vs ${B.w}x${B.h}`, changed: null };
    let n = 0; for (let k = 0; k < A.d.length; k += 4) if (A.d[k] !== B.d[k] || A.d[k + 1] !== B.d[k + 1] || A.d[k + 2] !== B.d[k + 2]) n++;
    return { size: `${A.w}x${A.h}`, changed: n };
  }, [x.toString('base64'), y.toString('base64')]);
  await page.close();
  return r;
}
const sha = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16);
const words = (s) => (s.match(/\S+/g) || []).length;
for (const route of o.routes.split(',')) for (const w of o.widths.split(',')) {
  const A = await shot(o.a, route, +w), B = await shot(o.b, route, +w);
  const f = await diff(A.first, B.first), g = await diff(A.full, B.full);
  console.log(JSON.stringify({ route, width: +w, firstScreen: f, wholePage: g, text: sha(A.text) === sha(B.text) ? `EQUAL ${sha(A.text)}` : `DIFFERS ${sha(A.text)} / ${sha(B.text)}`, words: [words(A.text), words(B.text)] }));
}
await browser.close();
