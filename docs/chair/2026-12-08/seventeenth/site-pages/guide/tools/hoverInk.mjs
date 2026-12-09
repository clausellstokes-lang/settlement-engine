#!/usr/bin/env node
// hoverInk.mjs (SITE-PAGE GUIDE 6, the reader's row B-1): THE INK OF EACH REFERENCE ROW'S LABEL AND LINE, as the
// browser computes it: at rest, with the pointer on the label, with the pointer on the line (a real mouse move, 1440);
// on a phone (390, touch emulated) at rest and while a finger is down on the label (a touch held, not let go, so the
// page stays). The label is the link's first span, or the link when it holds no span (the join 4945e4495); the line
// is `.guide-after`, or the link's last span (before the rebuild, 25593112d). One JSON line a width.
//   node hoverInk.mjs --base http://localhost:4182 --width 1440
import { chromium, openPage, args } from '../../../site-ground/tools/lib/open.mjs';
const a = args(process.argv.slice(2), { route: '/about/guide', width: 1440 });
const b = await chromium.launch();
const { ctx, p } = await openPage(b, { base: a.base, route: a.route, width: a.width });
const phone = +a.width < 600;
const cdp = phone ? await ctx.newCDPSession(p) : null;
const SEL = 'a[href^="/compendium?tab="]';
const n = await p.locator(SEL).count();
const rows = [];
for (let i = 0; i < n; i++) {
  const where = await p.locator(SEL).nth(i).evaluate((link) => {
    link.scrollIntoView({ block: 'center' });
    const row = link.closest('li') || link;
    const spans = [...link.querySelectorAll('span')];
    const label = spans.length ? spans[0] : link;
    const line = row.querySelector('.guide-after') || spans[spans.length - 1];
    link.dataset.hiLabel = '1'; label.dataset.hiL = String(Math.random()); line.dataset.hiN = String(Math.random());
    const mid = (e) => { const r = e.getClientRects()[0]; return [r.left + Math.min(r.width / 2, 20), r.top + r.height / 2]; };
    return { tab: link.getAttribute('href').split('=')[1], label: mid(label), line: mid(line), l: label.dataset.hiL, n: line.dataset.hiN };
  });
  const ink = () => p.evaluate(({ l, n }) => {
    const c = (e) => getComputedStyle(e).color.replace(/rgba?\(|\)| /g, '');
    return [c(document.querySelector(`[data-hi-l="${l}"]`)), c(document.querySelector(`[data-hi-n="${n}"]`))].join(' / ');
  }, where);
  const row = { tab: where.tab, rest: await ink() };
  if (!phone) {
    await p.mouse.move(where.label[0], where.label[1]); await p.waitForTimeout(150); row.onLabel = await ink();
    await p.mouse.move(where.line[0], where.line[1]); await p.waitForTimeout(150); row.onLine = await ink();
    await p.mouse.move(1, 1); await p.waitForTimeout(100);
  } else {
    const [x, y] = where.label.map(Math.round);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await p.waitForTimeout(150);
    row.pressed = await ink();
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] }); await p.waitForTimeout(100);
  }
  rows.push(row);
}
console.log(JSON.stringify({ width: +a.width, base: a.base, url: p.url(), rows }));
await ctx.close(); await b.close();
