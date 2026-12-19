// CURES AFTER 14, C3 part two's pictures: each Compendium section page that moves, old (the lane's tip before the unit, built)
// beside new (after it, built), at 1440 and 390, framed from the page's head down past the start of its list, one sheet a page
// and width (old left, new right). node c3Pictures.shots.mjs <outDir> [oldUrl] [newUrl]. A record, not a test.
import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
import { mkdirSync } from 'node:fs';
const [OUT, OLD = 'http://localhost:4301', NEW = 'http://localhost:4302'] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const PAGES = ['tiers', 'economy', 'institutions', 'operations', 'living-world'];
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
for (const tab of PAGES) {
  for (const W of [1440, 390]) {
    const phone = W < 600;
    const shots = [];
    for (const base of [OLD, NEW]) {
      const ctx = await b.newContext({ deviceScaleFactor: 1, viewport: { width: W, height: 1800 }, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce' });
      const p = await ctx.newPage();
      await p.goto(`${base}/compendium/${tab}`); await p.waitForTimeout(2500);
      await p.evaluate(() => document.fonts.ready); await p.mouse.move(0, 0);
      // the phone's fixed bottom bar would stand over the middle of a full-page capture: it is hidden for the picture alone
      await p.evaluate(() => { for (const el of document.querySelectorAll('body *')) { const cs = getComputedStyle(el); if (cs.position === 'fixed' && parseFloat(cs.bottom) === 0 && el.getBoundingClientRect().top > 400) el.style.visibility = 'hidden'; } });
      // a window 1800 px tall (the page's foot and the phone's bar stand below the frame); frame: the sheet's top to the second heading of the list (the tiers page: its second heading), at most 1700 px
      const clip = await p.evaluate((w) => {
        const sheet = document.querySelector('.sg-sheet'); const r = sheet.getBoundingClientRect();
        const hs = [...document.querySelectorAll('[data-compendium-filter-root] h2')];
        const end = hs[1] ? hs[1].getBoundingClientRect().top + window.scrollY + 40 : r.top + window.scrollY + 1200;
        const top = Math.max(0, r.top + window.scrollY - 16);
        return { x: 0, y: top, width: w, height: Math.min(1700, end - top) };
      }, W);
      shots.push(await p.screenshot({ clip })); // a tall window, so no fixed foot or bar is caught across the frame
      await ctx.close();
    }
    // the sheet: old beside new, by an html page of two images
    const ctx = await b.newContext({ viewport: { width: W * 2 + 24, height: 400 }, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    const img = (buf) => `data:image/png;base64,${buf.toString('base64')}`;
    await p.setContent(`<body style="margin:0;background:#fff;font:14px sans-serif"><div style="display:flex;gap:24px;align-items:flex-start">
      <div><div style="padding:4px">OLD (lane tip before C3 part two)</div><img src="${img(shots[0])}"></div>
      <div><div style="padding:4px">NEW (after)</div><img src="${img(shots[1])}"></div></div></body>`);
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${OUT}/c3-${tab}-${W}.png`, fullPage: true });
    await ctx.close();
  }
}
await b.close();
