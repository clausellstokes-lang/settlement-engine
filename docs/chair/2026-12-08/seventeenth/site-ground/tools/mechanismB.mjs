// mechanismB.mjs: THE MEASURE OF MECHANISM B BEFORE ANY BUILD (SITE-GROUND 9, unit 2a; the chair's prompt, point 5).
//
// On a served production build of TODAY's tree, each route at each viewport, scrolled to the end: every box in the
// shell (every element under <main>, <main> itself, the paper main::before as its computed style places it, the
// footer, every other child of the shell's column) is read; then mechanism B is applied IN THE PAGE ONLY (main's
// inline `flex` lifted, main's min-height 0, the footer's `margin-top: auto`, as App.jsx would do at a desk under the
// wash) and every box is read again.
//   moved      the elements under <main> whose box changed (i): a box that depends on main's height;
//   footer     the footer's top before and after (ii); shell  the other children of the shell's column that moved;
//   fixed      the fixed elements under <main> whose box changed;
//   between    the pixels that differ, between the paper's new foot and the footer, from the same region of today's
//              page with the paper alone hidden (iii): 0 means only the veiled painting stands there;
//   paper      the paper's box bottom before and after.
// --plant adds a CSS rule before the reading (to show a reading bites). Nothing is clicked.
//
// --mech A2 or --mech C applies this seat's other mechanisms instead of B (each a style sheet added in the page); --second plants
// a second in-flow child of <main> after div.sg (margin 20px auto; max-width 400px; one line of text) before any reading.
// node mechanismB.mjs --base <url> --routes /terms,... [--views 1440x900,800x900,1440x1400] [--mech B|A2|C] [--second] [--plant "<css>"] [--json f]
import { writeFileSync } from 'node:fs';
import { chromium, openPage, args } from './lib/open.mjs';

const a = args(process.argv.slice(2), { views: '1440x900,800x900,1440x1400' });

function read() {
  window.scrollTo(0, document.documentElement.scrollHeight);
  const sy = window.scrollY;
  const main = document.querySelector('main#main-content');
  const box = (e) => { const r = e.getBoundingClientRect(); return [Math.round((r.left) * 10) / 10, Math.round((r.top + sy) * 10) / 10, Math.round(r.width * 10) / 10, Math.round(r.height * 10) / 10].join(','); };
  const under = {};
  const fixed = {};
  [...main.querySelectorAll('*')].forEach((e, i) => {
    const k = i + ':' + e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : '');
    (getComputedStyle(e).position === 'fixed' ? fixed : under)[k] = box(e);
  });
  const shell = {};
  [...main.parentElement.children].forEach((e, i) => { if (e !== main) shell[i + ':' + e.tagName.toLowerCase()] = box(e); });
  const pc = getComputedStyle(main, '::before');
  const mr = main.getBoundingClientRect();
  const paperBottom = pc.content && pc.content !== 'none' ? Math.round(mr.bottom + sy - (parseFloat(pc.bottom) || 0)) : null;
  const footers = [...document.querySelectorAll('footer')].filter((f) => !main.contains(f));
  const ft = footers[footers.length - 1].getBoundingClientRect().top + sy;
  return { under, fixed, shell, wrap: box(main.parentElement), main: box(main), paperBottom, footerTop: Math.round(ft * 10) / 10, sy, docH: document.documentElement.scrollHeight };
}

