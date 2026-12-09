// R3 probe: the tab against the header's own controls and the floating buttons, scrolled.
const { URLS, browser, context, settle, frames } = require('./pd-lib.cjs');
(async () => {
  const b = await browser();
  for (const tree of ['base', 'tip']) for (const [w, h] of [[390, 844], [430, 932], [360, 640]]) {
    const ctx = await context(b, { w, h, phone: true, signedIn: true });
    const page = await ctx.newPage();
    await page.goto(URLS[tree] + '/about/guide'); await settle(page);
    const rows = [];
    for (const y of [0, h, 99999]) {
      await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(500); await frames(page);
      rows.push(await page.evaluate(() => {
        const R = (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); };
        const tab = R(document.querySelector('.sf-door-tab'));
        const head = [...document.querySelectorAll('header button, header a, [data-sf-arrow-header] button, [data-sf-arrow-header] a')].filter((e) => e.getBoundingClientRect().width > 0);
        const headFoot = head.length ? Math.max(...head.map((e) => e.getBoundingClientRect().bottom)) : null;
        const fl = [...document.querySelectorAll('button[aria-label="Scroll to top"], button[aria-label="Scroll to bottom"], button[aria-label="Send feedback"]')].filter((e) => e.getBoundingClientRect().width > 0).map((e) => `${e.getAttribute('aria-label').replace('Scroll to ', '').replace('Send ', '')}:${R(e).join(',')}`);
        return { tab: tab.join(','), headControls: head.length, headFoot: headFoot && Math.round(headFoot), floats: fl.join(' ') };
      }));
    }
    console.log(JSON.stringify({ tree, size: `${w}x${h}`, rows }));
    await ctx.close();
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
