const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch();
  for (const w of [1440, 390]) {
    const ctx = await b.newContext({ viewport: { width: w, height: w<600?844:900 }, isMobile: w<600, hasTouch: w<600 });
    const p = await ctx.newPage(); await p.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());
    await p.goto('http://localhost:4180/pricing'); await p.waitForTimeout(4000);
    console.log(w, JSON.stringify(await p.evaluate(() => {
      const R = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; };
      const m = document.querySelector('main#main-content'); const s = getComputedStyle(m);
      const wrap = document.querySelector('.page-painted, .page-bg');
      const hang = document.querySelector('.sf-arrow-hang'); let hb = 0, hr = 0; if (hang) for (const e of hang.querySelectorAll('*')) { const r = e.getBoundingClientRect(); if (r.height) { hb = Math.max(hb, r.bottom); hr = Math.max(hr, r.right); } }
      const fixed = Array.from(document.querySelectorAll('body *')).filter(e => /fixed|sticky/.test(getComputedStyle(e).position)).map(e => e.tagName + '.' + String(e.className).slice(0,40) + ' ' + getComputedStyle(e).position + ' ' + JSON.stringify(R(e)));
      const fonts = Array.from(document.fonts).map(f => f.family + ' ' + f.weight + ' ' + f.style + ' ' + f.status);
      return { headerH: getComputedStyle(document.documentElement).getPropertyValue('--sf-header-h'), header: R(document.querySelector('header')), main: R(m), pad: s.padding, wrapCls: wrap && wrap.className, wrapBg: wrap && getComputedStyle(wrap).backgroundAttachment, hangBottom: hb, hangRight: hr, footer: R(document.querySelector('footer')), fixed, fonts, semPage: getComputedStyle(document.documentElement).getPropertyValue('--sem-page-bg'), step: getComputedStyle(document.documentElement).getPropertyValue('--parchment-step-card') };
    })));
    await ctx.close();
  }
  await b.close();
})();
