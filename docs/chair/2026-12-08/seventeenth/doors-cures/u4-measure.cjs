// UNIT 4 measure: the signed-in load's reads of saved maps and custom content, per OPEN page, per tier.
const { chromium } = require('playwright');
const { setup, newLog, settle } = require('./lib.cjs');
const BASE = process.argv[2] || 'http://localhost:4173';
const IDS = [{ n: 'free', tier: 'free' }, { n: 'premium', tier: 'premium' }];
const PAGES = ['/', '/create', '/settlements', '/account', '/compendium', '/gallery', '/screen'];
const WATCH = /saved_maps|custom_content|environment|content_pack/;
(async () => {
  const b = await chromium.launch();
  const out = [];
  for (const id of IDS) {
    for (const addr of PAGES) {
      const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
      const log = newLog(); await setup(ctx, id, log);
      const page = await ctx.newPage();
      const sizes = [];
      page.on('response', async (r) => { if (WATCH.test(r.url())) { try { const t = await r.text(); sizes.push(t.length); } catch { sizes.push(-1); } } });
      await page.goto(BASE + addr); await settle(page, 1500);
      const hits = log.req.filter((r) => WATCH.test(r.p)).map((r) => `${r.m} ${r.p}${decodeURIComponent(r.q)}`);
      out.push({ id: id.n, addr, landed: page.url().replace(BASE, ''), n: hits.length, hits: [...new Set(hits)], bytes: sizes });
      await ctx.close();
    }
  }
  await b.close();
  console.log(JSON.stringify(out, null, 1));
})();
