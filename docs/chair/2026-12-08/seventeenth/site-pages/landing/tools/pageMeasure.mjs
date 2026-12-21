#!/usr/bin/env node
// pageMeasure.mjs: WHAT THE LANDING PRINTS AND HOW IT IS DRAWN (SITE-PAGES landing, part 0, items 3 to 7 and 9;
// item 8 with --signed).
//
//   node docs/chair/2026-12-08/seventeenth/site-pages/landing/tools/pageMeasure.mjs \
//        --base http://localhost:4181 --route / --width 1440 [--signed] [--dwell 900] \
//        [--json out.json] [--text text.txt]
//
// The page is opened (lib/landing.mjs), its faces loaded, and walked once by real screens (innerHeight steps) so
// every lazy part mounts; then, from the top, in `main#main-content` only:
//  type      every visible text node's computed font size: the sizes (with counts), the smallest, and every run under
//            14 px at desk (under 12 px under 600 px wide) with its tag and its place (section, classes);
//  gold      every element of the document whose computed background-color is the gold primary face
//            (rgb(201,162,76) within 8 a channel), by screen (its top over innerHeight, 1-based), main apart from the
//            shell; each as an ACTION (button, a, [role=button], .sf-btn), DRAWN AS AN ACTION (gold face with text, not a
//            control) or a DECORATION (no text); the launch skin (Button's data-skin="launch") apart;
//  contrast  the text of main made transparent (and its shadows none), the viewport photographed at steps of 0.6 of a
//            screen (so no line box falls only across screen edges), every second pixel inside each text line box read
//            (each line box on the first screen it stands wholly on, clear of fixed or sticky chrome outside main). The
//            run's colour is composited on each pixel and the WCAG ratio taken; a run's ratio is the median of its
//            pixels', its worst the 5th percentile. Its ground is PAINTING when the run stands in the hero
//            (.sf-landing-hero) or the closing section (#closer); PAPER when the median ground pixel is within 3 a
//            channel of the page tone (#FBF5E6); CREAM when every channel is 236 or more (the cream cards, #FFFBF5 and
//            the like); else OTHER (gold, a tint, the film). A run drawn with transparent letters (gradient text) cannot
//            be read and is listed apart;
//  length    document scrollHeight over innerHeight (after the walk, at the top);
//  words     main's printed text by the proof tool's own reader and counter (e2e/support/pageProof.js
//            readPrintedText / countWords, as rebuild-guard/tools/proofPages.mjs take uses them), and a whitespace split;
//  anatomy   h1..h3 in order; every `p` of three rendered lines or more (one Range per character, a new line when a
//            character's top passes the last line's middle): characters over lines, median and largest; counts of left
//            stripes (border-left wider than 1 px on a box holding text), gradients (background-image), rounded boxes
//            (any corner radius > 0, buttons apart), shadows (box-shadow), tinted boxes (an opaque-ish background other
//            than the page tone, holding text; controls apart);
//  --text    one line per visible text node of main, in document order: `<size>\t<tag>\t<text>`.
// Prints a readable report; --json writes everything.
import { writeFileSync } from 'node:fs';
import { chromium, args, openLanding, settleFonts, scrollThrough } from './lib/landing.mjs';
import { decodePng } from '../../../rebuild-guard/tools/proofPages.mjs';
import { readPrintedText, countWords } from '../../../../../../../e2e/support/pageProof.js';

const a = args(process.argv.slice(2), { base: 'http://localhost:4181', route: '/', width: 1440, dwell: 900 });
const signed = a.signed === true || a.signed === 'true';
const browser = await chromium.launch();
const { p, outside } = await openLanding(browser, { ...a, signed });
try { await p.waitForSelector('[data-sf-route-loading]', { state: 'detached', timeout: 15000 }); } catch { /* none */ }
await settleFonts(p);
await p.waitForTimeout(1500);
await scrollThrough(p, { dwell: +a.dwell });
await settleFonts(p);
await p.waitForTimeout(800);

const out = { route: a.route, width: +a.width, signed, url: p.url() };

