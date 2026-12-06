const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch();
  for (const route of process.argv.slice(2)) for (const w of [1440, 390]) {
    const ctx = await b.newContext({ viewport: { width: w, height: w<600?844:900 }, deviceScaleFactor: 1, locale:'en-GB', isMobile: w<600, hasTouch: w<600 });
    const p = await ctx.newPage(); let out=0;
    await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => { out++; r.abort(); });
    await p.goto('http://localhost:4180'+route); await p.waitForTimeout(400);
    try { await p.waitForSelector('[data-sf-route-loading]', { state: 'detached', timeout: 15000 }); } catch (_) {}
    await p.waitForTimeout(2000);
    const r = await p.evaluate(() => {
      const R = (e) => { if(!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y+scrollY), Math.round(r.width), Math.round(r.height)]; };
      const wr = document.querySelector('.page-painted, .page-bg');
      const m = document.querySelector('main#main-content');
      return { url: location.pathname, wrapCls: wr && wr.className, wrapBg: wr && getComputedStyle(wr).getPropertyValue('--page-bg'), wrap: R(wr),
        wrapChildren: wr && Array.from(wr.children).map(k => k.tagName+'.'+k.className.toString().slice(0,40)+' '+JSON.stringify(R(k))),
        main: R(m), mainPad: m && getComputedStyle(m).padding, kids: m && Array.from(m.children).map(k => k.tagName+'.'+k.className.toString().slice(0,40)+' '+JSON.stringify(R(k))+' maxw='+getComputedStyle(k).maxWidth),
        header: R(document.querySelector('header')), hh: getComputedStyle(document.documentElement).getPropertyValue('--sf-header-h'),
        footer: R(document.querySelector('footer')), docH: document.documentElement.scrollHeight, semBg: getComputedStyle(document.documentElement).getPropertyValue('--sem-page-bg') };
    });
    console.log(route, w, 'out='+out, JSON.stringify(r, null, 0));
    await ctx.close();
  }
  await b.close();
})();
