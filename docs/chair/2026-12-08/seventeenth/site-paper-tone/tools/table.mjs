#!/usr/bin/env node
// table.mjs (PAPER BOARD 1, 2026-12-09): THE TABLE, every number from the rendered pages.
//   node <this> [--pages terms,signin,create] [--widths 1440,390] [--out <dir>]   (default out: tools/out/)
// For each page and width, in each pane (Today; his colour with the inks re-set; one step lighter with the inks
// re-set; his colour with the inks untouched): every ink, border, rule and fill that stands on the paper (tools/lib.mjs
// scanInPage), paired element by element with Today, and its contrast on its pane's paper. Then the proposal the
// re-set follows (the chair's four rules, applied to what Today shows), and THE VEIL: the painting under the veil read
// with the page's content and the paper taken away, equal in every pane, and the step from the paper to its lighter
// and darker side. Writes <out>/table.json and <out>/table.md; prints the markdown.
import { writeFileSync } from 'node:fs';
import { chromium, args, PAGES, PANES, PAPER, open, applyPane, scanInPage, ratio, hex, toHex, over, rgba, dE, hue, lum, houseTokens, inkNames } from './lib.mjs';

const a = args(process.argv.slice(2), { pages: 'terms,signin,create', widths: '1440,390', out: 'docs/chair/2026-12-08/seventeenth/paper-board/tools/out' });
const TOK = houseTokens(); const NAMES = inkNames();
const nm = (h) => (NAMES.get(h) || ['(no token)']).join(' = ');
const f2 = (x) => x.toFixed(2);

// THE FOUR RULES OF THE RE-SET (the chair's), applied to one ink Today shows on the paper, for the paper `to`.
function propose(kind, h, to, ownFill) {
  const c = hex(h), P = hex(PAPER.today), N = hex(to);
  const { h: hh, C } = hue(c);
  const pick = (ok) => TOK.filter((t) => t.hex !== h && ok(hex(t.hex))).sort((u, v) => dE(hex(u.hex), c) - dE(hex(v.hex), c))[0];
  if (/text/.test(kind) && C > 20 && hh > 280 && hh < 330) return { rule: 'purple text: the darker purple', to: TOK.find((t) => t.name === '--color-launch-700') };
  if (kind === 'control border') {
    if (ownFill === h) return { rule: "the control's own edge, its fill's colour: reported with the fill", to: null };
    if (ratio(c, N) >= 3) return { rule: 'border: 3 or more already', to: null };
    return { rule: 'field and button border: one step darker', to: TOK.find((t) => t.name === '--color-gold-700') };
  }
  if (kind === 'rule or edge') {
    const need = ratio(c, P); if (ratio(c, N) >= need) return { rule: 'rule: reads as well already', to: null };
    return { rule: `rule: nearest token reading at least ${f2(need)} on the new paper`, to: pick((t) => ratio(t, N) >= need) };
  }
  if (/text/.test(kind)) {
    if (ratio(c, N) >= 4.5) return { rule: 'text: 4.5 or more already', to: null };
    const fam = (t) => { const d = Math.abs(((hue(t).h - hh + 540) % 360) - 180); return C < 8 ? hue(t).C < 12 : d <= 30; };
    return { rule: 'text under 4.5: nearest darker token of its family', to: pick((t) => fam(t) && lum(t) < lum(c) && ratio(t, N) >= 4.5) };
  }
  return { rule: 'fill: reported, not re-set', to: null };
}

