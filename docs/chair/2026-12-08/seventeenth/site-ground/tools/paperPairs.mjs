// paperPairs.mjs: THE SEEN EDGE'S PAIRS, MEASURED AND PRINTED (SITE-GROUND 13, unit 1; the chair's ruling of 2026-12-09
// 04:13 UTC as amended: the cure is a pair of figures for each page AT REST, read by 2c's anchors, default 0, printed by
// a tool, never typed).
//
// For each washed route at 1440 wide, at 900, 1400 and 2160 high, on a served build, in document pixels:
//   the paper rendered alone, black on white, in the page only (paperCentre.mjs's scratch: the painting, the veil, the
//   content, the header, the footer and every fixed layer taken away), its alpha read from the picture;
//   THE COLUMN: the span across of every visible thing in <main> with its own text, a control or a drawing;
//   SEEN: a pixel is paper as seen when its alpha >= 0.5. For each x of the column (every px), the first such row under
//   the header's foot and inside the paper's box (the seen head) and the last such row inside the box (the seen foot; a
//   mark of the shell at the header's foot is not the paper); the seen head and foot are their MEANS
//   over the column's span;
//   THE DISSOLVE'S MIDDLE LINES: the paper's box top + dt / 2 and its foot - db / 2 (main::before as laid out);
//   THE PAIR: head = seen head - the head's middle line (px the seen head stands inside it), foot = the foot's middle
//   line - seen foot (px the seen foot stands inside it), each rounded to 1 px;
//   SHORT: the sheet stands in its root's floor with room to spare (2c's centring acts: the room under the sheet less
//   the root's foot padding > 0.5 px; that room is `slack`). A band or long page is not short.
//   THE GUARANTEE (short rows): above = seen head - the header's foot; below = the footer's top - seen foot; roomA =
//   the first line's top - seen head; roomB = seen foot - the last thing's foot; lines = the lines' middle against the
//   room's middle (header foot to footer top).
// A page gets a pair when it stands short at one of the three heights (a window up to 2160 high); its pair is the mean
// over the rows where it stands short at 900 and 1400 (or 2160 alone when only there).
//
// node paperPairs.mjs --base <url> --routes /verify-email,... [--heights 900,1400,2160] [--css <scratch.css>]
//   [--grow 0|1|2]      (a notice of one or two lines put under the sheet's head, in the page only)
//   [--block <file>]    (inject the pairs block of this stylesheet into the page before measuring: an iteration)
//   [--iterate <n>]     seek each pair's fixed point, at most n rounds (see below), then print
//   [--print]           print the block for src/styles/siteWash.css from what it measured
//   [--check <file>]    exit 1 when the file's block differs from what it measures by more than 2 px (the served
//                       build must carry that file's block)
//   [--json <file>]
import { writeFileSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium, args } from './lib/open.mjs';
const require = createRequire(import.meta.url);
const sharp = require('sharp');

const a = args(process.argv.slice(2), { heights: '900,1400,2160', grow: '0' });
const BEGIN = '/* THE PAIRS: BEGIN';
const END = '/* THE PAIRS: END */';

export function readBlock(file) {
  const s = readFileSync(file, 'utf8');
  const i = s.indexOf(BEGIN); const j = s.indexOf(END);
  if (i < 0 || j < 0) return { text: '', pairs: {} };
  const text = s.slice(i, j + END.length);
  const pairs = {};
  const re = /data-view="([^"]+)"\][^{]*\{\s*--wash-seen-head:\s*(-?\d+)px;\s*--wash-seen-foot:\s*(-?\d+)px;/g;
  let m; while ((m = re.exec(text))) pairs[m[1]] = { head: +m[2], foot: +m[3] };
  return { text, pairs };
}

function grow(n) {
  const sheet = document.querySelector('main#main-content > .sg > .sg-sheet');
  if (!sheet || !n) return 0;
  const before = sheet.getBoundingClientRect().height;
  const p = document.createElement('p');
  p.setAttribute('data-scratch-notice', '');
  p.innerHTML = n === 1 ? 'A notice of one line.' : 'A notice of two lines,<br>its second line.';
  // where a notice stands: under the sheet's head (its first child), never under the last line
  const head = sheet.firstElementChild;
  if (head && head.nextSibling) sheet.insertBefore(p, head.nextSibling); else sheet.appendChild(p);
  return sheet.getBoundingClientRect().height - before;
}

