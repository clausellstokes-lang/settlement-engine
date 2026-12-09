// R3 probe: a made settlement open on /create: what a tap at the dossier's Back reaches.
const { URLS, browser, context, settle, frames } = require('./pd-lib.cjs');
(async () => {
  const b = await browser();
  for (const tree of ['base', 'tip']) {
    const ctx = await context(b, { w: 390, h: 844, phone: true, signedIn: true });
    const page = await ctx.newPage();
    await page.goto(URLS[tree] + '/create'); await settle(page);
    await page.getByRole('button', { name: /Generate a|Forge a|Begin a settlement/i }).first().click();
    await page.waitForTimeout(12000); await page.keyboard.press('Escape').catch(() => {}); await page.waitForTimeout(3000);
    await page.evaluate(() => window.scrollTo(0, 0)); await frames(page);
    const r = await page.evaluate(() => {
      const tab = document.querySelector('.sf-door-tab'); const T = tab.getBoundingClientRect();
      const back = [...document.querySelectorAll('button')].find((x) => x.getBoundingClientRect().width > 0 && (x.textContent || '').trim() === 'Back');
      const B = back.getBoundingClientRect(); const cx = B.left + B.width / 2; const cy = B.top + B.height / 2;
      const e = document.elementFromPoint(cx, cy);
      return { back: [B.left, B.top, B.width, B.height].map(Math.round), tab: [T.left, T.top, T.width, T.height].map(Math.round), centre: e && tab.contains(e) ? 'TAB' : e && back.contains(e) ? 'BACK' : e && e.tagName, cx, cy };
    });
    await page.touchscreen.tap(r.cx, r.cy); await page.waitForTimeout(1000); await frames(page);
    const after = await page.evaluate(() => ({ chat: !!document.querySelector('.sf-door-panel'), saveShown: [...document.querySelectorAll('button')].some((e) => e.getBoundingClientRect().width > 0 && /Save to Library/.test(e.textContent || '')) }));
    console.log(JSON.stringify({ tree, back: r.back, tab: r.tab, centre: r.centre, afterTap: after }));
    await ctx.close();
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
