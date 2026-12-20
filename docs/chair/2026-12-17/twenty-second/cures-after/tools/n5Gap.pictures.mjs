// CURES AFTER 14, unit (5) built (the chair's ruling (B)): the Institutions page's size filter row, old (4310: the lane before the
// unit, built) beside new (4311: after, built), at 1440 with the pointer on "Thorpe" and at 390 at rest (nothing hovers on a phone).
// A window 1800 px tall, so the page's fixed foot stands below the frame. node n5Gap.pictures.mjs <outDir>. A record, not a test.
import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
const [OUT] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
for (const W of [1440, 390]) {
  const shots = [];
  for (const port of [4310, 4311]) {
    const phone = W < 600;
    const ctx = await b.newContext({ viewport: { width: W, height: 1800 }, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    await p.goto(`http://localhost:${port}/compendium/institutions`); await p.waitForTimeout(2500); await p.evaluate(() => document.fonts.ready);
    const row = p.locator('.cx-filters').first(); await row.scrollIntoViewIfNeeded(); await p.mouse.move(0, 0); await p.waitForTimeout(300);
    if (!phone) { await p.locator('.cx-filters button').nth(1).hover(); await p.waitForTimeout(400); }
    const r = await row.boundingBox();
    shots.push(await p.screenshot({ clip: { x: Math.max(0, r.x - 30), y: r.y - 24, width: Math.min(W - Math.max(0, r.x - 30), r.width + 60), height: r.height + 48 } }));
    await ctx.close();
  }
  const ctx = await b.newContext({ viewport: { width: 900, height: 300 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  const img = (buf) => `data:image/png;base64,${buf.toString('base64')}`;
  await p.setContent(`<body style="margin:0;background:#fff;font:13px sans-serif"><div style="padding:4px">OLD (gap 5 px)${W < 600 ? ', at rest' : ', pointer on Thorpe'}</div><img src="${img(shots[0])}"><div style="padding:4px">NEW (gap 27 px)</div><img src="${img(shots[1])}"></body>`);
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${OUT}/n5-gap-institutions-filter-${W}.png`, fullPage: true });
  await ctx.close();
}
await b.close();
