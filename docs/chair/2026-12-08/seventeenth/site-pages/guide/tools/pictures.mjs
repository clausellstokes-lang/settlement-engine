#!/usr/bin/env node
// pictures.mjs: the owner's pictures of the Guide, one viewport each, JPEG quality 70, at dsf 1 (each under 200 KB).
//   node pictures.mjs --base http://localhost:4181 --label base --out <dir> [--scroll 0|<y>|#id] [--width 1440]
import { chromium, openPage, args } from '../../../site-ground/tools/lib/open.mjs';
const a = args(process.argv.slice(2), { base: 'http://localhost:4181', label: 'base', out: '.', scroll: '0', width: 1440 });
const browser = await chromium.launch();
const { p } = await openPage(browser, { base: a.base, route: '/about/guide', width: a.width, dsf: 1 });
const s = String(a.scroll);
await p.evaluate((s) => {
  if (s.startsWith('#')) { const el = document.getElementById(s.slice(1)); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 70); }
  else window.scrollTo(0, +s);
}, s);
await p.waitForTimeout(800);
const name = `${a.out}/guide-${a.width}-${s.replace('#', '')}-${a.label}.jpg`;
await p.screenshot({ path: name, type: 'jpeg', quality: 70 });
console.log(name);
await browser.close();
