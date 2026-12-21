// closerShot.mjs <url> <out.png> [width]: an element picture of the landing's closing stop (#closer) under one set of
// conditions for every build (SITE-PAGE LANDING 7, unit C): reduced motion, UTC, dsf 1, 1440 by 900, signed out,
// off-host refused; the page walked by real screens so the lazy parts mount; the section brought to the top of the
// screen and set at one place (document y 9,000); every fixed or sticky element outside the section that crosses it (the header, the corner buttons) hidden.
// Prints what it hid and the section's box.
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');

const [url, out, width = '1440'] = process.argv.slice(2);
const browser = await chromium.launch(existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});
const ctx = await browser.newContext({ viewport: { width: +width, height: 900 }, deviceScaleFactor: 1, locale: 'en-GB', reducedMotion: 'reduce', timezoneId: 'UTC' });
const p = await ctx.newPage();
await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => r.abort());
await p.goto(url, { waitUntil: 'load', timeout: 60000 });
await p.evaluate(async () => { await document.fonts.ready; });
const vh = await p.evaluate(() => innerHeight);
for (let y = 0; ; y += vh) {
  await p.evaluate((y) => scrollTo(0, y), y);
  await p.waitForTimeout(700);
  if (await p.evaluate(() => scrollY >= document.documentElement.scrollHeight - innerHeight - 1)) break;
}
await p.evaluate(() => document.getElementById('closer').scrollIntoView({ block: 'start' }));
await p.waitForTimeout(1500);
const hid = await p.evaluate(() => {
  const sec = document.getElementById('closer');
  const s = sec.getBoundingClientRect();
  const hidden = [];
  for (const el of document.querySelectorAll('body *')) {
    if (sec.contains(el)) continue;
    const pos = getComputedStyle(el).position;
    if (pos !== 'fixed' && pos !== 'sticky') continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0 || r.bottom <= s.top || r.top >= s.bottom || r.right <= s.left || r.left >= s.right) continue;
    if (r.width >= innerWidth && r.height >= innerHeight) continue; // a full-screen backdrop is ground, not chrome
    el.style.setProperty('visibility', 'hidden', 'important');
    hidden.push(`${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}.${String(el.className).split(' ')[0]} [${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.width)},${Math.round(r.height)}]`);
  }
  return { hidden, section: [s.left, s.top, s.width, s.height], scrollY };
});
// The section's top lies at a different place on each build (the stops above it differ), down to a fraction of a pixel,
// and the painting and the type raster where they lie: the section is given a top margin that sets its top at document
// y 9,000 in every build, and the screen is scrolled to 8,940, so it is drawn from the same place in every build.
hid.placed = await p.evaluate(async () => { const s = document.getElementById('closer');
  const t = s.getBoundingClientRect().top + scrollY; s.style.marginTop = `${9000 - t}px`;
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  scrollTo(0, 8940); await new Promise((r) => setTimeout(r, 500));
  return [t, s.getBoundingClientRect().top + scrollY, scrollY]; });
await p.waitForTimeout(300);
await p.locator('#closer').screenshot({ path: out, animations: 'disabled' });
await browser.close();
console.log(out, JSON.stringify(hid));