// MECHANISM A2 (this seat's, measured beside B): <main> keeps its floor and its flex; at a desk it is a one-column
// grid of EIGHT explicit auto rows packed from the top, and the paper stays absolutely positioned with its own rules,
// its containing block the grid area of every explicit row (an absolutely positioned item takes no cell).
const A2 = '@media (min-width: 640px) { .page-wash main#main-content { display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: repeat(8, auto); align-content: start; } .page-wash main#main-content::before { grid-row: 1 / -1; grid-column: 1; } }';
// MECHANISM C (this seat's): <main> untouched (its floor, its flex, block flow); main::after, an empty block at the
// end of main's flow, is the anchor, and the paper's foot is set against it (CSS anchor positioning).
const C = '@media (min-width: 640px) { .page-wash main#main-content::after { content: ""; display: block; anchor-name: --wash-foot; } .page-wash main#main-content::before { bottom: calc(anchor(--wash-foot top) + var(--wash-fband)); } }';
function applyA2(css) { const s = document.createElement('style'); s.textContent = css; document.head.append(s); }
function plantSecond() {
  const d = document.createElement('div'); d.id = 'second-child';
  d.style.cssText = 'margin: 20px auto; max-width: 400px; font: 16px serif;';
  d.textContent = 'A second child of main, in flow.';
  document.querySelector('main#main-content > .sg').after(d);
}
function applyB() {
  const main = document.querySelector('main#main-content');
  main.style.flex = '';
  main.style.minHeight = '0px';
  const footers = [...document.querySelectorAll('footer')].filter((f) => !main.contains(f));
  footers[footers.length - 1].style.marginTop = 'auto';
}

const browser = await chromium.launch();
const rows = [];
for (const view of a.views.split(',')) {
  const [w, h] = view.split('x').map(Number);
  for (const route of a.routes.split(',')) {
    const { ctx, p } = await openPage(browser, { base: a.base, route, width: w });
    await p.setViewportSize({ width: w, height: h });
    if (a.plant) await p.addStyleTag({ content: a.plant });
    if (a.second) await p.evaluate(plantSecond);
    await p.waitForTimeout(500);
    const before = await p.evaluate(read);
    if (a.mech === 'A2') await p.evaluate(applyA2, A2); else if (a.mech === 'C') await p.evaluate(applyA2, C); else await p.evaluate(applyB);
    await p.waitForTimeout(300);
    const after = await p.evaluate(read);
    const diff = (x, y) => Object.keys({ ...x, ...y }).filter((k) => x[k] !== y[k]);
    const moved = diff(before.under, after.under);
    const fixedMoved = diff(before.fixed, after.fixed);
    const shellMoved = diff(before.shell, after.shell).concat(before.wrap === after.wrap ? [] : ['wrapper']);
    // (iii): between the paper's new foot and the footer, compare with today's page, the paper alone hidden.
    let between = null; let region = null;
    if (after.paperBottom != null && after.footerTop - after.paperBottom >= 1) {
      region = { x: 0, y: after.paperBottom, width: w, height: Math.min(after.footerTop, after.sy + h) - after.paperBottom };
      if (region.height >= 1 && region.y >= after.sy) {
        const clip = { ...region, y: region.y - after.sy };
        const shotB = await p.screenshot({ clip });
        // today's page with the paper hidden, at the same scroll, the same boxes (B applied too, so the footer is where it is)
        await p.addStyleTag({ content: '.page-wash main#main-content::before { visibility: hidden }' });
        await p.waitForTimeout(200);
        await p.evaluate((y) => window.scrollTo(0, y), after.sy);
        const shotP = await p.screenshot({ clip });
        between = shotB.equals(shotP) ? 0 : 'differ';
        if (between) { writeFileSync(`/tmp/claude-0/s/111920292949/scratchpad/between-${route.replace(/\W/g, '_')}-${view}.png`, shotB); }
      }
    }
    rows.push({ view, route, moved: moved.length, movedFirst: moved.slice(0, 3).map((k) => `${k} ${before.under[k]} -> ${after.under[k]}`),
      fixed: fixedMoved.length, shell: shellMoved, footer: `${before.footerTop} -> ${after.footerTop}`, docH: `${before.docH} -> ${after.docH}`,
      paper: `${before.paperBottom} -> ${after.paperBottom}`, main: `${before.main} -> ${after.main}`, between, region });
    await ctx.close();
  }
}
await browser.close();
for (const r of rows) console.log(`${r.view} ${r.route} moved=${r.moved} fixed=${r.fixed} shell=${r.shell.length ? r.shell.join('|') : 0} footer ${r.footer} doc ${r.docH} paperFoot ${r.paper} between=${r.between}${r.region ? ' (' + Math.round(r.region.height) + 'px)' : ''}${r.moved ? ' FIRST ' + r.movedFirst.join(' ; ') : ''}`);
if (a.json) writeFileSync(a.json, JSON.stringify(rows, null, 1));
