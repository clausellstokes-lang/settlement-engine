const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, r => r.abort());
  await p.goto('http://localhost:4180/pricing'); await p.waitForTimeout(3000);
  const t = await p.evaluate(() => document.querySelector('main').innerText);
  console.log(t);
  for (const d of await p.$$('main details')) await d.evaluate(e => e.open = true);
  const f = await p.evaluate(() => [...document.querySelectorAll('main details')].map(d => d.innerText).join('\n---\n'));
  console.log('=====FAQ OPEN\n' + f);
  await b.close();
})();
