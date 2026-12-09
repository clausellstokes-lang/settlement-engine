#!/usr/bin/env node
// mountProbe.mjs: WHERE A LAYER IS MOUNTED (PAGE CHECK GROUND, 2026-12-09). On a washed page of a served build, a
// stand-in fixed layer (inset 0, opaque, at a z-index) is mounted in turn: as a direct child of <main> (where the e2e's
// named case and its arm mount theirs), inside the page's wrapper (the direct child of <main>, `div.sg`: where a page's
// own layer mounts), and deep inside the page's content. For each: what is PAINTED (pointer-events lifted for one
// hit-test, the e2e's probe) at the footer's Terms link and at the header's centre, and what a real tap at the screen's
// centre reaches. Phone 375 x 812 at the end (the in-flow footer in view); desk 1280 x 800 at the top (the band pinned).
// `--css <text>` injects a rule into the built page first (a plant in the built page; nothing in any tree changes).
//   node mountProbe.mjs --url http://localhost:4302 --route /terms [--css '<rule>'] [--z 45,1000]
import { chromium, args, settle, scrollTo } from './lib.mjs';
const a = args(process.argv.slice(2), { route: '/terms', z: '45,200,1000' });
const b = await chromium.launch();
const out = [];
for (const [w, h, at] of [[375, 812, 'end'], [1280, 800, 'top']]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => r.abort());
  await p.goto(a.url + a.route, { waitUntil: 'domcontentloaded' });
  await settle(p);
  if (a.css) await p.addStyleTag({ content: String(a.css) });
  await scrollTo(p, at);
  const r = await p.evaluate((zs) => {
    const painted = (x, y) => { const s = document.createElement('style'); s.textContent = '*{pointer-events:auto!important}'; document.head.appendChild(s); const el = document.elementFromPoint(x, y); s.remove(); return el; };
    const main = document.querySelector('main#main-content');
    const wrap = main.firstElementChild;
    const deep = wrap.querySelector('section, article, div > div') || wrap;
    const terms = [...document.querySelectorAll('footer nav[aria-label="Footer"] a[href]')].find((x) => x.textContent.trim() === 'Terms');
    const header = document.querySelector('header[data-sf-arrow-header]');
    const rows = [];
    for (const z of zs) {
      for (const [where, mount] of [['main >', (el) => main.appendChild(el)], ['main > .sg >', (el) => wrap.appendChild(el)], ['deep in .sg', (el) => deep.appendChild(el)]]) {
        const el = document.createElement('div');
        Object.assign(el.style, { position: 'fixed', inset: '0', zIndex: String(z), background: '#000' });
        mount(el);
        const t = terms.getBoundingClientRect(); const hb = header.getBoundingClientRect();
        const atTerms = (t.top >= 0 && t.bottom <= innerHeight) ? painted(t.left + t.width / 2, t.top + t.height / 2) : null;
        const atHeader = painted(hb.left + hb.width / 2, hb.top + Math.min(hb.height / 2, 20));
        const tap = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
        const name = (x) => !x ? 'not in view' : x === el ? 'LAYER' : terms.contains(x) ? 'Terms' : header.contains(x) ? 'header' : x.closest('footer') ? 'footer' : 'page';
        rows.push({ z, where, terms: name(atTerms), header: name(atHeader), tapCentre: name(tap) });
        el.remove();
      }
    }
    return { wrap: wrap.tagName.toLowerCase() + '.' + wrap.className.split(' ')[0], wrapPos: getComputedStyle(wrap).position, wrapZ: getComputedStyle(wrap).zIndex, mainIso: getComputedStyle(main).isolation, rows };
  }, a.z.split(',').map(Number));
  out.push({ size: `${w}x${h}@${at}`, ...r });
  await ctx.close();
}
await b.close();
for (const o of out) {
  console.log(`${o.size} wrapper ${o.wrap} ${o.wrapPos}/z ${o.wrapZ}, main isolation ${o.mainIso}`);
  for (const r of o.rows) console.log(`   z ${String(r.z).padEnd(5)} ${r.where.padEnd(13)} at Terms: ${r.terms.padEnd(12)} at header: ${r.header.padEnd(7)} tap centre: ${r.tapCentre}`);
}
