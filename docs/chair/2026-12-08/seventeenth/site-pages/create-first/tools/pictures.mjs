#!/usr/bin/env node
/**
 * pictures.mjs: CREATE'S FIRST SCREEN, THREE TREES SIDE BY SIDE (SITE-PAGE CREATE FIRST 4, unit (3)).
 *
 * Takes the first screen (from the top of the page to the foot of the sample towns) on builds made by
 * rebuild-guard/tools/proofPages.mjs `build` (their e2e build), still as that tool makes a page still (the
 * clock, the seeded stream, the storage states, the fonts, every picture loaded), in four states at 1440 and
 * 390: a visitor, a member, a visitor with an interrupted save (the note), a visitor at the day's cap. Then
 * lays the three trees' pictures side by side, each under its label, into one JPEG a state and width.
 *
 *   node pictures.mjs --work <label>=<proofPages work dir> [...three] --out <dir> --chromium <path>
 *                     [--framed <label>]   # also the visitor at 1440 on that tree with each town framed
 *                     [--heights]          # print each pane's full page height and the towns' foot, no JPEG
 *                     [--contrast]         # on the first --work alone: each word's contrast against the pixels
 *                                          # behind it (every text hidden, the page taken, each text box sampled:
 *                                          # its 2nd-percentile pixel), the smallest per state and width, with its element
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, join, resolve } from 'node:path';
import {
  bringToRest, loadEverything, makeSettlement, prepare, settle,
} from '../../../../../../../e2e/support/pageProof.js';

const args = process.argv.slice(2);
const works = []; let out = null; let chromiumPath = null; let framed = null; let heightsOnly = false; let contrast = false;
for (let i = 0; i < args.length; i += 1) {
  if (args[i] === '--work') { const [label, dir] = args[++i].split('='); works.push({ label, dir: resolve(dir) }); }
  else if (args[i] === '--out') out = resolve(args[++i]);
  else if (args[i] === '--chromium') chromiumPath = args[++i];
  else if (args[i] === '--framed') framed = args[++i];
  else if (args[i] === '--heights') heightsOnly = true;
  else if (args[i] === '--contrast') contrast = true;
}
const DRAFT = JSON.stringify({ settlement: { name: 'Mossgate' }, name: 'Mossgate', tier: 'town', savedAt: Date.parse('2026-12-01T11:00:00Z') });
const STATES = [
  { id: 'visitor', p: { id: 'create', path: '/create', who: 'anon', server: 'e2e' } },
  { id: 'member', p: { id: 'create-member', path: '/create', who: 'free', server: 'e2e' } },
  { id: 'note', p: { id: 'create', path: '/create', who: 'anon', server: 'e2e' }, draft: true },
  { id: 'cap', p: { id: 'create-anon-cap', path: '/create', who: 'anon', server: 'e2e', seed: ['anonCap'] } },
];
const FRAMED_CSS = '.sg .sg-fw-col{background:var(--parchment-step-card);border:1px solid var(--oc-ink-hairline);padding:var(--space-5)}';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon' };

function serve(dist) {
  return new Promise((ok) => {
    const s = createServer((req, res) => {
      let f = join(dist, decodeURIComponent(new URL(req.url, 'http://x').pathname));
      if (!existsSync(f) || statSync(f).isDirectory()) f = existsSync(join(f, 'index.html')) ? join(f, 'index.html') : join(dist, 'index.html');
      res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' });
      createReadStream(f).pipe(res);
    }).listen(0, () => ok({ url: `http://localhost:${s.address().port}`, close: () => s.close() }));
  });
}

async function shoot(browser, url, st, state, w, css) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, deviceScaleFactor: 1, locale: 'en-GB',
    timezoneId: 'UTC', reducedMotion: 'reduce', isMobile: w < 600, hasTouch: w < 600 });
  const page = await ctx.newPage();
  await prepare(page, state.p, st, `${state.p.id}@${w}`);
  if (state.draft) await page.addInitScript((d) => { localStorage.setItem('sf_pending_save_draft', d); }, DRAFT);
  await page.goto(url + state.p.path, { waitUntil: 'load', timeout: 45000 });
  await settle(page); await loadEverything(page); await settle(page); await bringToRest(page); await settle(page);
  // THE SHELL'S "Scroll to bottom" (App.jsx): read at the top of the page after one scroll event, the moment the shell's
  // rule (more than 400 px of page below the window; never under 640 px) is read, before the footer is laid in place.
  const shell = await page.evaluate(() => new Promise((resolve) => {
    window.scrollTo(0, 0); window.dispatchEvent(new Event('scroll'));
    requestAnimationFrame(() => requestAnimationFrame(() => resolve({ scrollBottom: !!document.querySelector('button[aria-label="Scroll to bottom"]'),
      below: document.documentElement.scrollHeight - window.innerHeight })));
  }));
  // As proofPages.mjs: the footer is laid in its own place at the end of the page, so it floats over nothing.
  await page.addStyleTag({ content: 'footer{position:relative!important;bottom:auto!important}' }); await settle(page);
  await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
  if (css) { await page.addStyleTag({ content: css }); await settle(page); }
  const m = await page.evaluate(() => {
    const s = document.querySelector('section[aria-label="Founding worlds"]');
    const r = s ? s.getBoundingClientRect() : null;
    return { height: document.documentElement.scrollHeight, foot: r ? Math.ceil(r.bottom + scrollY) : null,
      note: !!document.querySelector('[role="note"]') };
  });
  const buf = heightsOnly ? null : await page.screenshot({ fullPage: true, animations: 'disabled', caret: 'hide',
    clip: { x: 0, y: 0, width: w, height: Math.min(m.height, (m.foot || m.height) + 32) }, timeout: 60000 });
  await ctx.close();
  return { ...m, ...shell, buf };
}

async function compose(browser, panes, w, file) {
  const scale = w < 600 ? 0.62 : 0.36;
  const html = `<body style="margin:0;background:#fff;font:600 15px system-ui"><div style="display:flex;gap:12px;align-items:flex-start;padding:8px">${
    panes.map((p) => `<figure style="margin:0"><figcaption style="padding:0 0 6px">${p.label}</figcaption><img style="display:block;width:${Math.round(w * scale)}px;border:1px solid #999" src="data:image/png;base64,${p.buf.toString('base64')}"></figure>`).join('')}</div></body>`;
  const ctx = await browser.newContext({ viewport: { width: 400, height: 400 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  await page.screenshot({ path: file, fullPage: true, type: 'jpeg', quality: 70 });
  await ctx.close();
}

const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
async function measureContrast(browser, url, st, state, w) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, deviceScaleFactor: 1, locale: 'en-GB',
    timezoneId: 'UTC', reducedMotion: 'reduce', isMobile: w < 600, hasTouch: w < 600 });
  const page = await ctx.newPage();
  await prepare(page, state.p, st, `${state.p.id}@${w}`);
  if (state.draft) await page.addInitScript((d) => { localStorage.setItem('sf_pending_save_draft', d); }, DRAFT);
  await page.goto(url + state.p.path, { waitUntil: 'load', timeout: 45000 });
  await settle(page); await loadEverything(page); await settle(page); await bringToRest(page); await settle(page);
  // As proofPages.mjs: the footer is laid in its own place at the end of the page, so it floats over nothing.
  await page.addStyleTag({ content: 'footer{position:relative!important;bottom:auto!important}' }); await settle(page);
  // Every text of main with its colour and its boxes (page coordinates), then every text hidden.
  const items = await page.evaluate(() => {
    const out = [];
    const main = document.querySelector('main');
    const tw = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
    while (tw.nextNode()) {
      const n = tw.currentNode; const t = n.textContent.replace(/\s+/g, ' ').trim();
      if (!t) continue;
      const el = n.parentElement; const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || el.closest('[aria-hidden="true"]') || cs.opacity === '0') continue;
      const r = document.createRange(); r.selectNodeContents(n);
      const boxes = [...r.getClientRects()].filter((b) => b.width > 1 && b.height > 1)
        .map((b) => ({ x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height }));
      if (!boxes.length) continue;
      const m = cs.color.match(/[\d.]+/g).map(Number);
      out.push({ text: t.slice(0, 48), tag: el.tagName.toLowerCase(), cls: String(el.className).slice(0, 40), color: m, boxes });
    }
    // The layers fixed to the screen (the header, the phone's bar, the two floating scroll buttons) are not behind
    // a word of the page: a full-page take sets them down over it, so they are hidden for this reading.
    for (const el of document.querySelectorAll('body *')) {
      if (main.contains(el) || el.contains(main)) continue;
      const pos = getComputedStyle(el).position;
      if (pos === 'fixed' || pos === 'sticky') el.style.setProperty('visibility', 'hidden', 'important');
    }
    const st = document.createElement('style');
    st.textContent = '*{color:transparent!important;text-shadow:none!important;-webkit-text-stroke:0!important;caret-color:transparent!important}';
    document.head.append(st);
    return out;
  });
  await settle(page);
  const png = await page.screenshot({ fullPage: true, animations: 'disabled', caret: 'hide', timeout: 60000 });
  const { decodePng } = await import('../../../rebuild-guard/tools/proofPages.mjs');
  const img = decodePng(png);
  await ctx.close();
  let worst = null;
  for (const it of items) {
    const ratios = [];
    for (const b of it.boxes) {
      for (let y = Math.max(0, Math.floor(b.y)); y < Math.min(img.height, Math.ceil(b.y + b.h)); y += 1) {
        for (let x = Math.max(0, Math.floor(b.x)); x < Math.min(img.width, Math.ceil(b.x + b.w)); x += 1) {
          const i = (y * img.width + x) * 4; const bg = [img.px[i], img.px[i + 1], img.px[i + 2]];
          const a = it.color[3] ?? 1; const fg = it.color.slice(0, 3).map((c, k) => c * a + bg[k] * (1 - a));
          ratios.push(ratio(fg, bg));
        }
      }
    }
    if (!ratios.length) continue;
    ratios.sort((m, n) => m - n);
    const r2 = ratios[Math.floor(ratios.length * 0.02)];
    if (!worst || r2 < worst.r2) worst = { r2, min: ratios[0], ...it };
  }
  return worst;
}

const info = JSON.parse(readFileSync(join(works[0].dir, 'build.json'), 'utf8'));
const { chromium } = createRequire(join(info.tree, 'package.json'))('playwright');
const browser = await chromium.launch(chromiumPath ? { executablePath: chromiumPath } : {});
const st = await makeSettlement(info.tree);
for (const wk of works) wk.server = await serve(join(wk.dir, 'e2e'));
if (out) mkdirSync(out, { recursive: true });
if (contrast) {
  for (const state of STATES) {
    for (const w of [1440, 390]) {
      const c = await measureContrast(browser, works[0].server.url, st, state, w);
      console.log(`${state.id}@${w} ${works[0].label}: smallest ${c.r2.toFixed(2)}:1 (lowest pixel ${c.min.toFixed(2)}:1) <${c.tag} class="${c.cls}"> "${c.text}" rgba(${c.color.join(',')})`);
    }
  }
  await browser.close(); for (const wk of works) wk.server.close(); process.exit(0);
}
let n = 0;
for (const state of STATES) {
  for (const w of [1440, 390]) {
    n += 1;
    const panes = [];
    for (const wk of works) {
      const r = await shoot(browser, wk.server.url, st, state, w, null);
      console.log(`${state.id}@${w} ${wk.label.padEnd(14)} page ${r.height} towns' foot ${r.foot} note ${r.note} scroll-to-bottom ${r.scrollBottom} (${r.below} px below the window)`);
      panes.push({ label: wk.label, buf: r.buf });
    }
    if (!heightsOnly) await compose(browser, panes, w, join(out, `${n}-${state.id}-${w}.jpg`));
  }
}
if (framed && !heightsOnly) {
  const wk = works.find((x) => x.label === framed);
  const plain = await shoot(browser, wk.server.url, st, STATES[0], 1440, null);
  const r = await shoot(browser, wk.server.url, st, STATES[0], 1440, FRAMED_CSS);
  console.log(`visitor@1440 Towns framed (${framed}) page ${r.height} towns' foot ${r.foot}`);
  await compose(browser, [{ label: wk.label, buf: plain.buf }, { label: 'Towns framed', buf: r.buf }], 1440,
    join(out, '9-visitor-1440-towns-framed.jpg'));
}
await browser.close();
for (const wk of works) wk.server.close();
