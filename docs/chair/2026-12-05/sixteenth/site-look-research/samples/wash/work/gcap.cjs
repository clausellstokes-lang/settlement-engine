// gcap.cjs: the grammar specimen (copied into work/grammar-copy) on the Pricing shell, as Sheet / Wash at 50, 62 and 75 percent,
// first screen and one screen scrolled, at 1440. usage: node gcap.cjs <outdir> <dsf> [measure]
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs'); const path = require('path');
const W = path.resolve(__dirname, '..'); const G = path.join(__dirname, 'grammar-copy');
const WA = ['css/wash-pricing-A.css', 'wash.css', 'wash-grammar.css'];
const V = { sheet: [], w50: [...WA, { content: '.page-painted { --wash-veil: 0.5; }' }], w62: [...WA, { content: '.page-painted { --wash-veil: 0.62; }' }], w75: [...WA, { content: '.page-painted { --wash-veil: 0.75; }' }] };
(async () => {
  const [out, dsf] = process.argv.slice(2); const b = await chromium.launch();
  const frag = fs.readFileSync(path.join(G, 'specimen.html'), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  for (const [v, css] of Object.entries(V)) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: +dsf, locale: 'en-GB' });
    const p = await ctx.newPage(); let outside = 0;
    await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => { outside++; return r.abort(); });
    await p.goto('http://localhost:4180/pricing', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(400);
    try { await p.waitForSelector('[data-sf-route-loading]', { state: 'detached', timeout: 15000 }); } catch (_) {}
    await p.waitForTimeout(2000);
    await p.addStyleTag({ content: 'main#main-content > :not(.sg){display:none !important}' });
    await p.evaluate((h) => { const m = document.querySelector('main#main-content'); const r = document.createElement('div'); r.className = 'sg'; r.innerHTML = h; m.appendChild(r); }, frag);
    await p.addStyleTag({ content: fs.readFileSync(path.join(G, 'site-grammar.css'), 'utf8') });
    for (const c of css) await p.addStyleTag({ content: typeof c === 'string' ? fs.readFileSync(path.join(W, c), 'utf8') : c.content });
    await p.evaluate(async () => { for (const f of ['16px Lora', 'bold 16px Lora', 'italic 16px Lora', '16px Nunito', 'bold 16px Nunito']) { try { await document.fonts.load(f); } catch (_) {} } await document.fonts.ready; });
    await p.waitForTimeout(600);
    await p.screenshot({ path: path.join(out, `grammar-${v}-1440-top.png`) });
    console.log(v, 'first line', JSON.stringify(await p.evaluate(require('./firstline.cjs').FIRST)));
    await p.evaluate(() => window.scrollTo(0, innerHeight)); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(out, `grammar-${v}-1440-mid.png`) });
    console.log(v, 'outside', outside);
    await ctx.close();
  }
  await b.close();
})();
