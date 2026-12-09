// closerBoxes.mjs <url> <out.json> [width]: every element of the landing's closing stop (#closer), whole, with its box
// relative to the section's top left (x, y, width, height), its font size, its text-wrap and, for an element with text
// of its own, the number of lines that text stands on (SITE-PAGE LANDING 7, unit A). The page is walked by real
// screens first so the lazy parts mount (closerPaint.mjs's walk). Signed out, dsf 1, off-host requests refused.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { writeFileSync, existsSync } from 'node:fs';

const [url, out, width = '1440'] = process.argv.slice(2);
// The repository's pinned Playwright finds no browser of its build in these containers: the installed one, by path.
const browser = await chromium.launch(existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});
const ctx = await browser.newContext({ viewport: { width: +width, height: +width < 600 ? 844 : 900 }, deviceScaleFactor: 1, locale: 'en-GB', reducedMotion: 'reduce', timezoneId: 'UTC' });
const p = await ctx.newPage();
await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => r.abort());
await p.goto(url, { waitUntil: 'load', timeout: 60000 });
await p.evaluate(async () => { await document.fonts.ready; });
const vh = await p.evaluate(() => innerHeight);
for (let y = 0; ; y += vh) {
  await p.evaluate((y) => scrollTo(0, y), y);
  await p.waitForTimeout(700);
  const done = await p.evaluate(() => scrollY >= document.documentElement.scrollHeight - innerHeight - 1);
  if (done) break;
}
await p.evaluate(() => document.getElementById('closer').scrollIntoView({ block: 'start' }));
await p.waitForTimeout(1200);
const res = await p.evaluate(() => {
  const sec = document.getElementById('closer');
  const s = sec.getBoundingClientRect();
  const rows = [];
  const lines = (el) => {
    const own = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    if (!own.length) return null;
    const tops = new Set();
    for (const n of own) { const r = document.createRange(); r.selectNodeContents(n); for (const q of r.getClientRects()) if (q.width > 0) tops.add(Math.round(q.top)); }
    return tops.size;
  };
  const walk = (el, path) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
    rows.push({ path, tag: el.tagName.toLowerCase(), text: (own || el.textContent || '').trim().slice(0, 40),
      box: [+(r.left - s.left).toFixed(1), +(r.top - s.top).toFixed(1), +r.width.toFixed(1), +r.height.toFixed(1)],
      fs: cs.fontSize, wrap: cs.getPropertyValue('text-wrap') || cs.getPropertyValue('text-wrap-style'), lines: lines(el) });
    [...el.children].forEach((c, i) => walk(c, `${path}/${i}`));
  };
  walk(sec, 'closer');
  return { section: [s.left, s.top + scrollY, s.width, s.height], rows };
});
writeFileSync(out, JSON.stringify(res, null, 1));
await browser.close();
console.log(out, res.rows.length, 'elements; section', res.section);
