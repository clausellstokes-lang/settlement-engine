const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch();
  for (const w of [1440, 390]) {
    const ctx = await b.newContext({ viewport: { width: w, height: w<600?844:900 }, deviceScaleFactor: 1, isMobile: w<600, hasTouch: w<600 });
    const p = await ctx.newPage(); await p.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
    await p.goto('http://localhost:4180/terms'); await p.waitForTimeout(3000);
    console.log(w, JSON.stringify(await p.evaluate(() => { const m = document.querySelector('main#main-content'); const s = getComputedStyle(m); const pr = m.parentElement; const kids = Array.from(m.children).map(k => k.tagName + ' ' + JSON.stringify(k.getBoundingClientRect())); const hang = document.querySelector('.sf-arrow-hang'); const hr = Array.from(hang.querySelectorAll('*')).map(e => { const r = e.getBoundingClientRect(); return [e.tagName, Math.round(r.x), Math.round(r.y), Math.round(r.right), Math.round(r.bottom)]; }); return { pad: s.padding, margin: s.margin, kids, hang: hr, ftr: JSON.stringify(document.querySelector('footer').getBoundingClientRect()), mainR: JSON.stringify(m.getBoundingClientRect()) }; })));
    await ctx.close();
  }
  await b.close();
})();
