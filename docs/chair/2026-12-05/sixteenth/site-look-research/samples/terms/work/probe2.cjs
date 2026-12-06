const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch();
  for (const w of [1440, 390]) {
  const ctx = await b.newContext({ viewport: { width: w, height: w<600?844:900 }, deviceScaleFactor: 1, locale: 'en-GB', isMobile: w<600, hasTouch: w<600 });
  const p = await ctx.newPage();
  await p.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
  await p.goto('http://localhost:4180/terms', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(400); try { await p.waitForSelector('[data-sf-route-loading]', { state: 'detached', timeout: 15000 }); } catch (_) {}
  await p.waitForTimeout(2500);
  console.log(w, JSON.stringify(await p.evaluate(() => {
    const cs = getComputedStyle(document.documentElement);
    const m = document.querySelector('main#main-content'); const pg = m.firstElementChild;
    const hdr = document.querySelector('header'); const ftr = document.querySelector('footer');
    const r = (e) => e ? (({x,y,width,height}) => [x,y,width,height].map(Math.round))(e.getBoundingClientRect()) : null;
    const wrap = document.querySelector('.page-painted');
    return { step: cs.getPropertyValue('--parchment-step-page'), pageBg: cs.getPropertyValue('--sem-page-bg'), ocType: cs.getPropertyValue('--oc-type-body'),
      main: r(m), page: r(pg), pagePad: getComputedStyle(pg).padding, pageKids: pg.children.length, hdr: r(hdr), hdrPos: hdr && getComputedStyle(hdr).position, hdrParentCls: hdr && String(hdr.parentElement.className), ftr: r(ftr), ftrPos: ftr && getComputedStyle(ftr).position, ftrInWrap: wrap.contains(ftr), hdrInWrap: wrap.contains(hdr),
      eyebrow: pg.querySelector('div > div > div').textContent, fixed: Array.from(document.querySelectorAll('body *')).filter(e => /fixed|sticky/.test(getComputedStyle(e).position)).map(e => e.tagName + '.' + String(e.className).slice(0,30) + ' ' + (e.getAttribute('aria-label')||'') + ' ' + r(e)) };
  })));
  await ctx.close(); }
  await b.close();
})();