// ── the runs: every visible text node of main, in document order ──
const runs = await p.evaluate(() => {
  const main = document.querySelector('main#main-content');
  const vis = (e) => { if (e.checkVisibility && !e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false; return true; };
  const where = (el) => {
    const sec = el.closest('section, [id]'); const parts = [];
    for (let x = el, i = 0; x && x !== main && i < 4; x = x.parentElement, i++) {
      const c = typeof x.className === 'string' && x.className.trim() ? '.' + x.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
      const d = [...x.attributes].filter((at) => at.name.startsWith('data-') || at.name === 'aria-label').map((at) => `[${at.name}${at.value && at.value.length < 30 ? '=' + at.value : ''}]`).join('');
      parts.push(x.tagName.toLowerCase() + (x.id ? '#' + x.id : '') + c + d);
    }
    return { section: sec ? (sec.id ? '#' + sec.id : sec.tagName.toLowerCase() + (sec.getAttribute('aria-labelledby') ? '[' + sec.getAttribute('aria-labelledby') + ']' : '')) : null, path: parts.join(' < ') };
  };
  const list = []; window.__runs = [];
  const tw = document.createTreeWalker(main, NodeFilter.SHOW_TEXT); let n;
  while ((n = tw.nextNode())) {
    const t = n.nodeValue.replace(/\s+/g, ' ').trim(); if (!t || !n.parentElement || !vis(n.parentElement)) continue;
    const rg = document.createRange(); rg.selectNodeContents(n); const rects = [...rg.getClientRects()].filter((q) => q.width > 0 && q.height > 0); if (!rects.length) continue;
    const el = n.parentElement; const cs = getComputedStyle(el);
    const pos = cs.position === 'absolute' || cs.position === 'fixed'; const br = el.getBoundingClientRect();
    if (pos && br.width <= 1.5 && br.height <= 1.5) continue; // visually hidden (sr-only)
    const fill = cs.webkitTextFillColor || cs.color;
    window.__runs.push(n);
    list.push({ i: window.__runs.length - 1, text: t, size: parseFloat(cs.fontSize), weight: cs.fontWeight, family: cs.fontFamily.split(',')[0].replace(/["']/g, ''), tag: el.tagName.toLowerCase(), color: cs.color, fill, bgClip: cs.backgroundClip || cs.webkitBackgroundClip, hero: !!el.closest('.sf-landing-hero'), closer: !!el.closest('#closer'), docTop: Math.round(rects[0].top + scrollY), ...where(el) });
  }
  return list;
});
out.runs = runs.length;
if (a.text) writeFileSync(String(a.text), runs.map((r) => `${r.size}\t${r.tag}\t${r.text}`).join('\n') + '\n');

// ── type ──
const sizes = {}; for (const r of runs) sizes[r.size] = (sizes[r.size] || 0) + 1;
const floor = +a.width < 600 ? 12 : 14;
out.type = { sizes: Object.keys(sizes).map(Number).sort((x, y) => x - y).map((s) => ({ size: s, runs: sizes[s] })), smallest: Math.min(...runs.map((r) => r.size)), under: runs.filter((r) => r.size < floor).map((r) => ({ size: r.size, tag: r.tag, weight: r.weight, text: r.text.slice(0, 60), section: r.section, path: r.path })), floor };
// the shell's text under the floor, apart (the header's Sign In at 390 is the shell's)
out.type.shellUnder = await p.evaluate((floor) => { const main = document.querySelector('main#main-content'); const o = []; const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) { const t = n.nodeValue.trim(); if (!t || !n.parentElement || main.contains(n)) continue; const e = n.parentElement; if (e.checkVisibility && !e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue; const rg = document.createRange(); rg.selectNodeContents(n); if (![...rg.getClientRects()].some((q) => q.width > 1 && q.height > 1)) continue; const s = parseFloat(getComputedStyle(e).fontSize); if (s < floor) o.push({ size: s, tag: e.tagName.toLowerCase(), text: t.slice(0, 40), in: e.closest('header') ? 'header' : e.closest('footer') ? 'footer' : e.closest('nav') ? 'nav' : 'other' }); } return o; }, floor);

// ── gold and launch ──
const vh = await p.evaluate(() => innerHeight);
out.gold = await p.evaluate((vh) => {
  const main = document.querySelector('main#main-content'); const o = { main: [], shell: [], launch: [] };
  const near = (c) => { const m = c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/); return m && (m[4] === undefined || +m[4] > 0.9) && Math.abs(m[1] - 201) <= 8 && Math.abs(m[2] - 162) <= 8 && Math.abs(m[3] - 76) <= 8; };
  for (const e of document.body.querySelectorAll('*')) {
    if (e.checkVisibility && !e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
    const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    const top = Math.round(r.top + scrollY); const cs = getComputedStyle(e);
    const fixed = (() => { for (let x = e; x; x = x.parentElement) { const p = getComputedStyle(x).position; if (p === 'fixed' || p === 'sticky') return p; } return null; })();
    const txt = (e.innerText || '').trim(); const ctl = e.matches('button, a, [role=button], .sf-btn');
    const row = { kind: ctl ? 'action' : (txt ? 'drawn as an action, not a control' : 'decoration (no text)'), text: (e.innerText || e.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 50), tag: e.tagName.toLowerCase(), top, screen: fixed ? 'every (' + fixed + ')' : Math.floor(top / vh) + 1, w: Math.round(r.width), h: Math.round(r.height), section: (e.closest('section[id], [id]') || {}).id || null };
    if (e.getAttribute('data-skin') === 'launch') { o.launch.push(row); continue; }
    if (near(cs.backgroundColor)) (main.contains(e) ? o.main : o.shell).push(row);
  }
  return o;
}, vh);

// ── length and words ──
out.length = await p.evaluate(() => ({ scrollHeight: document.documentElement.scrollHeight, innerHeight, screens: +(document.documentElement.scrollHeight / innerHeight).toFixed(2) }));
const printed = await p.evaluate(readPrintedText);
out.words = { proofCounter: countWords(printed.page), whitespace: (printed.page.match(/\S+/g) || []).length, shellProofCounter: countWords(printed.shell) };
out.printedPage = printed.page;

// ── anatomy ──
out.anatomy = await p.evaluate(() => {
  const main = document.querySelector('main#main-content');
  const vis = (e) => !(e.checkVisibility && !e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) && e.getClientRects().length > 0;
  const headings = [...main.querySelectorAll('h1,h2,h3')].filter(vis).map((h) => `${h.tagName.toLowerCase()}: ${h.innerText.replace(/\s+/g, ' ').trim()}`);
  const paras = [];
  for (const pe of main.querySelectorAll('p')) {
    if (!vis(pe)) continue;
    let lines = 0, lastMid = -1e9, chars = 0;
    const tw = document.createTreeWalker(pe, NodeFilter.SHOW_TEXT); let n;
    while ((n = tw.nextNode())) {
      const s = n.nodeValue;
      for (let k = 0; k < s.length; k++) {
        if (/\s/.test(s[k]) && (k === 0 || /\s/.test(s[k - 1]))) continue;
        const rg = document.createRange(); rg.setStart(n, k); rg.setEnd(n, k + 1); const q = rg.getClientRects()[0];
        if (!q || !q.height) continue; chars++;
        if (q.top > lastMid) { lines++; lastMid = q.top + q.height / 2; }
      }
    }
    if (lines >= 3) paras.push({ lines, chars, perLine: +(chars / lines).toFixed(1), text: pe.innerText.replace(/\s+/g, ' ').trim().slice(0, 50) });
  }
  const per = paras.map((x) => x.perLine).sort((x, y) => x - y);
  const holdsText = (e) => { const tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) if (n.nodeValue.trim()) return true; return false; };
  const isControl = (e) => e.matches('button, [role=button], .sf-btn, input, select, textarea, summary') || !!e.closest('button');
  const alpha = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return 0; const v = m[1].split(',').map((x) => parseFloat(x)); return v.length === 4 ? v[3] : 1; };
  const isPaper = (c) => { const m = c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)/); return m && Math.abs(m[1] - 251) <= 2 && Math.abs(m[2] - 245) <= 2 && Math.abs(m[3] - 230) <= 2; };
  const desc = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/)[0] : '') + ' "' + (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 30) + '"';
  const c = { leftStripes: [], leftStripesOnly: [], gradients: [], rounded: [], roundedControls: [], shadows: [], tinted: [], tintedControls: [] };
  for (const e of main.querySelectorAll('*')) {
    if (!vis(e)) continue; const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    const cs = getComputedStyle(e); const text = holdsText(e); const ctl = isControl(e);
    const bl = parseFloat(cs.borderLeftWidth);
    if (bl > 1 && cs.borderLeftStyle !== 'none' && alpha(cs.borderLeftColor) > 0 && text) { c.leftStripes.push(desc(e) + ` ${bl}px ${cs.borderLeftColor}`); if (parseFloat(cs.borderRightWidth) < bl) c.leftStripesOnly.push(desc(e)); }
    if (/gradient/.test(cs.backgroundImage)) c.gradients.push(desc(e) + ' ' + cs.backgroundImage.slice(0, 60));
    const rad = ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomLeftRadius', 'borderBottomRightRadius'].some((k) => parseFloat(cs[k]) > 0);
    if (rad) (ctl ? c.roundedControls : c.rounded).push(desc(e) + ' ' + cs.borderRadius);
    if (cs.boxShadow && cs.boxShadow !== 'none') c.shadows.push(desc(e) + ' ' + cs.boxShadow.slice(0, 50));
    if (alpha(cs.backgroundColor) > 0.05 && !isPaper(cs.backgroundColor) && text) (ctl ? c.tintedControls : c.tinted).push(desc(e) + ' ' + cs.backgroundColor);
  }
  return { headings, paragraphs3: { count: paras.length, median: per.length ? per[Math.floor((per.length - 1) / 2)] : null, largest: paras.slice().sort((x, y) => y.perLine - x.perLine)[0] || null, all: paras }, counts: Object.fromEntries(Object.entries(c).map(([k, v]) => [k, v.length])), lists: c };
});

