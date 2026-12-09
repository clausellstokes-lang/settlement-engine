#!/usr/bin/env node
// pictures.mjs (PAPER BOARD 1, 2026-12-09): THE BOARD'S SEVEN PICTURES, first screen of each page, panes side by side
// with a label above each in plain words. Run from the repository root with the three builds served (tools/lib.mjs
// PAGES): node <this> [--out <dir>]
// Each pane is the page as built with the pane's stylesheets (tools/panes/) injected after it has loaded; nothing under
// src/ is touched. For every pane it prints the veiled painting's pixel at a point beside the paper (the same point in
// every pane), and, the stronger proof, compares the whole screen of the veiled painting alone (content and paper taken
// away) with Today's, byte for byte; tools/table.mjs reads the same screens pixel by pixel.
import { writeFileSync } from 'node:fs';
import { chromium, args, open, applyPane, PANES } from './lib.mjs';

const a = args(process.argv.slice(2), { out: 'docs/chair/2026-12-08/seventeenth/paper-board/pictures' });
const Q = 88;
const LABEL = {
  today: 'Today',
  his: 'Paper in his colour (#E2D3B4), some inks darkened',
  lighter: 'One step lighter (#EADDBA), the same inks darkened',
  hisBare: 'His colour, inks untouched',
  hisReset: 'His colour, inks re-set',
};
// a point of veiled painting beside the paper: at a desk, left of the sheet; on a phone, the band above the paper
// (Create's working paper reaches nearly to the screen's edge at a desk: its point is at the painting's outer edge.)
const BESIDE = (w, page) => (w < 600 ? [195, 70] : page === 'create' ? [4, 600] : [60, 450]);

async function shot(b, page, width, pane) {
  const { ctx, p, prep } = await open(b, page, width);
  await applyPane(p, pane);
  const buf = await p.screenshot();
  // THE VEIL ALONE: the page's content and the paper taken away; the screen must be Today's, byte for byte
  await p.addStyleTag({ content: 'main#main-content > * { visibility: hidden !important; } html body .page-wash main#main-content::before { display: none !important; }' });
  await p.waitForTimeout(300);
  const veil = await p.screenshot();
  await ctx.close();
  return { buf, prep, veil };
}
async function pixel(b, buf, [x, y]) {
  const pg = await (await b.newContext()).newPage();
  const v = await pg.evaluate(async ({ s, x, y }) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return [...g.getImageData(x, y, 1, 1).data.slice(0, 3)]; }, { s: buf.toString('base64'), x, y });
  await pg.context().close();
  return '#' + v.map((n) => n.toString(16).padStart(2, '0')).join('').toUpperCase();
}
async function compose(b, panes, w, h, file) {
  const gap = 24, lab = w < 600 ? 52 : 44; // a phone's narrow pane: the label wraps onto two lines
  const ctx = await b.newContext({ viewport: { width: panes.length * w + (panes.length - 1) * gap, height: h + lab }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  await p.setContent(`<body style="margin:0;background:#2b2b2b;display:flex;gap:${gap}px;font:600 ${w < 600 ? 15 : 22}px system-ui,sans-serif;color:#fff">`
    + panes.map(([l, s]) => `<div><div style="height:${lab}px;box-sizing:border-box;padding:${w < 600 ? 4 : 0}px 10px 0;line-height:${w < 600 ? 22 : lab}px;overflow:hidden">${l}</div><img style="display:block" src="data:image/png;base64,${s.toString('base64')}"></div>`).join('') + '</body>');
  await p.waitForTimeout(400);
  const out = await p.screenshot({ type: 'jpeg', quality: Q });
  writeFileSync(`${a.out}/${file}`, out); console.log(file, out.length, 'bytes');
  await ctx.close();
}

const b = await chromium.launch();
for (const page of ['terms', 'signin', 'create']) for (const width of [1440, 390]) {
  const h = width < 600 ? 844 : 900; const got = {};
  for (const pane of ['today', 'his', 'lighter']) got[pane] = await shot(b, page, width, pane);
  const px = {}; for (const pane of Object.keys(got)) px[pane] = await pixel(b, got[pane].veil, BESIDE(width, page));
  console.log(`${page} ${width}${got.today.prep ? ' (' + got.today.prep + ')' : ''}: the veiled painting alone, whole screen, equal to Today's: ${['his', 'lighter'].map((k) => `${k} ${got[k].veil.equals(got.today.veil) ? 'EQUAL' : 'DIFFERS'}`).join(', ')}; its pixel at ${BESIDE(width, page).join(',')}: ${Object.entries(px).map(([k, v]) => `${k} ${v}`).join(', ')}`);
  await compose(b, ['today', 'his', 'lighter'].map((k) => [LABEL[k], got[k].buf]), width, h, `board-${page}-${width}.jpg`);
}
// THE SEVENTH: the sign-in form at 1440, his colour with the inks untouched beside his colour with them re-set
{
  const bare = await shot(b, 'signin', 1440, 'hisBare'), reset = await shot(b, 'signin', 1440, 'his');
  console.log(`signin 1440 inks: the veiled painting alone, untouched beside re-set: ${bare.veil.equals(reset.veil) ? 'EQUAL' : 'DIFFERS'}`);
  await compose(b, [[LABEL.hisBare, bare.buf], [LABEL.hisReset, reset.buf]], 1440, 900, 'board-signin-1440-inks.jpg');
}
await b.close();
void PANES;
