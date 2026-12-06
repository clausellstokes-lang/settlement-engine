// The section today at 390 runs about 95 screens; its whole-page picture is cut at the first 12 screens (10,128 px).
const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'en-GB', isMobile: true, hasTouch: true });
  const p = await ctx.newPage(); let out = 0;
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => { out++; return r.abort(); });
  await p.goto('http://localhost:4180/compendium/institutions', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(4000); await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(500);
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  await p.screenshot({ path: process.argv[2], fullPage: true, clip: { x: 0, y: 0, width: 390, height: 844 * 12 } });
  console.log('height', H, 'screens', (H / 844).toFixed(1), 'outside', out);
  await b.close();
})();
