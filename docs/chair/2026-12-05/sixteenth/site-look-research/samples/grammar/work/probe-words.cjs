const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs');
const routes = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  for (const r of routes) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    await p.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (x) => x.abort());
    await p.goto('http://localhost:4180' + r, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(400); try { await p.waitForSelector('[data-sf-route-loading]', { state: 'detached', timeout: 15000 }); } catch (_) {}
    await p.waitForTimeout(3500);
    const t = await p.evaluate(() => (document.querySelector('main#main-content') || document.body).innerText);
    const f = '/tmp/claude-0/s/272501939186/scratchpad/samples/grammar/work/words' + r.replace(/[^a-z0-9]+/gi, '_') + '.txt';
    fs.writeFileSync(f, p.url() + '\n' + t);
    console.log(r, '->', p.url(), t.length);
    await ctx.close();
  }
  await b.close();
})();
