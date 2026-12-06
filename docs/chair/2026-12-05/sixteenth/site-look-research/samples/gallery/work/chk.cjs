// chk.cjs: what lies under the Cnocby teaser at 390 while the page is scrolled as the measuring pass scrolls it
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs'); const M = require('./mountlib.cjs');
const G = '/tmp/claude-0/s/272501939186/scratchpad/samples/gallery';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => r.abort());
  await p.goto('http://localhost:4180/gallery', { waitUntil: 'domcontentloaded' }); await M.settle(p, 2500);
  await p.addStyleTag({ content: 'main#main-content > :not(.sg){display:none !important}' });
  const s = fs.readFileSync(G + '/gallery-empty-new.html', 'utf8');
  await p.evaluate((h) => { const r = document.createElement('div'); r.className = 'sg'; r.innerHTML = h; document.querySelector('main#main-content').appendChild(r); }, s);
  await p.addStyleTag({ content: fs.readFileSync(M.GRAMMAR, 'utf8') }); await p.addStyleTag({ content: fs.readFileSync(G + '/extra.css', 'utf8') });
  await p.waitForTimeout(800);
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += Math.round(844 * 0.6)) {
    await p.evaluate((yy) => window.scrollTo(0, yy), y); await p.waitForTimeout(200);
    const r = await p.evaluate(() => { const e = Array.from(document.querySelectorAll('.gx-card-body > p')).find((x) => x.textContent.startsWith('A mountain village')); const rg = document.createRange(); rg.selectNodeContents(e.firstChild); const out = [];
      for (const q of rg.getClientRects()) { if (q.top < 0 || q.bottom > innerHeight) continue; const st = document.elementsFromPoint(q.left + q.width / 2, q.top + q.height / 2).slice(0, 4).map((x) => x.tagName + '.' + String(x.className).slice(0, 40) + ' ' + getComputedStyle(x).position); out.push([Math.round(q.top), Math.round(q.width), st.join(' > ')]); } return out; });
    if (r.length) { console.log('y', y, JSON.stringify(r)); await p.screenshot({ path: `out/chk-${y}.png` }); }
  }
  await b.close();
})();
