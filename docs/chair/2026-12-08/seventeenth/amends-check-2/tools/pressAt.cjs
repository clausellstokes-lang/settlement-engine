// pressAt.cjs: AMENDS CHECK 2, part B1. Where a press on ONE Reference row lands, at six points of the row (inside its
// hairlines: the four corners 2 px in, the middle, the gap between label and line), at 1440 and at 390 (phone
// emulated: 390 x 844, mobile, touch): for each point, what the browser's hit test finds (on the link or not), and,
// after a real click on a freshly opened page, the address the page is at 1.5 s later.
//   node pressAt.cjs <worktree> <base url> <row key>
const W = process.argv[2], BASE = process.argv[3], KEY = process.argv[4];
const { chromium } = require(W + '/node_modules/playwright');
const SEL = `#reference a[href="/compendium?tab=${KEY}"]`;
async function open(ctx) {
  const p = await ctx.newPage(); await p.goto(BASE + '/about/guide');
  await p.waitForSelector(SEL, { timeout: 20000 }); await p.evaluate(() => document.fonts.ready);
  await p.locator(SEL).evaluate((a) => a.scrollIntoView({ block: 'center' }));
  let last = ''; for (let i = 0; i < 20; i++) { await p.waitForTimeout(150); const now = await p.locator(SEL).evaluate((a) => JSON.stringify(a.closest('li').getBoundingClientRect())); if (now === last) break; last = now; }
  return p;
}
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const [w, h, m] of [[1440, 900, false], [390, 844, true]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m });
    let p = await open(ctx);
    const pts = await p.locator(SEL).evaluate((a) => {
      const li = a.closest('li'), o = li.getBoundingClientRect(), cs = getComputedStyle(li);
      const top = o.top + parseFloat(cs.borderTopWidth), bot = o.bottom - parseFloat(cs.borderBottomWidth);
      const lab = (a.querySelector('span') || a).getClientRects()[0], line = li.querySelector('.guide-after').getClientRects()[0];
      return { topLeft: [o.left + 2, top + 2], topRight: [o.right - 2, top + 2], bottomLeft: [o.left + 2, bot - 3], bottomRight: [o.right - 2, bot - 3],
        middle: [(o.left + o.right) / 2, (top + bot) / 2], gap: [(lab.right + line.left) / 2, lab.top + lab.height / 2] };
    });
    const res = [];
    for (const [name, [x, y]] of Object.entries(pts)) {
      const hit = await p.locator(SEL).evaluate((a, [x, y]) => { const e = document.elementFromPoint(x, y); return e ? (a.contains(e) ? 'link' : (e.closest('li') === a.closest('li') ? 'row, not link' : e.tagName.toLowerCase())) : 'none'; }, [x, y]);
      await p.mouse.click(x, y); await p.waitForTimeout(1500);
      const url = new URL(p.url()); res.push(`${name} ${hit} -> ${url.pathname}${url.search}`);
      await p.close(); p = await open(ctx);
    }
    console.log(`${KEY} at ${w}: ${res.join('; ')}`);
    await ctx.close();
  }
  await b.close();
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });
