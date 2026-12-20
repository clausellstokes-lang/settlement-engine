// CURES AFTER 15, unit (5b), measure only (built site, `vite build --mode e2e`, `vite preview`; the browser at /opt/pw-browsers/chromium).
// rows.mjs <base> [cssOverride]: every .cx-filters row on four Compendium pages at 1440 and 390: each option's box, its line,
// its side padding, the row's width and the room the options need on one line.
import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
const [BASE = 'http://localhost:4320', CSS = ''] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
for (const path of ['/compendium/institutions', '/compendium/powers', '/compendium/operations', '/compendium/living-world']) for (const W of [1440, 390]) {
  const phone = W < 600;
  const ctx = await b.newContext({ deviceScaleFactor: 1, viewport: { width: W, height: 900 }, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce' });
  const p = await ctx.newPage(); await p.goto(BASE + path);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(2500);
  if (CSS) await p.addStyleTag({ content: CSS }), await p.waitForTimeout(300);
  const rows = await p.evaluate(() => [...document.querySelectorAll('.cx-filters')].map((row) => {
    const rr = row.getBoundingClientRect(); const cs = getComputedStyle(row);
    const bs = [...row.children].map((e) => { const r = e.getBoundingClientRect(); const c = getComputedStyle(e); const bf = getComputedStyle(e, '::before');
      return { t: e.textContent.trim(), l: Math.round(r.left - rr.left), top: Math.round(r.top - rr.top), w: +r.width.toFixed(1), h: +r.height.toFixed(1), pad: c.paddingLeft + '/' + c.paddingRight, ins: bf.left + ' ' + bf.top }; });
    const lines = [...new Set(bs.map((x) => x.top))].map((t) => bs.filter((x) => x.top === t).map((x) => x.t));
    return { width: +rr.width.toFixed(1), gap: cs.columnGap + '/' + cs.rowGap, need: +(bs.reduce((s, x) => s + x.w, 0) + 27 * (bs.length - 1)).toFixed(1), lines, bs };
  }));
  console.log(`${path} @${W}`); for (const r of rows) console.log('  ', JSON.stringify({ width: r.width, gap: r.gap, need: r.need, lines: r.lines, pad: r.bs[0]?.pad, ins: r.bs[0]?.ins, h: r.bs.map(x=>x.h), w: r.bs.map(x=>x.w) }));
  await ctx.close();
}
await b.close();
