// probe.cjs: open the landing as it is today, report timing and structure. Requests off localhost aborted.
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const w = +process.argv[2] || 1440; const out = process.argv[3] || 'probe';
(async () => {
  const b = await chromium.launch();
  const phone = w < 600;
  const ctx = await b.newContext({ viewport: { width: w, height: phone ? 844 : 900 }, deviceScaleFactor: 1, locale: 'en-GB', isMobile: phone, hasTouch: phone });
  const p = await ctx.newPage(); let outside = 0;
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => { outside++; return r.abort(); });
  const t0 = Date.now();
  await p.goto('http://localhost:4180/', { waitUntil: 'domcontentloaded', timeout: 45000 });
  console.log('dom', Date.now() - t0);
  await p.waitForTimeout(4000);
  console.log('url', p.url());
  await p.screenshot({ path: out + '-first.png' });
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  console.log('H', H);
  for (let y = 0; y < H; y += 700) { await p.evaluate((yy) => scrollTo(0, yy), y); await p.waitForTimeout(250); }
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(800);
  const info = await p.evaluate(() => {
    const m = document.querySelector('main#main-content');
    const rows = [];
    for (const e of m.querySelectorAll('h1,h2,h3,p,button,a,figcaption,li,span,div')) {
      if ([...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim())) {
        const r = e.getBoundingClientRect(); if (!r.width) continue;
        const s = getComputedStyle(e);
        rows.push([Math.round(r.top + scrollY), e.tagName, s.fontSize, [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue.trim()).join(' ').slice(0, 140)]);
      }
    }
    return { H: document.documentElement.scrollHeight, rows, imgs: [...document.images].map((i) => [i.src.slice(-60), i.complete, i.loading]) };
  });
  require('fs').writeFileSync(out + '-info.json', JSON.stringify(info, null, 1));
  console.log('rows', info.rows.length, 'imgs', info.imgs.length, 'outside', outside);
  await ctx.close(); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