// ── contrast, screen by screen ──
const lum = (r, g, b) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const ratio = (x, y) => { const L1 = lum(...x), L2 = lum(...y); return (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05); };
const parse = (c) => { const m = String(c).match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(',').map((x) => parseFloat(x)); return [v[0], v[1], v[2], v.length === 4 ? v[3] : 1]; };
const samples = new Map(); // run index -> { ratios: [], ground: [] }
const doneLines = new Set();
const HIDE = 'main#main-content, main#main-content * { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; text-decoration-color: transparent !important; caret-color: transparent !important; }';
const maxY = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
for (let y = 0, k = 0; k < 80; k++) {
  await p.evaluate((y) => window.scrollTo(0, y), y); await p.waitForTimeout(+a.dwell);
  const boxes = await p.evaluate(() => {
    const main = document.querySelector('main#main-content');
    const chrome = [...document.body.querySelectorAll('*')].filter((e) => !main.contains(e) && ['fixed', 'sticky'].includes(getComputedStyle(e).position)).map((e) => e.getBoundingClientRect()).filter((q) => q.width > 0 && q.height > 0 && q.bottom > 0 && q.top < innerHeight);
    const clear = (q) => !chrome.some((c) => q.left < c.right + 4 && q.right > c.left - 4 && q.top < c.bottom + 4 && q.bottom > c.top - 4);
    const o = [];
    window.__runs.forEach((n, i) => { const rg = document.createRange(); rg.selectNodeContents(n); [...rg.getClientRects()].forEach((q, j) => { if (q.width < 1 || q.height < 1) return; if (q.top >= 0 && q.bottom <= innerHeight && q.left >= 0 && q.right <= innerWidth && clear(q)) o.push([i, j, Math.round(q.top + scrollY), q.left, q.top, q.right, q.bottom]); }); });
    return o;
  });
  const todo = boxes.filter((b) => !doneLines.has(`${b[0]}:${b[2]}:${Math.round(b[3])}`));
  if (todo.length) {
    const st = await p.addStyleTag({ content: HIDE }); await p.waitForTimeout(120);
    const img = decodePng(await p.screenshot());
    await st.evaluate((e) => e.remove());
    for (const [i, , dt, l, t, r, b] of todo) {
      doneLines.add(`${i}:${dt}:${Math.round(l)}`);
      const run = runs[i]; const col = parse(run.fill) || parse(run.color);
      const s = samples.get(i) || { ratios: [], ground: [] }; samples.set(i, s);
      for (let yy = Math.ceil(t) + 1; yy < Math.floor(b) - 1; yy += 2) for (let xx = Math.ceil(l) + 1; xx < Math.floor(r) - 1; xx += 2) {
        if (xx < 0 || yy < 0 || xx >= img.width || yy >= img.height) continue;
        const o = (yy * img.width + xx) * 4; const g = [img.px[o], img.px[o + 1], img.px[o + 2]];
        s.ground.push(g);
        if (col && col[3] > 0) { const al = col[3]; const fg = [col[0] * al + g[0] * (1 - al), col[1] * al + g[1] * (1 - al), col[2] * al + g[2] * (1 - al)]; s.ratios.push(ratio(fg, g)); }
      }
    }
  }
  if (y >= maxY) break;
  y = Math.min(y + Math.round(vh * 0.6), maxY);
}
await p.evaluate(() => window.scrollTo(0, 0));
const med = (v) => { const s = v.slice().sort((x, y) => x - y); return s[Math.floor((s.length - 1) / 2)]; };
const pct = (v, q) => { const s = v.slice().sort((x, y) => x - y); return s[Math.floor((s.length - 1) * q)]; };
const PAPER = [251, 245, 230];
const meas = [];
for (const [i, s] of samples) {
  const run = runs[i]; if (!s.ground.length) continue;
  const g = [0, 1, 2].map((c) => med(s.ground.map((x) => x[c])));
  const col = parse(run.fill) || parse(run.color);
  const unreadable = !col || col[3] === 0;
  const ground = run.hero || run.closer ? 'painting' : (g.every((v, c) => Math.abs(v - PAPER[c]) <= 3) ? 'paper' : (g.every((v) => v >= 236) ? 'cream' : 'other'));
  meas.push({ text: run.text.slice(0, 40), size: run.size, weight: run.weight, tag: run.tag, colour: run.fill === run.color ? run.color : `${run.color} (fill ${run.fill})`, ground, groundRgb: `rgb(${g.join(',')})`, ratio: unreadable ? null : +med(s.ratios).toFixed(2), worst: unreadable ? null : +pct(s.ratios, 0.05).toFixed(2), unreadable, section: run.section, path: run.path });
}
out.contrast = {
  measured: meas.length, ofRuns: runs.length,
  under45: { paper: meas.filter((m) => m.ground === 'paper' && m.ratio != null && m.ratio < 4.5), cream: meas.filter((m) => m.ground === 'cream' && m.ratio != null && m.ratio < 4.5), other: meas.filter((m) => m.ground === 'other' && m.ratio != null && m.ratio < 4.5), painting: meas.filter((m) => m.ground === 'painting' && m.ratio != null && m.ratio < 4.5) },
  unreadable: meas.filter((m) => m.unreadable),
  worst: meas.filter((m) => m.ratio != null).sort((x, y) => x.ratio - y.ratio).slice(0, 5),
};
out.outside = outside.length;
if (a.json) writeFileSync(String(a.json), JSON.stringify({ ...out, runsList: runs, contrastAll: meas }, null, 2));

