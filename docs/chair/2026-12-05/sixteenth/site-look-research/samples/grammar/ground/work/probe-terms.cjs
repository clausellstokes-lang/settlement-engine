const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => r.abort());
  await p.goto('http://localhost:4180/terms', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(3000);
  const h = await p.evaluate(() => document.querySelector('main#main-content').innerHTML);
  require('fs').writeFileSync(process.argv[2], h); console.log(h.length, h.slice(0, 1500));
  console.log(await p.evaluate(() => [document.querySelector('.page-painted')?.className, document.querySelector('.page-bg')?.className]));
  await b.close(); })();
