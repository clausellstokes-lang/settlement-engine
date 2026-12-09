// R3 probe: /screen at 360x640, the DM view control's top edge against the tab's foot.
const { URLS, browser, context, settle, frames } = require('./pd-lib.cjs');
(async () => {
  const b = await browser();
  for (const [w, h] of [[360, 640], [390, 844]]) {
    const ctx = await context(b, { w, h, phone: true, signedIn: true });
    const page = await ctx.newPage();
    await page.goto(URLS.tip + '/screen'); await settle(page);
    const r = await page.evaluate(() => {
      const tab = document.querySelector('.sf-door-tab'); const T = tab.getBoundingClientRect();
      const dm = [...document.querySelectorAll('button')].find((x) => /DM view/.test(x.textContent || '')); const D = dm.getBoundingClientRect();
      const x = Math.max(D.left, T.left) + 10;
      const at = (y) => { const e = document.elementFromPoint(x, y); return e && tab.contains(e) ? 'TAB' : e && dm.contains(e) ? 'DM' : e ? e.tagName : 'none'; };
      return { tabFoot: T.bottom, dmTop: D.top, dmBox: [D.left, D.top, D.width, D.height].map((v) => Math.round(v * 10) / 10), x,
        rows: [-1, -0.25, 0, 0.25, 0.5, 1, 2].map((d) => `${d}:${at(D.top + d)}`).join(' ') };
    });
    await page.evaluate(() => { window.__c = []; document.addEventListener('click', (e) => window.__c.push(e.target.closest('.sf-door-tab') ? 'TAB' : (e.target.closest('button') || e.target).textContent.trim().slice(0, 12)), true); });
    await page.touchscreen.tap(r.x, r.dmTop + 1); await page.waitForTimeout(400);
    const got = await page.evaluate(() => ({ clicks: window.__c, chat: !!document.querySelector('.sf-door-panel') }));
    console.log(JSON.stringify({ size: `${w}x${h}`, ...r, tapAtDmTopPlus1: got }));
    await ctx.close();
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