// THE VEIL: the page's content and the paper taken away, the painting under the veil alone; then with the paper.
async function veil(p) {
  const hide = await p.addStyleTag({ content: 'main#main-content > * { visibility: hidden !important; } [data-board-shell] { visibility: hidden !important; }' });
  // the shell (the header, the footer, the phone's bar, anything fixed or sticky outside <main>) is hidden too, so
  // the strips it covers are read as what lies under them, never counted as painting
  await p.evaluate(() => { const main = document.querySelector('main#main-content'); for (const e of document.querySelectorAll('body *')) { if (e.contains(main) || main.contains(e)) continue; const s = getComputedStyle(e); if (s.position === 'fixed' || s.position === 'sticky' || /^(HEADER|FOOTER|NAV)$/.test(e.tagName)) e.setAttribute('data-board-shell', ''); } });
  await p.waitForTimeout(250);
  const withPaper = await p.screenshot();
  const noPaper = await p.addStyleTag({ content: 'html body .page-wash main#main-content::before { display: none !important; }' });
  await p.waitForTimeout(250);
  const veilOnly = await p.screenshot();
  await noPaper.evaluate((e) => e.remove()); await hide.evaluate((e) => e.remove()); await p.evaluate(() => document.querySelectorAll('[data-board-shell]').forEach((e) => e.removeAttribute('data-board-shell'))); await p.waitForTimeout(200);
  return { withPaper, veilOnly };
}
// Decoded and read in a blank page (the screens are large): returns, for the veil, the pixels of the veil-alone screen
// that differ from Today's in any pane; the painting's own pixels (where, in every pane, the screen with the paper
// equals the screen without it), sorted by luminance, at the 5th, 50th and 95th percentile; and the paper as painted.
async function readVeil(blank, pngs, header) {
  return blank.evaluate(async ({ list, header }) => {
    const im = await Promise.all(list.map(async (b64) => {
      const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      return g.getImageData(0, 0, c.width, c.height).data;
    }));
    const W = (await (async () => { const i = new Image(); i.src = 'data:image/png;base64,' + list[0]; await i.decode(); return [i.width, i.height]; })());
    const [w, h] = W; const n = im.length / 2; const vt = im[1];
    let veilDiff = 0; for (let k = 0; k < n; k++) { const v = im[2 * k + 1]; for (let i = 0; i < v.length; i++) if (v[i] !== vt[i]) veilDiff++; }
    const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
    const bare = [];
    for (let y = header; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; let ok = true;
      for (let k = 0; k < n && ok; k++) { const a = im[2 * k], v = im[2 * k + 1]; if (a[i] !== v[i] || a[i + 1] !== v[i + 1] || a[i + 2] !== v[i + 2]) ok = false; }
      if (ok) bare.push([0.2126 * lin(vt[i]) + 0.7152 * lin(vt[i + 1]) + 0.0722 * lin(vt[i + 2]), vt[i], vt[i + 1], vt[i + 2]]); }
    bare.sort((u, v) => u[0] - v[0]);
    const pct = (q) => bare.length ? bare[Math.min(bare.length - 1, Math.floor(q * bare.length))].slice(1) : null;
    const paperAt = []; for (let k = 0; k < n; k++) { const d = im[2 * k]; const i = (Math.floor(h * 0.6) * w + Math.floor(w / 2)) * 4; paperAt.push([d[i], d[i + 1], d[i + 2]]); }
    return { w, h, veilDiff, bare: bare.length, dark: pct(0.05), mid: pct(0.5), light: pct(0.95), paperAt };
  }, { list: pngs.map((b) => b.toString('base64')), header });
}

const browser = await chromium.launch();
const blank = await (await browser.newContext()).newPage();
const R = { made: new Date().toISOString(), papers: PAPER, pages: {} };
for (const page of String(a.pages).split(',')) for (const width of String(a.widths).split(',').map(Number)) {
  const key = `${page}-${width}`; const scans = {}, shots = {}, preps = {};
  for (const pane of Object.keys(PANES)) {
    const { ctx, p, prep } = await open(browser, page, width); preps[pane] = prep;
    await applyPane(p, pane);
    scans[pane] = await p.evaluate(scanInPage);
    shots[pane] = await veil(p);
    await ctx.close();
  }
  // THE INKS: Today's items on the paper, each paired with the same element in every pane.
  const by = Object.fromEntries(Object.entries(scans).map(([k, v]) => [k, new Map(v.map((x) => [x.id, x]))]));
  const groups = new Map();
  for (const x of scans.today) {
    if (x.kind === 'text' && x.on) continue; // text on a field or a button: its ground is not the paper
    if (/fill|border|icon|checkbox/.test(x.kind) && x.on) continue; // stands on something other than the paper
    const col = rgba(x.colour); if (!col) continue;
    const after = Object.fromEntries(Object.keys(PANES).map((k) => { const y = by[k].get(x.id); return [k, y ? toHex(over(rgba(y.colour) || col, hex(PAPER[k]))) + (rgba(y.colour) && rgba(y.colour)[3] < 1 ? ` (a ${rgba(y.colour)[3]})` : '') : 'absent']; }));
    const g = `${x.kind}|${after.today}|${after.his}|${after.lighter}|${after.hisBare}`;
    if (!groups.has(g)) groups.set(g, { kind: x.kind, alpha: col[3], raw: x.colour, ownFill: x.ownFill && rgba(x.ownFill) && rgba(x.ownFill)[3] > 0 ? toHex(rgba(x.ownFill)) : null, after, n: 0, first: 0, eg: [] });
    const G = groups.get(g); G.n++; if (x.first) G.first++; if (G.eg.length < 3) G.eg.push(`${x.el}${x.text ? ' "' + x.text.slice(0, 24) + '"' : ''}`);
  }
  const rows = [...groups.values()].map((G) => {
    const c = (k) => hex(G.after[k].slice(0, 7));
    const r = Object.fromEntries(Object.keys(PANES).map((k) => [k, ratio(c(k), hex(PAPER[k]))]));
    const today = hex(G.after.today.slice(0, 7));
    const onNew = { his: ratio(today, hex(PAPER.his)), lighter: ratio(today, hex(PAPER.lighter)) };
    const prop = propose(G.kind, G.after.today.slice(0, 7), PAPER.his, G.ownFill);
    return { ...G, names: nm(G.after.today.slice(0, 7)), afterNames: { his: nm(G.after.his.slice(0, 7)), lighter: nm(G.after.lighter.slice(0, 7)) }, ratio: r, todayInkOn: onNew,
      proposal: { rule: prop.rule, token: prop.to ? prop.to.name : null, hex: prop.to ? prop.to.hex : null, onHis: prop.to ? ratio(hex(prop.to.hex), hex(PAPER.his)) : null, onLighter: prop.to ? ratio(hex(prop.to.hex), hex(PAPER.lighter)) : null } };
  }).sort((u, v) => u.kind.localeCompare(v.kind) || v.n - u.n);
  // THE VEIL, read from the pixels.
  const panes = Object.keys(PANES);
  const V = await readVeil(blank, panes.flatMap((k) => [shots[k].withPaper, shots[k].veilOnly]), 0);
  const { dark, mid, light } = V;
  const paperRead = Object.fromEntries(panes.map((k, j) => [k, toHex(V.paperAt[j])]));
  const step = Object.fromEntries(panes.map((k) => [k, dark ? { toDarkSide: ratio(hex(PAPER[k]), dark), toLightSide: ratio(hex(PAPER[k]), light), dEdark: dE(hex(PAPER[k]), dark), dElight: dE(hex(PAPER[k]), light) } : null]));
  const veilDiff = V.veilDiff, W = V.w, H = V.h, bare = { length: V.bare };
  R.pages[key] = { prep: preps.today, rows, veil: { screen: [W, H], veilPixelsDifferingFromToday: veilDiff, paintingPixels: bare.length, darkSide: dark && toHex(dark), middle: mid && toHex(mid), lightSide: light && toHex(light), paperRead, step } };
  console.error(key, 'rows', rows.length, 'veil differs', veilDiff, 'painting px', bare.length);
}
await browser.close();
writeFileSync(`${a.out}/table.json`, JSON.stringify(R, null, 1));

