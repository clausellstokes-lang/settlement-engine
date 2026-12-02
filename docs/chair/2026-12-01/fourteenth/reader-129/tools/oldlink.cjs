const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const [tag, base] of [['tip', 'http://localhost:5173'], ['line', 'http://localhost:5174']]) {
    for (const path of ['/world/w1.eyJzIjoiYWJjIn0.12ab', '/world', '/world/anything']) {
      const p = await b.newPage();
      const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 100)));
      await p.goto(base + path); await p.waitForTimeout(5000);
      const out = await p.evaluate(() => ({ url: location.pathname, title: document.title, h1: [...document.querySelectorAll('h1,h2')].map((e) => e.innerText.trim()).filter(Boolean).slice(0, 3), robots: document.querySelector('meta[name="robots"]')?.content || null, text: document.body.innerText.replace(/\s+/g, ' ').slice(0, 220) }));
      console.log(tag, path, JSON.stringify(out), errs.length ? 'ERRS ' + errs.join(' | ') : '');
      await p.close();
    }
  }
  await b.close();
})();
