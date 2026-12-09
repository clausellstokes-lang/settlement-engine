// R2 probe: what Chromium itself reports to the product's keyboard formula when the visual
// viewport shrinks without a keyboard (a pinch zoom, set through the DevTools protocol), and
// what the first-open sheet does with it. Not a keyboard: a real report of the same API.
const { URLS, browser, context, settle, frames } = require('./pd-lib.cjs');

(async () => {
  const b = await browser();
  for (const tree of ['base', 'tip']) {
    const ctx = await context(b, { w: 390, h: 844, phone: true, signedIn: true });
    const page = await ctx.newPage();
    await page.goto(URLS[tree] + '/create');
    await settle(page);
    await page.getByRole('button', { name: 'Ask the Surveyor', exact: true }).evaluate((el) => el.click());
    await page.locator('.sf-door-panel textarea').first().waitFor();
    const cdp = await ctx.newCDPSession(page);
    for (const scale of [1, 1.5, 2]) {
      await cdp.send('Emulation.setPageScaleFactor', { pageScaleFactor: scale });
      await page.waitForTimeout(400);
      await frames(page);
      const r = await page.evaluate(() => {
        const vv = window.visualViewport;
        const d = document.querySelector('.sf-door-panel');
        const row = d && d.querySelector('.sf-door-chat-composer');
        return {
          innerHeight, vvH: Math.round(vv.height), vvTop: Math.round(vv.offsetTop), vvScale: vv.scale,
          formula: Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop)),
          kbdVar: d ? d.style.getPropertyValue('--sf-door-kbd-inset') : null,
          pb: d ? getComputedStyle(d).paddingBottom : null,
          box: d ? [0, 1, 2, 3].map((i) => Math.round([d.getBoundingClientRect().left, d.getBoundingClientRect().top, d.getBoundingClientRect().width, d.getBoundingClientRect().height][i])) : null,
          rowFoot: row ? Math.round(row.getBoundingClientRect().bottom) : null,
        };
      });
      console.log(JSON.stringify({ tree, scale, ...r }));
    }
    await ctx.close();
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
