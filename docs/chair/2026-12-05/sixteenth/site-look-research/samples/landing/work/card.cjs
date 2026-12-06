// card.cjs: the Realm timeline card's lines as served (to check the paragraph against it). Requests off localhost aborted.
const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => r.abort());
  await p.goto('http://localhost:4180/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(3000);
  const H = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < H; y += 600) { await p.evaluate((yy) => scrollTo(0, yy), y); await p.waitForTimeout(100); }
  const t = await p.evaluate(() => document.querySelector('main').innerText); const i = t.indexOf('Week 1'); console.log(t.slice(i - 50, i + 900)); await b.close(); })();