function readGeometry() {
  window.scrollTo(0, 0);
  const main = document.querySelector('main#main-content');
  const mr = main.getBoundingClientRect();
  const CONTROL = /^(INPUT|BUTTON|SELECT|TEXTAREA|IMG|SVG|CANVAS|VIDEO|A)$/i;
  let first = Infinity; let last = -Infinity; let L = Infinity; let R = -Infinity;
  for (const e of main.querySelectorAll('*')) {
    if (e.closest('svg') && e.tagName.toLowerCase() !== 'svg') continue;
    const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (!own && !CONTROL.test(e.tagName)) continue;
    const cs = getComputedStyle(e);
    if (cs.visibility !== 'visible' || cs.display === 'none' || +cs.opacity === 0 || cs.position === 'fixed') continue;
    const r = e.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    first = Math.min(first, r.top); last = Math.max(last, r.bottom);
    L = Math.min(L, r.left); R = Math.max(R, r.right);
  }
  const ms = getComputedStyle(main);
  const dt = parseFloat(ms.getPropertyValue('--wash-dt')) || 0;
  const db = parseFloat(ms.getPropertyValue('--wash-db')) || 0;
  const pc = getComputedStyle(main, '::before');
  const px = (k) => parseFloat(pc[k]) || 0;
  const boxTop = mr.top + px('top'); const boxBottom = mr.bottom - px('bottom');
  const sg = main.querySelector(':scope > .sg'); const sheet = sg && sg.querySelector(':scope > .sg-sheet');
  let slack = 0;
  if (sg && sheet) slack = sg.getBoundingClientRect().bottom - (parseFloat(getComputedStyle(sg).paddingBottom) || 0) - sheet.getBoundingClientRect().bottom;
  const footers = [...document.querySelectorAll('footer')].filter((f) => !main.contains(f));
  const ftr = footers.length ? footers[footers.length - 1].getBoundingClientRect().top : null;
  const wrap = document.querySelector('.page-wash');
  return { view: wrap ? wrap.getAttribute('data-view') : null, hdr: mr.top, first, last, L, R, dt, db,
    boxTop, boxBottom, headMid: boxTop + dt / 2, footMid: boxBottom - db / 2, boxH: boxBottom - boxTop, slack, ftr,
    seenHeadVar: ms.getPropertyValue('--wash-seen-head').trim(), seenFootVar: ms.getPropertyValue('--wash-seen-foot').trim() };
}

function scratchAlpha() {
  const s = document.createElement('style');
  s.textContent = `html, body, #root, .page-wash { background: #fff !important; }
  .page-wash main#main-content::before { background: #000 !important; }
  main#main-content > * { visibility: hidden !important; }
  header, footer, nav { visibility: hidden !important; }`;
  document.head.appendChild(s);
  for (const e of document.querySelectorAll('body *')) if (getComputedStyle(e).position === 'fixed') e.style.setProperty('visibility', 'hidden', 'important');
}

const r1 = (v) => (v === null || !Number.isFinite(v) ? null : Math.round(v * 10) / 10);

export async function measure(browser, base, route, w, h, { css = null, block = null, n = 0 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, locale: 'en-GB' });
  const p = await ctx.newPage();
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => r.abort());
  await p.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 45000 });
  try { await p.waitForSelector('[data-sf-route-loading]', { state: 'detached', timeout: 15000 }); } catch { /* none */ }
  await p.evaluate(async () => { await document.fonts.ready; });
  if (css) await p.addStyleTag({ content: css });
  if (block) await p.addStyleTag({ content: block });
  const grew = await p.evaluate(grow, n);
  await p.waitForTimeout(400);
  const g = await p.evaluate(readGeometry);
  await p.evaluate(scratchAlpha);
  await p.waitForTimeout(200);
  const png = await p.screenshot({ fullPage: true });
  await ctx.close();
  const { data, info } = await sharp(png).greyscale().raw().toBuffer({ resolveWithObject: true });
  const W = info.width; const H = info.height; const A = (x, y) => 1 - data[y * W + x] / 255;
  const heads = []; const feet = [];
  for (let x = Math.max(0, Math.round(g.L)); x < Math.min(W, Math.round(g.R)); x++) {
    let hd = null; let ft = null;
    for (let y = Math.max(0, Math.ceil(g.hdr), Math.floor(g.boxTop)); y < Math.min(H, Math.ceil(g.boxBottom)); y++) if (A(x, y) >= 0.5) { if (hd === null) hd = y; ft = y + 1; }
    if (hd !== null) { heads.push(hd); feet.push(ft); }
  }
  const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
  const head = mean(heads); const foot = mean(feet);
  const short = g.slack > 0.5;
  const o = { route, view: g.view || route.slice(1).replace('/', '-'), win: `${w}x${h}`, grew: r1(grew), short, slack: r1(g.slack), boxH: r1(g.boxH),
    colW: Math.round(g.R - g.L), seenHead: r1(head), seenFoot: r1(foot), headMid: r1(g.headMid), footMid: r1(g.footMid),
    pairHead: r1(head - g.headMid), pairFoot: r1(g.footMid - foot), vars: [g.seenHeadVar, g.seenFootVar].join(' '),
    above: r1(head - g.hdr), below: g.ftr === null ? null : r1(g.ftr - foot), roomA: r1(g.first - head), roomB: r1(foot - g.last),
    lines: g.ftr === null ? null : r1((g.first + g.last) / 2 - (g.hdr + g.ftr) / 2) };
  o.missPaint = r1(o.above - o.below); o.missRoom = r1(o.roomA - o.roomB);
  return o;
}

