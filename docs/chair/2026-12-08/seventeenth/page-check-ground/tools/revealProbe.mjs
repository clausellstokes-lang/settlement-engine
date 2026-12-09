#!/usr/bin/env node
// revealProbe.mjs: THE NAMED CASE WITH THE REAL REVEAL (PAGE CHECK GROUND, 2026-12-09). Two builds of a tree whose
// VIEW_GROUNDS also lists `generate`'s pages first, basic and advanced on the wash (a plant in a scratch tree, the
// file restored byte for byte after the build; nothing committed): the base's (e4fe25002, before the cure) and the
// tip's. On each, at 390 x 844 (a phone, touch) and 1440 x 900: /create, the wash present; a real generation started
// from the hero (the size `Town`, then its primary button); the moment the real PipelineReveal is up (role=status,
// fixed, inset 0), at the scroll the product leaves and again scrolled to the end: what is PAINTED (pointer-events
// lifted for one hit-test) at the footer's Terms link, at the header's centre and at the phone bar's centre; and what
// a real tap at the reveal's centre and its four corners (inset 6 px) reaches.
//   node revealProbe.mjs --base-dist <dir> --tip-dist <dir> [--via /terms]
import { chromium, serve, args, settle } from './lib.mjs';
const a = args(process.argv.slice(2));
const servers = [await serve(a['base-dist'], 4311), await serve(a['tip-dist'], 4312)];
const b = await chromium.launch();
const PROBE = () => {
  const painted = (x, y) => { const s = document.createElement('style'); s.textContent = '*{pointer-events:auto!important}'; document.head.appendChild(s); const el = document.elementFromPoint(x, y); s.remove(); return el; };
  const reveal = [...document.querySelectorAll('[role=status]')].find((e) => getComputedStyle(e).position === 'fixed' && getComputedStyle(e).inset === '0px');
  if (!reveal) return { reveal: 'gone' };
  const header = document.querySelector('header[data-sf-arrow-header]');
  const bar = [...document.querySelectorAll('.parchment-bg > nav')].find((d) => getComputedStyle(d).position === 'fixed');
  const terms = [...document.querySelectorAll('footer nav[aria-label="Footer"] a[href]')].find((x) => x.textContent.trim() === 'Terms');
  const name = (x) => !x ? 'none' : reveal.contains(x) ? 'REVEAL' : terms && terms.contains(x) ? 'Terms' : header && header.contains(x) ? 'header' : bar && bar.contains(x) ? 'phone bar' : x.closest('footer') ? 'footer' : 'page';
  const at = (el) => { if (!el) return 'absent'; const r = el.getBoundingClientRect(); if (r.height === 0 || r.bottom <= 0 || r.top >= innerHeight) return 'not in view'; return name(painted(r.left + r.width / 2, r.top + Math.min(r.height / 2, 20))); };
  const r = reveal.getBoundingClientRect(); const i = 6;
  const taps = [[r.left + r.width / 2, r.top + r.height / 2], [r.left + i, r.top + i], [r.right - i, r.top + i], [r.left + i, r.bottom - i], [r.right - i, r.bottom - i]].map(([x, y]) => name(document.elementFromPoint(x, y)));
  const cs = getComputedStyle(reveal);
  let ctx = 'none'; for (let e = reveal.parentElement; e && e !== document.body; e = e.parentElement) { const s = getComputedStyle(e); if (s.isolation === 'isolate' || (s.position !== 'static' && s.zIndex !== 'auto') || s.transform !== 'none') { ctx = e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + ' (' + (s.isolation === 'isolate' ? 'isolation' : s.zIndex !== 'auto' ? 'z ' + s.zIndex : 'transform') + ')'; break; } }
  return { y: Math.round(scrollY), z: cs.zIndex, washed: !!document.querySelector('.page-wash'), stackingAncestor: ctx, atTerms: at(terms), atHeader: at(header), atBar: at(bar), taps: taps.join(' ') };
};
for (const [tree, url] of [['base', 'http://localhost:4311'], ['tip', 'http://localhost:4312']]) {
  for (const width of [390, 1440]) {
    const phone = width < 600;
    const ctx = await b.newContext({ viewport: { width, height: phone ? 844 : 900 }, isMobile: phone, hasTouch: phone, locale: 'en-GB' });
    const p = await ctx.newPage();
    await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => r.abort());
    await p.addInitScript(() => { try { localStorage.clear(); sessionStorage.clear(); } catch { /* none */ } });
    // --via <route>: open that page first and reach /create by the header's CREATE (the wash's sheet, which only the
    // rebuilt pages import, is then loaded, as it will be once a Create page imports it).
    if (a.via) { await p.goto(url + a.via, { waitUntil: 'domcontentloaded' }); await settle(p); await p.getByRole('button', { name: /^create$/i }).first().click(); await p.waitForURL(/\/create/); }
    else await p.goto(url + '/create', { waitUntil: 'domcontentloaded' });
    await settle(p);
    const sheet = await p.evaluate(() => getComputedStyle(document.querySelector('main#main-content')).isolation);
    const washed = await p.evaluate(() => !!document.querySelector('.page-wash'));
    const hero = p.getByLabel('Anonymous settlement generator');
    try { await hero.getByRole('button', { name: /^Town\b/ }).first().click({ timeout: 5000 }); } catch { /* the default size */ }
    await hero.getByRole('button', { name: /Forge a|Begin a settlement|Generate a/i }).first().click();
    let first = null;
    try {
      await p.waitForFunction(() => [...document.querySelectorAll('[role=status]')].some((e) => getComputedStyle(e).position === 'fixed' && getComputedStyle(e).inset === '0px'), null, { timeout: 15000, polling: 50 });
      first = await p.evaluate(PROBE);
    } catch { first = { reveal: 'never seen' }; }
    await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await p.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
    const end = await p.evaluate(PROBE);
    console.log(`${tree} ${width}: /create washed before the press: ${washed}; main's isolation ${sheet}`);
    console.log(`   as the product leaves it: ${JSON.stringify(first)}`);
    console.log(`   scrolled to the end:      ${JSON.stringify(end)}`);
    await ctx.close();
  }
}
await b.close();
for (const s of servers) s.close();