// THE MARKDOWN
const L = [];
L.push(`# THE TABLE (written by tools/table.mjs, ${R.made}; every number read from the rendered pages)`, '');
L.push(`Papers: today ${PAPER.today}; his ${PAPER.his}; one step lighter ${PAPER.lighter}. A ratio is WCAG 2 contrast against the pane's own paper; an ink with alpha is composited on that paper first. "n" counts elements (first screen in brackets). "Re-set" is what the pane's stylesheet (tools/panes/inks-reset.css) made of it, read back from the page.`, '');
for (const [key, P] of Object.entries(R.pages)) {
  L.push(`## ${key}${P.prep ? ` (Basic pressed: ${P.prep})` : ''}`, '');
  L.push('| kind | today (token) | n | on today | his: ink untouched | his: re-set to | his after | lighter: untouched | lighter after | proposal (rule; token; on his) | e.g. |', '|---|---|---|---|---|---|---|---|---|---|---|');
  for (const r of P.rows) L.push(`| ${r.kind} | ${r.after.today} ${r.names} | ${r.n} (${r.first}) | ${f2(r.ratio.today)} | ${f2(r.ratio.hisBare)} | ${r.after.his === r.after.today ? 'unchanged' : r.after.his + ' ' + r.afterNames.his} | ${f2(r.ratio.his)} | ${f2(r.todayInkOn.lighter)} | ${f2(r.ratio.lighter)} | ${r.proposal.rule}${r.proposal.token ? `; ${r.proposal.token} ${r.proposal.hex}; ${f2(r.proposal.onHis)}` : ''} | ${r.eg.join('; ').replace(/\|/g, '/')} |`);
  const v = P.veil;
  L.push('', `THE VEIL (content and paper taken away; ${v.screen.join(' x ')}): pixels of the veiled painting differing from Today's in any pane: **${v.veilPixelsDifferingFromToday}**. The painting's own pixels on the first screen (no pane's paper reaches them): ${v.paintingPixels}; darker side (5th percentile) ${v.darkSide}, middle ${v.middle}, lighter side (95th) ${v.lightSide}. The paper as painted, read mid-column: ${Object.entries(v.paperRead).map(([k, x]) => `${k} ${x}`).join(', ')}.`, '');
  L.push('| pane | paper | contrast to the painting\'s darker side | to its lighter side | colour distance (dE) darker / lighter |', '|---|---|---|---|---|');
  for (const [k, s] of Object.entries(v.step)) if (s) L.push(`| ${PANES[k].label} | ${PAPER[k]} | ${f2(s.toDarkSide)} | ${f2(s.toLightSide)} | ${s.dEdark.toFixed(1)} / ${s.dElight.toFixed(1)} |`);
  L.push('');
}
writeFileSync(`${a.out}/table.md`, L.join('\n') + '\n');
console.log(L.join('\n'));
