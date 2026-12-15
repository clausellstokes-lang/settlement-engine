// closerPaint.mjs <url> <out.json>: every element of the landing's closing stop (#closer), from its road marker to
// the foot of the tier strip, with its computed paint (SITE-PAGE LANDING 6, unit 1). 1440x900, signed out, off-host refused.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { writeFileSync } from 'node:fs';

const [url, out, width = '1440'] = process.argv.slice(2);
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: +width, height: +width < 600 ? 844 : 900 }, deviceScaleFactor: 1, locale: 'en-GB' });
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
const rows = await p.evaluate(() => {
  const PROPS = ['background-color', 'background-image', 'border-top', 'border-right', 'border-bottom', 'border-left',
    'border-radius', 'box-shadow', 'color', 'opacity', 'backdrop-filter', '-webkit-backdrop-filter'];
  const sec = document.getElementById('closer');
  const strip = [...sec.querySelectorAll('div')].find((d) => getComputedStyle(d).display === 'grid');
  const foot = strip.getBoundingClientRect().bottom;
  const res = [];
  const walk = (el, path) => {
    const r = el.getBoundingClientRect();
    if (r.top < foot) {
      const cs = getComputedStyle(el);
      const v = {};
      for (const k of PROPS) v[k] = cs.getPropertyValue(k);
      const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
      res.push({ path, tag: el.tagName.toLowerCase(), text: (own || el.textContent || '').trim().slice(0, 40),
        box: [Math.round(r.left), Math.round(r.top + scrollY), Math.round(r.width), Math.round(r.height)], v });
    }
    [...el.children].forEach((c, i) => walk(c, `${path}/${i}`));
  };
  walk(sec, 'closer');
  return { rows: res, strip: (() => { const r = strip.getBoundingClientRect(); return [r.left, r.top + scrollY, r.width, r.height]; })(),
    section: (() => { const r = sec.getBoundingClientRect(); return [r.left, r.top + scrollY, r.width, r.height]; })() };
});
writeFileSync(out, JSON.stringify(rows, null, 1));
await browser.close();
console.log(out, rows.rows.length, 'elements; strip', rows.strip, 'section', rows.section);
