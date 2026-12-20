// CURES AFTER 13's measures of (7), on the combined copy at 8b5130350a1a built (`vite build --mode e2e`, `vite preview` on 4310): the
// Institutions page's section links; the /forge head (a picture); the neighbouring blots whose painted patches meet (each blotted
// control's patch is its box grown by its ::before insets; a pair whose patches overlap while their boxes do not). Measure only.
// node m7.measure.mjs <outDir> [url]
import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
const [OUT, BASE = 'http://localhost:4310'] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const out = {};
async function open(path, W) {
  const phone = W < 600;
  const ctx = await b.newContext({ deviceScaleFactor: 1, viewport: { width: W, height: phone ? 844 : 900 }, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(BASE + path);
  await page.waitForFunction(() => !document.querySelector('[data-sf-route-loading]'), null, { timeout: 60_000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(1500); await page.mouse.move(0, 0);
  return { ctx, page };
}
{ // the Institutions page's section links
  const { ctx, page } = await open('/compendium/institutions', 1440);
  out.institutionsLinks = await page.evaluate(() => [...document.querySelectorAll('nav.sg-index a, nav.sg-index button')].map((a) => ({ text: a.textContent.trim(), href: a.getAttribute('href') })));
  const nav = page.locator('nav.sg-index').first();
  if (await nav.count()) await nav.screenshot({ path: `${OUT}/m7-institutions-links-1440.png` });
  await ctx.close();
}
{ // the /forge head
  const { ctx, page } = await open('/forge', 1440);
  await page.screenshot({ path: `${OUT}/m7-forge-head-1440.png`, clip: { x: 0, y: 0, width: 1440, height: 520 } });
  await ctx.close();
}
out.blotsMeeting = {};
for (const path of ['/', '/forge', '/compendium/institutions', '/pricing', '/about']) for (const W of [1440, 390]) {
  const { ctx, page } = await open(path, W);
  const pairs = await page.evaluate(() => {
    const px = (v) => parseFloat(v) || 0;
    const els = [...document.querySelectorAll('.sf-blot, .sg .sg-btn--main, .sg .sg-btn--plain')].filter((e) => e.getClientRects().length);
    const rows = els.map((e) => {
      const r = e.getBoundingClientRect(); const cs = getComputedStyle(e, '::before');
      if (cs.content === 'none' || cs.display === 'none') return null;
      return { e, name: (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 40), box: r,
        patch: { l: r.left - (-px(cs.left)), t: r.top - (-px(cs.top)), r: r.right + (-px(cs.right)), b: r.bottom + (-px(cs.bottom)) } };
    }).filter(Boolean);
    const hit = (a, c) => a.l < c.r && c.l < a.r && a.t < c.b && c.t < a.b;
    const res = [];
    for (let i = 0; i < rows.length; i++) for (let j = i + 1; j < rows.length; j++) {
      const A = rows[i], B = rows[j];
      const boxA = { l: A.box.left, t: A.box.top, r: A.box.right, b: A.box.bottom }, boxB = { l: B.box.left, t: B.box.top, r: B.box.right, b: B.box.bottom };
      if (A.e.contains(B.e) || B.e.contains(A.e) || hit(boxA, boxB) || !hit(A.patch, B.patch)) continue;
      const ox = Math.min(A.patch.r, B.patch.r) - Math.max(A.patch.l, B.patch.l), oy = Math.min(A.patch.b, B.patch.b) - Math.max(A.patch.t, B.patch.t);
      res.push({ a: A.name, b: B.name, overlap: [Math.round(ox), Math.round(oy)], gap: Math.round(Math.max(boxB.l - boxA.r, boxA.l - boxB.r, boxB.t - boxA.b, boxA.t - boxB.b)) });
    }
    return { controls: rows.length, meeting: res };
  });
  out.blotsMeeting[`${path} @${W}`] = pairs;
  if (pairs.meeting.length && W === 1440 && path === '/') await page.screenshot({ path: `${OUT}/m7-blots-home-1440.png` });
  await ctx.close();
}
writeFileSync(`${OUT}/m7.json`, JSON.stringify(out, null, 1));
console.log(JSON.stringify(out.institutionsLinks));
for (const [k, v] of Object.entries(out.blotsMeeting)) console.log(k, v.controls, v.meeting.length, JSON.stringify(v.meeting.slice(0, 3)));
await b.close();
