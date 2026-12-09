// R3 probe: on a compendium section page, at rest, what a tap on the page's Back button reaches.
const { URLS, browser, context, settle, frames } = require('./pd-lib.cjs');
(async () => {
  const b = await browser();
  for (const tree of ['base', 'tip']) for (const [w, h] of [[390, 844], [430, 932], [360, 640]]) {
    const ctx = await context(b, { w, h, phone: true, signedIn: true });
    const page = await ctx.newPage();
    await page.goto(URLS[tree] + '/compendium'); await settle(page);
    await page.getByRole('link', { name: /Tiers/ }).first().tap({ timeout: 5000 }).catch(() => page.goto(URLS[tree] + '/compendium/tiers'));
    await settle(page);
    const before = page.url();
    const r = await page.evaluate(() => {
      const back = [...document.querySelectorAll('button')].find((x) => (x.textContent || '').trim() === 'Back' || x.getAttribute('aria-label') === 'Back');
      const tab = document.querySelector('.sf-door-tab');
      const B = back.getBoundingClientRect(); const T = tab.getBoundingClientRect();
      const at = (x, y) => { const e = document.elementFromPoint(x, y); return e && tab.contains(e) ? 'TAB' : e && back.contains(e) ? 'BACK' : (e ? e.tagName : 'none'); };
      let own = 0, n = 0;
      for (let y = B.top + 1; y < B.bottom; y += 2) for (let x = B.left + 1; x < B.right; x += 2) { n += 1; if (at(x, y) === 'BACK') own += 1; }
      return { back: [B.left, B.top, B.width, B.height].map(Math.round), tab: [T.left, T.top, T.width, T.height].map((v) => Math.round(v * 10) / 10), centre: at(B.left + B.width / 2, B.top + B.height / 2), grid: `${own}/${n}`, cx: B.left + B.width / 2, cy: B.top + B.height / 2 };
    });
    await page.touchscreen.tap(r.cx, r.cy); await page.waitForTimeout(800); await frames(page);
    const after = await page.evaluate(() => ({ url: location.pathname, chat: document.querySelector('.sf-door-panel') ? document.querySelector('.sf-door-panel').className : null }));
    console.log(JSON.stringify({ tree, size: `${w}x${h}`, from: new URL(before).pathname, ...r, cx: undefined, cy: undefined, tapAtBackCentre: after }));
    await ctx.close();
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
