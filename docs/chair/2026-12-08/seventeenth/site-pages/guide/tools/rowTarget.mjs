#!/usr/bin/env node
// rowTarget.mjs (SITE-PAGE GUIDE 5, finding G-1): FOR EACH OF THE REFERENCE'S EIGHT COMPENDIUM LINKS, as the browser
// has it: the accessible name (CDP's own accessibility tree), the address, and whether the ROW is the link's target:
// the link's box against its row's (the li's) box inside its hairlines, and what a click lands on at the row's corners (2 px in), its
// middle and the middle of its line (elementFromPoint, the link or inside it). One JSON line a width.
//   node rowTarget.mjs --base http://localhost:4282 --route /about/guide --width 390
import { chromium, openPage, args } from '../../../site-ground/tools/lib/open.mjs';
const a = args(process.argv.slice(2), { route: '/about/guide', width: 1440 });
const b = await chromium.launch();
const { ctx, p } = await openPage(b, { base: a.base, route: a.route, width: a.width });
const cdp = await ctx.newCDPSession(p);
const { nodes } = await cdp.send('Accessibility.getFullAXTree');
const names = nodes.filter((n) => n.role?.value === 'link').map((n) => n.name?.value || '');
const rows = await p.evaluate(() => [...document.querySelectorAll('#reference a[href^="/compendium?tab="]')].map((link) => {
  link.scrollIntoView({ block: 'center' });
  const row = link.closest('li') || link;
  // The row's box inside its own hairlines (the li's border box less its top and bottom rules).
  const o = row.getBoundingClientRect(); const cs = getComputedStyle(row); const bt = parseFloat(cs.borderTopWidth) || 0; const bb = parseFloat(cs.borderBottomWidth) || 0;
  const r = { x: o.x, y: o.y + bt, width: o.width, height: o.height - bt - bb, left: o.left, right: o.right, top: o.top + bt, bottom: o.bottom - bb };
  const l = link.getBoundingClientRect();
  const line = row.querySelector('.guide-after') || [...row.querySelectorAll('span')].pop();
  const lr = line?.getBoundingClientRect();
  const pts = [[r.left + 2, r.top + 2], [r.right - 2, r.top + 2], [r.left + 2, r.bottom - 2], [r.right - 2, r.bottom - 2], [(r.left + r.right) / 2, (r.top + r.bottom) / 2]];
  if (lr) pts.push([(lr.left + lr.right) / 2, (lr.top + lr.bottom) / 2]);
  const hits = pts.map(([x, y]) => { const e = document.elementFromPoint(x, y); return !!(e && (e === link || link.contains(e))); });
  const R = (q) => [q.x, q.y, q.width, q.height].map((v) => Math.round(v * 10) / 10).join(',');
  return { href: link.getAttribute('href'), text: link.textContent, row: R(r), link: R(l), boxEqual: R(r) === R(l), hits: hits.map((h) => (h ? 1 : 0)).join('') };
}));
for (const r of rows) r.spoken = names.includes(r.text) ? r.text : (names.find((n) => r.text.startsWith(n)) ?? '(not found)');
console.log(JSON.stringify({ width: +a.width, base: a.base, rows }));
await ctx.close(); await b.close();
