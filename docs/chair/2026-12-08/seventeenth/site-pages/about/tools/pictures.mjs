#!/usr/bin/env node
// pictures.mjs: THE OWNER'S PICTURES OF ONE PAGE, base beside tip (SITE-PAGE ABOUT, 2026-12-08; the start file's
// "PICTURES FIRST"): a viewport each, never a whole page; the top of the page and one screen from its middle (the
// section named by --mid, scrolled under the header), at 1440 and at 390; JPEG at quality 70.
//
//   node docs/chair/2026-12-08/seventeenth/site-pages/about/tools/pictures.mjs --base http://localhost:4181 \
//        --tip http://localhost:4182 --route /about/what-this-is --mid '#how-it-works' --name about --out <dir> [--dsf 2]
//
// Writes <out>/<name>-<1440|390>-<top|middle>-<base|tip>.jpg (eight files).
import { chromium, openPage, args } from '../../../site-ground/tools/lib/open.mjs';

const a = args(process.argv.slice(2), { route: '/', mid: 'h2', name: 'page', out: '.', dsf: 2 });
const browser = await chromium.launch();
for (const width of [1440, 390]) {
  for (const [side, base] of [['base', a.base], ['tip', a.tip]]) {
    const { ctx, p } = await openPage(browser, { base, route: a.route, width, dsf: a.dsf });
    await p.addStyleTag({ content: '*{caret-color:transparent!important}' });
    await p.screenshot({ path: `${a.out}/${a.name}-${width}-top-${side}.jpg`, type: 'jpeg', quality: 70 });
    await p.evaluate((sel) => { const e = document.querySelector(sel); if (e) { e.scrollIntoView({ block: 'start' }); window.scrollBy(0, -140); } }, a.mid);
    await p.waitForTimeout(600);
    await p.screenshot({ path: `${a.out}/${a.name}-${width}-middle-${side}.jpg`, type: 'jpeg', quality: 70 });
    await ctx.close();
  }
}
await browser.close();