// ── report ──
const L = console.log;
L(`# ${a.route} at ${a.width} ${signed ? 'SIGNED IN' : 'signed out'} -> ${out.url}; runs ${runs.length}; outside requests ${out.outside}`);
L(`TYPE sizes: ${out.type.sizes.map((s) => `${s.size}(${s.runs})`).join(', ')} | ${out.type.sizes.length} sizes | smallest ${out.type.smallest}`);
for (const u of out.type.under) L(`   under ${floor}: ${u.size}px ${u.tag} w${u.weight} "${u.text}" ${u.section || ''} :: ${u.path}`);
for (const u of out.type.shellUnder) L(`   shell under ${floor}: ${u.size}px ${u.tag} "${u.text}" (${u.in})`);
L(`GOLD in main: ${out.gold.main.length} (actions ${out.gold.main.filter((g) => g.kind === 'action').length}); shell: ${out.gold.shell.length}; launch skin: ${out.gold.launch.length}`);
for (const g of out.gold.main) L(`   main  screen ${g.screen} y${g.top} [${g.kind}] ${g.tag} "${g.text}" ${g.w}x${g.h} ${g.section || ''}`);
for (const g of out.gold.shell) L(`   shell screen ${g.screen} y${g.top} ${g.tag} "${g.text}" ${g.w}x${g.h}`);
for (const g of out.gold.launch) L(`   LAUNCH screen ${g.screen} y${g.top} ${g.tag} "${g.text}" ${g.w}x${g.h} ${g.section || ''}`);
L(`LENGTH ${out.length.scrollHeight}/${out.length.innerHeight} = ${out.length.screens} screens; WORDS proof counter ${out.words.proofCounter}, whitespace ${out.words.whitespace} (shell ${out.words.shellProofCounter})`);
L(`CONTRAST measured ${meas.length} of ${runs.length} runs; under 4.5: paper ${out.contrast.under45.paper.length}, cream ${out.contrast.under45.cream.length}, other ground ${out.contrast.under45.other.length}, painting ${out.contrast.under45.painting.length}; unreadable ${out.contrast.unreadable.length}`);
for (const k of ['paper', 'cream', 'other', 'painting']) for (const m of out.contrast.under45[k]) L(`   ${k.padEnd(8)} ${String(m.ratio).padEnd(5)} (worst ${m.worst}) ${m.size}px w${m.weight} ${m.colour} on ${m.groundRgb} "${m.text}" ${m.section || ''} :: ${m.path}`);
for (const m of out.contrast.unreadable) L(`   unreadable "${m.text}" ${m.colour} :: ${m.path}`);
L('HEADINGS:'); for (const h of out.anatomy.headings) L('   ' + h);
L(`PARAGRAPHS of 3+ lines: ${out.anatomy.paragraphs3.count}; chars/line median ${out.anatomy.paragraphs3.median}; largest ${JSON.stringify(out.anatomy.paragraphs3.largest)}`);
L(`COUNTS ${JSON.stringify(out.anatomy.counts)}`);
await browser.close();
