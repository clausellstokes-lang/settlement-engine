#!/usr/bin/env node
// pictures-owner.mjs (PAPER TONE 1, 2026-12-09): UNIT 3, "Today" beside "New paper", first screen of each page, for the
// owner. Today = the base build (230f85e52) served on --base; New paper = this lane's build served on --tip.
//   node <this> --base http://localhost:4181 --tip http://localhost:4182 [--out <dir>]
// Seven pages at 1440 x 900; /terms, /about/guide, /first-hundred at 390 x 844; and Roadmap's "Exploring" chip
// (the screen scrolled to its first one) at 1440. Nothing is injected: each pane is the page as its build paints it.
import { writeFileSync, mkdirSync } from 'node:fs';
import { chromium, args } from '../../site-ground/tools/lib/open.mjs';

const a = args(process.argv.slice(2), { base: 'http://localhost:4181', tip: 'http://localhost:4182', out: 'docs/chair/2026-12-08/seventeenth/site-paper-tone/pictures' });
mkdirSync(a.out, { recursive: true });
const SHOTS = [
  ...['/terms', '/privacy', '/refunds', '/roadmap', '/about/what-this-is', '/about/guide', '/first-hundred'].map((r) => [r, 1440]),
  ...['/terms', '/about/guide', '/first-hundred'].map((r) => [r, 390]),
  ['/roadmap', 1440, 'Exploring'],
];

async function shot(b, base, route, width, scrollTo) {
  const phone = width < 600;
  const ctx = await b.newContext({ viewport: { width, height: phone ? 844 : 900 }, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'UTC', reducedMotion: 'reduce', isMobile: phone, hasTouch: phone });
  const p = await ctx.newPage();
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => r.abort());
  await p.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 45000 });
  try { await p.waitForSelector('[data-sf-route-loading]', { state: 'detached', timeout: 15000 }); } catch { /* none */ }
  await p.evaluate(async () => { await document.fonts.ready; });
  await p.waitForTimeout(1500);
  if (scrollTo) await p.evaluate((t) => { const e = [...document.querySelectorAll('main span')].find((x) => x.textContent.trim() === t); if (e) scrollTo(0, e.getBoundingClientRect().top + scrollY - 300); }, scrollTo);
  await p.waitForTimeout(500);
  const buf = await p.screenshot(); await ctx.close(); return buf;
}
async function compose(b, panes, w, h, file) {
  const gap = 24, lab = 44;
  const ctx = await b.newContext({ viewport: { width: panes.length * w + (panes.length - 1) * gap, height: h + lab }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  await p.setContent(`<body style="margin:0;background:#2b2b2b;display:flex;gap:${gap}px;font:600 22px system-ui,sans-serif;color:#fff">`
    + panes.map(([l, s]) => `<div><div style="height:${lab}px;line-height:${lab}px;padding:0 10px;overflow:hidden">${l}</div><img style="display:block" src="data:image/png;base64,${s.toString('base64')}"></div>`).join('') + '</body>');
  await p.waitForTimeout(400);
  const out = await p.screenshot({ type: 'jpeg', quality: 88 });
  writeFileSync(`${a.out}/${file}`, out); console.log(file, out.length, 'bytes');
  await ctx.close();
}
const b = await chromium.launch();
for (const [route, width, to] of SHOTS) {
  const h = width < 600 ? 844 : 900;
  const today = await shot(b, a.base, route, width, to); const tip = await shot(b, a.tip, route, width, to);
  const name = (route.replace(/^\//, '').replace(/\//g, '-') || 'home') + (to ? '-chip' : '') + `-${width}.jpg`;
  await compose(b, [[`Today: ${route}`, today], [`New paper (#EADDBA): ${route}`, tip]], width, h, name);
}
await b.close();
