#!/usr/bin/env node
// measure.mjs (PAPER TONE 1, 2026-12-09): UNIT 1, THE MEASURE, and proof (d) on the built pages.
//   node <this> --base http://localhost:4181 [--routes /terms,...] [--widths 1440,390] [--panes today,lighter,reset]
//               [--out <file.json>]
// For each page (whole page, not only the first screen) and width, in each pane, the board's scan (lib.mjs
// scanInPage: every text, border, fill, checkbox and icon in <main> whose ground up to <main> is transparent, so it
// stands on the paper), paired element by element with the first pane, with its WCAG contrast on that pane's paper.
// The paper is read from the page as painted (main::before's computed background), never typed here.
// Panes: today = the page as built; lighter = + paper-lighter.css; reset = + paper-lighter.css + inks-reset.css
// (the board's own picture sheets, injected after load); built = the page as built, named for proof (d) on the tip.
import { writeFileSync } from 'node:fs';
import { chromium, args, css, scanInPage, ratio, hex, toHex, over, rgba, houseTokens, inkNames, lum } from './lib.mjs';

const a = args(process.argv.slice(2), { base: 'http://localhost:4181', routes: '/terms,/privacy,/refunds,/roadmap,/about/what-this-is,/about/guide,/first-hundred', widths: '1440,390', panes: 'today,lighter,reset', out: '' });
const SHEETS = { today: [], built: [], lighter: ['paper-lighter.css'], reset: ['paper-lighter.css', 'inks-reset.css'] };
const panes = a.panes.split(','); const TOK = houseTokens(); const NAMES = inkNames();
const nm = (h) => (NAMES.get(h) || ['(no token)']).join(' = ');

async function openAt(browser, route, width) {
  const phone = width < 600;
  const ctx = await browser.newContext({ viewport: { width, height: phone ? 844 : 900 }, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'UTC', reducedMotion: 'reduce', isMobile: phone, hasTouch: phone });
  const p = await ctx.newPage();
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => r.abort());
  await p.goto(a.base + route, { waitUntil: 'domcontentloaded', timeout: 45000 });
  try { await p.waitForSelector('[data-sf-route-loading]', { state: 'detached', timeout: 15000 }); } catch { /* none */ }
  await p.evaluate(async () => { await document.fonts.ready; });
  await p.waitForTimeout(1500);
  return { ctx, p };
}
const paperOf = (p) => p.evaluate(() => { const m = document.querySelector('main#main-content'); const c = getComputedStyle(m, '::before').backgroundColor; return { c, wash: !!document.querySelector('.page-wash') }; });
// Fixed layers inside <main> (a plate of their own, if any), and every fill on the paper lighter than the paper.
const fixedIn = (p) => p.evaluate(() => [...document.querySelectorAll('main#main-content *')].filter((e) => /fixed|sticky/.test(getComputedStyle(e).position)).map((e) => e.tagName.toLowerCase() + '.' + (typeof e.className === 'string' ? e.className.split(' ')[0] : '')));

const browser = await chromium.launch();
const out = [];
for (const route of a.routes.split(',')) for (const width of a.widths.split(',').map(Number)) {
  const rows = new Map(); const papers = {}; let fixed = null;
  for (const pane of panes) {
    const { ctx, p } = await openAt(browser, route, width);
    for (const f of SHEETS[pane]) await p.addStyleTag({ content: css(f) });
    await p.waitForTimeout(400);
    const pp = await paperOf(p); const P = rgba(pp.c); papers[pane] = toHex(P);
    if (!fixed) fixed = await fixedIn(p);
    for (const r of await p.evaluate(scanInPage)) {
      if (r.on) continue; // stands on a fill of its own, not on the paper
      const c = rgba(r.colour); if (!c) continue;
      const ink = toHex(over(c, P));
      const row = rows.get(r.id) || { id: r.id, kind: r.kind, el: r.el, text: r.text, size: r.size, ownFill: r.ownFill, sides: r.sides };
      row[pane] = { ink, r: +ratio(hex(ink), P).toFixed(2) };
      rows.set(r.id, row);
    }
    await ctx.close();
  }
  out.push({ route, width, papers, fixed, rows: [...rows.values()] });
  process.stderr.write(`${route} ${width}: ${rows.size} features; papers ${JSON.stringify(papers)}; fixed in main ${JSON.stringify(fixed)}\n`);
}
await browser.close();
if (a.out) writeFileSync(a.out, JSON.stringify(out, null, 1));

// THE SUMMARY: grouped by kind and ink as today shows it; the lowest ratio of each group in each pane.
const last = panes[panes.length - 1]; const first = panes[0];
const lines = [];
for (const pg of out) {
  const g = new Map();
  for (const r of pg.rows) { if (!r[first] || !r[last]) continue; const k = `${r.kind}|${r[first].ink}|${r[last].ink}`; const e = g.get(k) || { kind: r.kind, from: r[first].ink, to: r[last].ink, n: 0, min: {}, eg: new Set() }; e.n++; for (const pn of panes) if (r[pn]) e.min[pn] = Math.min(e.min[pn] ?? 99, r[pn].r); if (e.eg.size < 3) e.eg.add(r.el + (r.text ? ` "${r.text.slice(0, 18)}"` : '')); g.set(k, e); }
  lines.push(`## ${pg.route} ${pg.width} papers ${JSON.stringify(pg.papers)} fixed-in-main ${JSON.stringify(pg.fixed)}`);
  for (const e of [...g.values()].sort((u, v) => (u.kind > v.kind ? 1 : -1))) lines.push(`${e.kind} | ${e.from} ${nm(e.from)} -> ${e.to} | n ${e.n} | ${panes.map((pn) => `${pn} ${e.min[pn]?.toFixed(2)}`).join(' | ')} | ${[...e.eg].join('; ')}`);
}
console.log(lines.join('\n'));
void lum; void TOK;
