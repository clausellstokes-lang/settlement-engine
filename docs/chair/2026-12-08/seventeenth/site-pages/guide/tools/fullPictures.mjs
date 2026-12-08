#!/usr/bin/env node
// fullPictures.mjs: SITE-PAGE GUIDE 2's full pictures of the Guide, base beside tip, one viewport each, JPEG quality 70,
// dsf 1. At 1440 each view is two files (base, tip); at 390 each view is ONE file holding the base's phone screen
// beside the tip's (so the set stays under sixteen files).
//   node fullPictures.mjs --base http://localhost:4181 --tip http://localhost:4182 --out <dir>
// The five views: the top with the index; one numbered list (Quick start's steps); the Reference's ruled list (the
// Compendium links); the questions (the FAQ part); the Living world with its mark (the thesis head).
import { writeFileSync } from 'node:fs';
import { chromium, openPage, args } from '../../../site-ground/tools/lib/open.mjs';
const a = args(process.argv.slice(2), { base: 'http://localhost:4181', tip: 'http://localhost:4182', out: '.' });
const VIEWS = [
  ['1-top', null],
  ['2-numbered-list', { text: 'Your first settlement' }],
  ['3-reference-list', { text: 'Look it up in the Compendium' }],
  ['4-questions', { id: 'faq' }],
  ['5-living-world-mark', { text: 'Forge a settlement, then run its region for years.' }],
];
const browser = await chromium.launch();
async function shot(server, width, target) {
  const { p } = await openPage(browser, { base: server, route: '/about/guide', width, dsf: 1 });
  await p.evaluate((t) => {
    if (!t) return window.scrollTo(0, 0);
    const el = t.id ? document.getElementById(t.id)
      : [...document.querySelectorAll('main h2, main h3')].find((h) => h.textContent.trim() === t.text);
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 90);
  }, target);
  await p.waitForTimeout(800);
  const buf = await p.screenshot({ type: 'jpeg', quality: 70 });
  await p.context().close();
  return buf;
}
for (const [name, target] of VIEWS) {
  for (const [label, server] of [['base', a.base], ['tip', a.tip]]) {
    const f = `${a.out}/guide-1440-${name}-${label}.jpg`; writeFileSync(f, await shot(server, 1440, target)); console.log(f);
  }
  const [b, t] = [await shot(a.base, 390, target), await shot(a.tip, 390, target)];
  const ctx = await browser.newContext({ viewport: { width: 800, height: 844 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const img = (x) => `data:image/jpeg;base64,${x.toString('base64')}`;
  await p.setContent(`<body style="margin:0;background:#333;display:flex;gap:20px"><img src="${img(b)}" width="390"><img src="${img(t)}" width="390"></body>`);
  const f = `${a.out}/guide-390-${name}-base-beside-tip.jpg`;
  writeFileSync(f, await p.screenshot({ type: 'jpeg', quality: 70 })); console.log(f);
  await ctx.close();
}
await browser.close();