export function printBlock(pairs) {
  const rows = Object.keys(pairs).sort().map((v) => `    .page-wash[data-view="${v}"] main#main-content { --wash-seen-head: ${pairs[v].head}px; --wash-seen-foot: ${pairs[v].foot}px; }`);
  return [`${BEGIN} (printed by docs/chair/2026-12-08/seventeenth/site-ground/tools/paperPairs.mjs --print; never typed:`,
    '   run the tool on a served build and paste its block whole; --check fails when this block is more than 2 px off) */',
    '@supports (anchor-name: --wash-sheet) {', '  @media (min-width: 640px) {', ...rows, '  }', '}', END].join('\n');
}

function pairsOf(rows) {
  // the pairs: mean over the short rows at 900 and 1400, else 2160 alone
  const pairs = {};
  for (const route of new Set(rows.map((o) => o.route))) {
    const mine = rows.filter((o) => o.route === route && o.short);
    if (!mine.length || !mine[0].view) continue;
    const use = mine.some((o) => /x(900|1400)$/.test(o.win)) ? mine.filter((o) => /x(900|1400)$/.test(o.win)) : mine;
    const m = (k) => use.reduce((s, o) => s + o[k], 0) / use.length;
    pairs[mine[0].view] = { head: Math.round(m('pairHead')), foot: Math.round(m('pairFoot')) };
  }
  return pairs;
}

async function measureAll(browser, css, block, quiet = false) {
  const heights = String(a.heights).split(',').map(Number);
  const rows = [];
  for (const route of String(a.routes).split(',')) {
    for (const h of heights) {
      const o = await measure(browser, a.base, route, 1440, h, { css, block, n: +a.grow });
      rows.push(o);
      if (!quiet) console.log([o.win, route, o.view, o.short ? `SHORT slack ${o.slack}` : `long/band slack ${o.slack}`, `grew ${o.grew}`, `box ${o.boxH} col ${o.colW}`,
        `pair head ${o.pairHead} foot ${o.pairFoot} (declared ${o.vars || 'none'})`, `above ${o.above} below ${o.below} (miss ${o.missPaint})`,
        `roomA ${o.roomA} roomB ${o.roomB} (miss ${o.missRoom})`, `lines ${o.lines}`].join(' | '));
    }
  }
  return rows;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const browser = await chromium.launch();
  const css = a.css ? readFileSync(a.css, 'utf8') : null;
  let block = a.block ? readBlock(a.block).text : null;
  // --iterate <n>: THE FIXED POINT. A pair moves the paper's foot, the foot's tear is the noise sampled at the paper's
  // new height, so the pair is sought where the declared pair equals the measured one: each round injects the block
  // of the round before (in the page only) and takes, per page, the secant through its last two rounds (the measured
  // pair itself in the first); it stops when every page is within 1 px. The block printed is the last round's.
  let declared = a.block ? readBlock(a.block).pairs : {};
  let pairs;
  if (a.iterate) {
    const hist = {};
    for (let k = 0; k < +a.iterate; k++) {
      const rows = await measureAll(browser, css, block, true);
      const meas = pairsOf(rows);
      let worst = 0; const next = {};
      for (const v of Object.keys(meas)) {
        const d = declared[v] || { head: 0, foot: 0 }; const m = meas[v];
        worst = Math.max(worst, Math.abs(d.head - m.head), Math.abs(d.foot - m.foot));
        const h = (hist[v] ||= []); h.push({ p: d.foot, f: m.foot });
        let foot = m.foot;
        if (h.length >= 2) { const [u, w] = h.slice(-2); const s1 = (w.f - u.f) / ((w.p - u.p) || 1); if (w.p !== u.p && s1 !== 1) foot = Math.round(w.p + (w.f - w.p) / (1 - s1)); }
        next[v] = { head: m.head, foot };
      }
      console.log(`ROUND ${k}: worst ${worst} px; measured ${JSON.stringify(meas)}`);
      if (worst <= 1) { pairs = declared; break; }
      declared = next; block = printBlock(next); pairs = next;
    }
  }
  const rows = await measureAll(browser, css, block);
  if (!a.iterate) pairs = pairsOf(rows);
  console.log('PAIRS', JSON.stringify(pairs));
  if (a.print) console.log(printBlock(pairs));
  let code = 0;
  if (a.check) {
    const file = readBlock(a.check).pairs; const meas = pairsOf(rows);
    for (const v of new Set([...Object.keys(file), ...Object.keys(meas)])) {
      const f = file[v] || { head: 0, foot: 0 }; const m = meas[v] || { head: 0, foot: 0 };
      const ok = Math.abs(f.head - m.head) <= 2 && Math.abs(f.foot - m.foot) <= 2;
      if (!ok) code = 1;
      console.log(`CHECK ${v}: file ${f.head}/${f.foot} measured ${m.head}/${m.foot} ${ok ? 'OK' : 'OFF by more than 2 px'}`);
    }
    console.log(code ? 'CHECK FAILED' : 'CHECK OK');
  }
  if (a.json) writeFileSync(a.json, JSON.stringify(rows, null, 1));
  await browser.close();
  process.exit(code);
}
