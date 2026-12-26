// art.mjs TREE LEAVES OUT : the draft's pictures on the leaves of leaves.py, from the site's own parts (paintings, the drawn map, the torn outline, the black of the dossier's head)
import { pathToFileURL } from 'node:url'; import { createRequire } from 'node:module'; import { mkdirSync } from 'node:fs';
// TREE: a checkout; a dev server of it answers at BASE. LEAVES: the folder with hair-1.jpg and its three fellows.
const [,, T, LEAVES, out] = process.argv; const W = await import(pathToFileURL(`${T}/scripts/generate-wash-outlines.mjs`).href);
const require = createRequire(import.meta.url); const BASE = process.env.BASE || 'http://localhost:5195'; const { chromium } = require('playwright'); mkdirSync(out, { recursive: true });
const PAPER = process.env.PAPER || '#FBF5E6';
const mask = (name, c) => { const p = W.params(name, { slope: 0.7, amp: 0.9, f: 0.0075, oct: 2, ...c }); return `url('data:image/svg+xml,${encodeURIComponent(W.svg(p)).replace(/'/g, '%27')}')`; };
import { readFileSync } from 'node:fs';
const leaf = (n) => `data:image/jpeg;base64,${readFileSync(`${LEAVES}/${n}.jpg`).toString('base64')}`;
const css = `body{margin:0;overflow:hidden;position:relative;height:100vh}.p,.b{position:absolute;background-image:var(--leaf);background-size:827px 1169px;background-repeat:no-repeat;background-color:#F5EBD3}.b{inset:0}`;
const m = (u) => `-webkit-mask:${u} 0 0/100% 100% no-repeat;mask:${u} 0 0/100% 100% no-repeat;`;
const J = {
  // the cover: the painting of the settlement's own size over the paper's torn head, A4 at 200 points an inch seen at 827 x 1169
  'cover-town': { w: 827, h: 1169, html: `<div class="b"></div><div style="position:absolute;left:0;top:0;width:827px;height:660px;background:url(/backgrounds/evolution-4-town.jpg) 74% 0/1190px auto no-repeat"></div><div class="p" style="background-position:140px -548px;left:-140px;top:548px;width:1107px;height:900px;${m(mask('pdf-cover-1', { head: [64, 76], side: [60, 70], foot: [60, 70], f: 0.0062 }))}"></div>` },
  'cover-map': { w: 827, h: 1169, html: `<div class="b"></div><div style="position:absolute;left:0;top:0;width:827px;height:600px;background:url(/backgrounds/settlements.jpg) 0 0/1075px auto no-repeat"></div><div class="p" style="background-position:140px -548px;left:-140px;top:548px;width:1107px;height:900px;${m(mask('pdf-cover-1', { head: [64, 76], side: [60, 70], foot: [60, 70], f: 0.0062 }))}"></div>` },
};
// a tab's title page: the drawn map above and below, a strip of torn paper across the middle for the words
const pieces = { summary: ['60% 22%', '8% 62%'], systems: ['22% 60%', '70% 88%'], world: ['86% 30%', '30% 92%'], notes: ['4% 84%', '90% 60%'] };
const LEAF = { summary: 'hair-1', systems: 'hair-1', world: 'hair-2', notes: 'hair-2' };
const TOP = { summary: 330, systems: 285, world: 285, notes: 360 };
for (const [k, [a, z]] of Object.entries(pieces)) { const y = TOP[k]; 
  J['title-' + k] = { w: 827, h: 1169, html: `<div class="b"></div><div style="position:absolute;left:0;right:0;top:0;height:${y + 130}px;opacity:.60;background:url(/backgrounds/settlements.jpg) ${a}/1500px auto no-repeat"></div><div style="position:absolute;left:0;right:0;bottom:0;height:${y + 130}px;opacity:.60;background:url(/backgrounds/settlements.jpg) ${z}/1500px auto no-repeat"></div><div class="p" style="background-position:140px -${y - 40}px;left:-140px;top:${y - 40}px;width:1107px;height:${1169 - 2 * (y - 40)}px;${m(mask('pdf-title-' + k, { head: [58, 70], side: [60, 70], foot: [58, 70], f: 0.0068 }))}"></div>` }; }
const b = await chromium.launch(); 
for (const [name, j] of Object.entries(J)) { if (process.env.ONLY && !name.includes(process.env.ONLY)) continue; const p = await (await b.newContext({ viewport: { width: j.w, height: j.h }, deviceScaleFactor: +(process.env.SCALE || 2) })).newPage(); await p.goto(`${BASE}/robots.txt`);
  await p.setContent(`<!doctype html><base href="${BASE}/"><style>:root{--leaf:url(${leaf(name.startsWith('cover') ? 'hair-2' : LEAF[name.slice(6)])})}${css}</style>${j.html}`); await p.waitForTimeout(900); await p.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: +(process.env.Q || 86) }); await p.close(); }
await b.close();
