// SHARED CONTROLS, part 2 (b): every gold token, its value, its uses in src/ by name, and its contrast as ink on the
// paper (the wash's paper, semantic.pageBg) and on the header's dark ground (the median pixel of the painted header,
// sampled from a production build: `npx vite preview --port 4181 --strictPort` running; without it the column says "-").
//   node docs/chair/2026-12-08/seventeenth/shared-controls/tools/goldTokens.mjs
import fs from 'node:fs';
import path from 'node:path';
import * as theme from '../../../../../../src/components/theme.js';
import * as tokens from '../../../../../../src/design/tokens.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../../../../..');
const files = [];
const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(jsx?|mjs|css)$/.test(e.name)) files.push(p); } };
walk(path.join(ROOT, 'src'));
const text = files.map((f) => [f, fs.readFileSync(f, 'utf8')]);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const uses = (re) => { let n = 0, f = 0; for (const [, t] of text) { const m = t.match(re); if (m) { n += m.length; f += 1; } } return `${n} in ${f} files`; };

const rows = [];
const add = (name, value, re) => rows.push({ name, value: String(value).toUpperCase(), uses: uses(re) });
for (const [k, v] of Object.entries(theme)) if (/GOLD/.test(k) && typeof v === 'string') add(`theme.${k}`, v, new RegExp(`\\b${k}\\b`, 'g'));
for (const [k, v] of Object.entries(tokens.color)) if (/gold/.test(k)) add(`color['${k}'] / --color-${k}`, v, new RegExp(`${esc(k)}\\b`, 'g'));
for (const [k, v] of Object.entries(tokens)) if (/GOLD/.test(k) && typeof v === 'string' && !theme[k]) add(`tokens.${k}`, v, new RegExp(`\\b${k}\\b`, 'g'));
for (const [k, v] of Object.entries(tokens.launchSkin || {})) if (typeof v === 'string' && /^#/.test(v) && Object.entries(tokens.color).some(([ck, cv]) => /gold/.test(ck) && cv === v)) add(`launchSkin.${k}`, v, new RegExp(`launchSkin\\.${k}\\b`, 'g'));
const css = fs.readFileSync(path.join(ROOT, 'src/styles/organicVars.css'), 'utf8');
for (const m of css.matchAll(/(--oc-btn-[a-z]+)\s*:\s*(#[0-9A-Fa-f]{6})/g)) if (/primary$|border$/.test(m[1])) add(m[1], m[2], new RegExp(`${esc(m[1])}\\b`, 'g'));

const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
// a translucent token is laid over the ground it is read on, then read as the colour that results
const over = (v, g) => { const m = /RGBA\((\d+),(\d+),(\d+),([\d.]+)\)/.exec(v.replace(/\s/g, '')); return m ? [1, 2, 3].map((i) => Math.round(+m[i] * +m[4] + g[i - 1] * (1 - +m[4]))) : rgb(v); };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return ((x + 0.05) / (y + 0.05)).toFixed(2); };
const PAPER = tokens.semantic.pageBg;

let header = null;
try {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium' });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:4181/about/guide', { waitUntil: 'networkidle' }); await page.waitForTimeout(1000);
  const hb = await page.evaluate(() => { const h = document.querySelector('header'); const r = h.getBoundingClientRect(); return { x: 0, y: r.top, width: innerWidth, height: Math.min(r.height, 120) }; });
  const png = (await page.screenshot({ clip: hb })).toString('base64');
  header = await page.evaluate(async (b64) => {
    const img = new Image(); img.src = `data:image/png;base64,${b64}`; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data; const px = [];
    for (let i = 0; i < d.length; i += 4 * 7) px.push([d[i], d[i + 1], d[i + 2]]);
    px.sort((p, q) => (p[0] + p[1] + p[2]) - (q[0] + q[1] + q[2]));
    return px[Math.floor(px.length / 2)];
  }, png);
  await browser.close();
} catch { header = null; }
const hx = header ? '#' + header.map((c) => c.toString(16).padStart(2, '0')).join('').toUpperCase() : '-';
console.log(`paper (semantic.pageBg) ${PAPER}; header dark ground (median pixel of the painted header at 1440) ${hx}\n`);
console.log('| token | value | uses in src/ (by name) | as ink on paper | as ink on the header |\n|---|---|---|---|---|');
for (const r of rows) console.log(`| ${r.name} | ${r.value} | ${r.uses} | ${ratio(over(r.value, rgb(PAPER)), rgb(PAPER))} | ${header ? ratio(over(r.value, header), header) : '-'} |`);
