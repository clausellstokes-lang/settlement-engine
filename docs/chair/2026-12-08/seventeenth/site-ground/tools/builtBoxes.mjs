// builtBoxes.mjs: EVERY BOX OF THE SHELL, BASE BESIDE TIP, ON TWO SERVED BUILDS (SITE-GROUND 10, unit 1: the chair's
// proofs (a), (d) and (h) re-run on the BUILT tree, not in the page).
//
// For each route at each viewport, on each build, scrolled to the end of the page, in document pixels (0.1 px):
//   under   every element under <main> that is not fixed (its box);  fixed  every fixed element under <main>;
//   shell   every other child of the shell's column, and the painted wrapper;  main  <main>'s own box;
//   paper   the paper's box (main::before) from its resolved top, bottom, left and width against <main>;
//   footer  the top of the site's footer (the last <footer> outside <main>);  doc  the document's height.
// Then base beside tip: the count of boxes that moved under <main> (and the first three named), fixed, shell; the
// footer and the document equal or not; the paper's box equal, or its foot old -> new. A row is FILLS when the paper's
// box is equal to the pixel, SHORT when only its foot moved, up or down, on a row where the tip stands short (2c's
// centring leaves room under the sheet: the room under it less its root's foot padding > 0.5 px, paperPairs.mjs's
// `slack`; SITE-GROUND 14: a short page's seen-edge pair may take its foot down, Sign in's +10). A foot that moves on
// a row that is not short is OTHER. No page is changed; nothing is clicked.
//
// node builtBoxes.mjs --base <url> --tip <url> --routes /terms,/signin [--views 1440x900,800x900,1440x1400,390x844]
//   [--json <file>]   Exit 0 when nothing but a short row's paper foot moved; 1 when anything else did.
import { writeFileSync } from 'node:fs';
import { chromium, openPage, args } from './lib/open.mjs';

const a = args(process.argv.slice(2), { views: '1440x900,800x900,1440x1400,390x844' });

function read() {
  window.scrollTo(0, document.documentElement.scrollHeight);
  const sy = window.scrollY;
  const r1 = (v) => Math.round(v * 10) / 10;
  const main = document.querySelector('main#main-content');
  const box = (e) => { const r = e.getBoundingClientRect(); return [r1(r.left), r1(r.top + sy), r1(r.width), r1(r.height)].join(','); };
  const under = {}; const fixed = {};
  [...main.querySelectorAll('*')].forEach((e, i) => {
    const k = i + ':' + e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : '');
    (getComputedStyle(e).position === 'fixed' ? fixed : under)[k] = box(e);
  });
  const shell = {};
  [...main.parentElement.children].forEach((e, i) => { if (e !== main) shell[i + ':' + e.tagName.toLowerCase()] = box(e); });
  shell.wrapper = box(main.parentElement);
  const pc = getComputedStyle(main, '::before');
  const mr = main.getBoundingClientRect();
  const paper = pc.content && pc.content !== 'none'
    ? [r1(mr.left + parseFloat(pc.left)), r1(mr.top + sy + parseFloat(pc.top)), r1(parseFloat(pc.width)), r1(mr.bottom + sy - parseFloat(pc.bottom))].join(',')
    : 'none';
  const footers = [...document.querySelectorAll('footer')].filter((f) => !main.contains(f));
  const ft = footers.length ? r1(footers[footers.length - 1].getBoundingClientRect().top + sy) : null;
  const sg = main.querySelector(':scope > .sg'); const sheet = sg && sg.querySelector(':scope > .sg-sheet');
  const slack = sg && sheet ? sg.getBoundingClientRect().bottom - (parseFloat(getComputedStyle(sg).paddingBottom) || 0) - sheet.getBoundingClientRect().bottom : 0;
  return { under, fixed, shell, main: box(main), paper, footer: ft, doc: document.documentElement.scrollHeight, washed: !!document.querySelector('.page-wash'), short: slack > 0.5 };
}

const browser = await chromium.launch();
const rows = []; let bad = 0;
for (const view of a.views.split(',')) {
  const [w, h] = view.split('x').map(Number);
  for (const route of a.routes.split(',')) {
    const got = {};
    for (const side of ['base', 'tip']) {
      const { ctx, p } = await openPage(browser, { base: a[side], route, width: w });
      await p.setViewportSize({ width: w, height: h });
      await p.waitForTimeout(500);
      got[side] = await p.evaluate(read);
      await ctx.close();
    }
    const { base: B, tip: T } = got;
    const diff = (x, y) => Object.keys({ ...x, ...y }).filter((k) => x[k] !== y[k]);
    const moved = diff(B.under, T.under); const fixedMoved = diff(B.fixed, T.fixed); const shellMoved = diff(B.shell, T.shell);
    const [bl, bt, bw, bb] = B.paper.split(','); const [tl, tt, tw, tb] = T.paper.split(',');
    const paperKind = B.paper === T.paper ? 'FILLS' : (T.short && bl === tl && bt === tt && bw === tw ? `SHORT ${bb} -> ${tb} (${Math.abs(Math.round(bb - tb))} px ${+tb < +bb ? 'up' : 'down'})` : `OTHER ${B.paper} -> ${T.paper}`);
    const row = { view, route, washed: `${B.washed}/${T.washed}`, under: Object.keys(T.under).length, moved: moved.length,
      movedFirst: moved.slice(0, 3).map((k) => `${k} ${B.under[k]} -> ${T.under[k]}`), fixed: fixedMoved.length, shell: shellMoved,
      main: B.main === T.main ? 'equal' : `${B.main} -> ${T.main}`, footer: B.footer === T.footer ? `equal ${T.footer}` : `${B.footer} -> ${T.footer}`,
      doc: B.doc === T.doc ? `equal ${T.doc}` : `${B.doc} -> ${T.doc}`, paper: paperKind };
    if (moved.length || fixedMoved.length || shellMoved.length || B.main !== T.main || B.footer !== T.footer || B.doc !== T.doc || paperKind.startsWith('OTHER')) bad++;
    rows.push(row);
    console.log(`${view} ${route} washed=${row.washed} boxes=${row.under} moved=${row.moved}${row.moved ? ' ' + row.movedFirst.join(' ; ') : ''} fixed=${row.fixed} shell=${shellMoved.length ? shellMoved.join('|') : 0} main=${row.main} footer=${row.footer} doc=${row.doc} paper=${row.paper}`);
  }
}
await browser.close();
if (a.json) writeFileSync(a.json, JSON.stringify(rows, null, 1));
console.log(`${rows.length} rows; ${bad} with anything moved but a short page's paper foot`);
process.exit(bad ? 1 : 0);
