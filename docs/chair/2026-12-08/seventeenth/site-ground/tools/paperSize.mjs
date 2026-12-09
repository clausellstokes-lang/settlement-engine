// paperSize.mjs: THE MEASURE OF THE PAPER AGAINST THE PAGE (SITE-GROUND 8, unit 1; the owner's order of 2026-12-09:
// "can it be measured to be at an appropriate dimension according to the bottom text on display and width?").
//
// For each route at each width, on a served production build, scrolled to the end of the page, in document pixels:
//   last    the bottom of the last thing on the page (the lowest visible element inside <main> that carries its own
//           text, or is a control, an image or a drawing);
//   foot    the foot of the OPAQUE paper (the paper's box, main::before, less its bottom dissolve, --wash-db);
//   footer  the top of the site's footer (the last <footer> outside <main>);
//   widest  the width of the widest such thing;
//   paperW  the opaque paper's width (the paper's box less its two side dissolves, --wash-dl and --wash-dr);
//   room    foot - last (the opaque paper left under the last thing); slack  paperW - widest.
// The reference route (--ref, default /terms: a long reading page) gives the long page's room and the reading
// relation at each width; a page is SHORT when its room exceeds the reference's by more than 1 px, NARROW when its
// slack exceeds the reference's by more than 1 px, each with the pixels.
// The paper's box is read from its computed style whichever way it is laid out: absolutely (top, bottom, left,
// width against <main>) or as an item of <main>'s grid (its margins against <main>, its used height and width).
// No page is changed; nothing is clicked.
//
// node paperSize.mjs --dist <built dist> --routes /terms,/signin [--widths 1440,390] [--ref /terms] [--json <file>]
//   (or --base <url> for a build already served). Exit 0.
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync, writeFileSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';
import { chromium, openPage, args } from './lib/open.mjs';

const a = args(process.argv.slice(2), { widths: '1440,390', ref: '/terms' });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon', '.txt': 'text/plain', '.xml': 'application/xml' };
function serve(dist) {
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const candidates = [join(dist, path), join(dist, path, 'index.html')];
    let file = candidates.find((f) => f.startsWith(dist) && existsSync(f) && statSync(f).isFile());
    if (!file && !extname(path)) file = join(dist, 'index.html');
    if (!file) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
    res.end(readFileSync(file));
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok({ url: `http://localhost:${server.address().port}`, close: () => server.close() })));
}

/** In the page: every figure above, in document pixels. */
export function measureInPage() {
  window.scrollTo(0, document.documentElement.scrollHeight);
  const sy = window.scrollY;
  const main = document.querySelector('main#main-content');
  const mr = main.getBoundingClientRect();
  const M = { top: mr.top + sy, bottom: mr.bottom + sy, left: mr.left, width: mr.width };
  const CONTROL = /^(INPUT|BUTTON|SELECT|TEXTAREA|IMG|SVG|CANVAS|VIDEO|A)$/i;
  let last = -Infinity; let lastName = ''; let widest = 0; let widestName = '';
  const name = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.classList.length ? '.' + [...e.classList].slice(0, 2).join('.') : '');
  for (const e of main.querySelectorAll('*')) {
    if (e.closest('svg') && e.tagName.toLowerCase() !== 'svg') continue;
    const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (!own && !CONTROL.test(e.tagName)) continue;
    const cs = getComputedStyle(e);
    if (cs.visibility !== 'visible' || cs.display === 'none' || +cs.opacity === 0 || cs.position === 'fixed') continue;
    const r = e.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    if (r.bottom + sy > last) { last = r.bottom + sy; lastName = name(e); }
    if (r.width > widest) { widest = r.width; widestName = name(e); }
  }
  const mc = getComputedStyle(main);
  const v = (k) => parseFloat(mc.getPropertyValue(k)) || 0;
  const pc = getComputedStyle(main, '::before');
  let paper = null;
  if (pc.content && pc.content !== 'none' && pc.content !== 'normal') {
    const px = (k) => parseFloat(pc[k]) || 0;
    if (pc.position === 'absolute') {
      const top = M.top + px('top'); const bottom = M.bottom - px('bottom');
      paper = { top, bottom, left: M.left + px('left'), width: px('width'), how: 'absolute' };
    } else {
      const top = M.top + px('marginTop') + (pc.position === 'relative' ? px('top') : 0);
      paper = { top, bottom: top + px('height'), left: M.left + px('marginLeft'), width: px('width'), how: 'grid' };
    }
  }
  const footers = [...document.querySelectorAll('footer')].filter((f) => !main.contains(f));
  const ft = footers.length ? footers[footers.length - 1].getBoundingClientRect().top + sy : null;
  const dl = v('--wash-dl'); const dr = v('--wash-dr'); const db = v('--wash-db');
  const vw = document.documentElement.clientWidth;
  const out = { last: Math.round(last), lastName, widest: Math.round(widest), widestName, footer: ft === null ? null : Math.round(ft), washed: !!main.closest('.page-wash'), sheet: main.closest('.page-wash')?.getAttribute('data-sheet') || null };
  if (paper) {
    // the opaque paper, clipped to the screen's width (main clips its overflow: the phone's side bands lie off it)
    const oL = Math.max(0, paper.left + dl); const oR = Math.min(vw, paper.left + paper.width - dr);
    Object.assign(out, { foot: Math.round(paper.bottom - db), paperBottom: Math.round(paper.bottom), paperW: Math.round(oR - oL), how: paper.how });
    out.room = out.foot - out.last; out.slack = out.paperW - out.widest;
  }
  return out;
}

if (import.meta.url === `file://${resolve(process.argv[1])}`) {
  const srv = a.base ? { url: a.base, close() {} } : await serve(resolve(a.dist));
  const routes = String(a.routes).split(',');
  if (!routes.includes(a.ref)) routes.unshift(a.ref);
  const widths = String(a.widths).split(',').map(Number);
  const browser = await chromium.launch();
  const rows = [];
  for (const width of widths) {
    for (const route of routes) {
      const { ctx, p } = await openPage(browser, { base: srv.url, route, width });
      await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await p.waitForTimeout(400);
      const m = await p.evaluate(measureInPage);
      rows.push({ route, width, ...m });
      await ctx.close();
    }
  }
  await browser.close(); srv.close();
  console.log('| page | width | last | foot | footer | widest | paperW | room | slack | SHORT | NARROW |');
  console.log('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const r of rows) {
    const ref = rows.find((x) => x.route === a.ref && x.width === r.width);
    r.short = r.room !== undefined && r.room - ref.room > 1 ? r.room - ref.room : 0;
    r.narrow = r.slack !== undefined && r.slack - ref.slack > 1 ? r.slack - ref.slack : 0;
    console.log(`| ${r.route} | ${r.width} | ${r.last} | ${r.foot ?? '-'} | ${r.footer ?? '-'} | ${r.widest} | ${r.paperW ?? '-'} | ${r.room ?? '-'} | ${r.slack ?? '-'} | ${r.short ? 'SHORT +' + r.short : '-'} | ${r.narrow ? 'NARROW +' + r.narrow : '-'} |`);
  }
  if (a.json) writeFileSync(a.json, JSON.stringify(rows, null, 1));
}
