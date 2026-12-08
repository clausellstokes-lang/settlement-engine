#!/usr/bin/env node
/**
 * floorProbe.mjs (TYPE-FLOOR 1, part 0 (e)): WHAT WOULD BREAK if the desk floor were taken, found by execution.
 *
 * On a vite dev server of <tree> (mode e2e), each page is brought still by the proof tool's own steps
 * (e2e/support/pageProof.js on the census lane) and its runs found by the census's own collector
 * (census.mjs :: collectRuns). Then, IN THE BROWSER ONLY (no source is changed), every run under its floor at
 * desk width is set to the floor the wave proposes: 12 px for a mark or the shell's text, 14 px for everything
 * else in the page's body (working text, a control's label, and a paragraph on a page that is not a reading
 * page). What is measured before and after: the page's width and height, each run's box and its lines, every
 * element that clips its text (overflow other than visible, and its content wider than its box), every run that
 * spills past the right edge of its nearest box of fixed width, every control whose label now takes more lines,
 * every label of a fixed or minimum width that now wraps.
 *
 * It reads the census lane's files from a worktree of that lane (never copied):
 *   node floorProbe.mjs --census ../census --tree . --out <file.json> [--only compendium,compendium-entry,...] [--width 1440]
 * The census worktree needs node_modules (a link to the tree's is enough).
 */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = Object.fromEntries(process.argv.slice(2).reduce((a, x, i, all) => (x.startsWith('--') ? [...a, [x.slice(2), all[i + 1]]] : a), []));
const census = resolve(args.census || '../census');
const tree = resolve(args.tree || '.');
const width = Number(args.width || 1440);
const only = String(args.only || 'compendium,compendium-entry,create-advanced,pricing').split(',');
const CT = join(census, 'docs/chair/2026-12-08/seventeenth/rebuild-census/tools/census.mjs');
const { collectRuns } = await import(pathToFileURL(CT).href);
const { PAGES } = await import(pathToFileURL(join(census, 'docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/pages.mjs')).href);
const { CONFIGURED_ENV } = await import(pathToFileURL(join(census, 'docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs')).href);
const PP = await import(pathToFileURL(join(census, 'e2e/support/pageProof.js')).href);
const log = (...a) => process.stderr.write(`${a.join(' ')}\n`);

function devServer(port, env) {
  const child = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--mode', 'e2e', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: tree, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
  return new Promise((ok, no) => {
    let buf = '';
    const t = setTimeout(() => no(new Error(`dev server ${port}: ${buf.slice(-400)}`)), 90000);
    const on = (d) => { buf += d; if (/Local:|ready in/.test(buf)) { clearTimeout(t); ok({ url: `http://127.0.0.1:${port}`, close: () => child.kill('SIGTERM') }); } };
    child.stdout.on('data', on); child.stderr.on('data', on);
  });
}

/** In the page: measure, apply the floor to every run under it, measure again. */
function probe(runs) {
  const els = window.__censusEls;
  const doc = document.documentElement;
  const lh = (el) => { const s = getComputedStyle(el); const v = parseFloat(s.lineHeight); return Number.isFinite(v) ? v : parseFloat(s.fontSize) * 1.2; };
  const lines = (el) => { const r = el.getClientRects(); if (!r.length) return 0; let h = 0; for (const x of r) h = Math.max(h, x.bottom); const top = Math.min(...[...r].map((x) => x.top)); return Math.max(1, Math.round((h - top) / lh(el))); };
  const fixedBox = (el) => { for (let a = el; a && a !== document.body; a = a.parentElement) { const s = getComputedStyle(a); if ((a.style && (a.style.width || a.style.minWidth || a.style.maxWidth)) || s.flexShrink === '0' && a.style && a.style.minWidth) return a; } return null; };
  const name = (el) => { const t = (el.innerText || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 48); const tid = el.closest('[data-testid]'); return `${el.tagName.toLowerCase()} "${t}"${tid ? ` [${tid.getAttribute('data-testid')}]` : ''}`; };
  const controlOf = (el) => el.closest('button,[role=button],a,summary,[role=tab],select,input,label');
  const m0 = document.querySelector('main#main-content') || document.querySelector('main');
  const before = { w: doc.scrollWidth, h: doc.scrollHeight, vw: window.innerWidth, main: m0 ? Math.round(m0.getBoundingClientRect().height) : 0 };
  const under = runs.filter((r) => r.size < 14);
  const B = under.map((r) => { const el = els[r.i]; const c = controlOf(el); return { r, el, lines: lines(el), w: el.getBoundingClientRect().width, ctl: c, ctlRect: c ? c.getBoundingClientRect() : null, ctlLines: c ? lines(c) : 0 }; });
  const clipBefore = new Set([...document.querySelectorAll('main *')].filter((e) => { const s = getComputedStyle(e); return s.overflowX !== 'visible' && e.scrollWidth > e.clientWidth + 1; }));
  // A transition on a box would report its old size for the transition's length: none in the probe.
  const still = document.createElement('style'); still.textContent = '*,*::before,*::after{transition:none!important;animation:none!important}'; document.head.appendChild(still);
  for (const b of B) {
    const r = b.r; const el = b.el; const s = getComputedStyle(el);
    const markish = r.cls === 'mark' || r.cls === 'shell' || (s.textTransform === 'uppercase' && (r.len || 0) <= 24);
    b.to = markish ? Math.max(r.size, 12) : Math.max(r.size, 14);
    b.kind = markish ? (r.cls === 'shell' ? 'shell' : 'mark') : 'working';
    if (b.to !== r.size) el.style.setProperty('font-size', `${b.to}px`);
  }
  void doc.offsetHeight;
  const mainEl = document.querySelector('main#main-content') || document.querySelector('main');
  const after = { w: doc.scrollWidth, h: doc.scrollHeight, main: mainEl ? Math.round(mainEl.getBoundingClientRect().height) : 0 };
  const applied = B.filter((b) => parseFloat(getComputedStyle(b.el).fontSize) === b.to).length;
  const notApplied = B.filter((b) => parseFloat(getComputedStyle(b.el).fontSize) !== b.to).slice(0, 4).map((b) => ({ to: b.to, size: b.r.size, cs: getComputedStyle(b.el).fontSize, inline: b.el.getAttribute('style'), tag: b.el.tagName, txt: (b.el.textContent || '').slice(0, 30), conn: b.el.isConnected }));
  const found = [];
  if (after.w > before.vw + 1) found.push({ what: 'the page scrolls sideways', detail: `content ${after.w} px wide in a ${before.vw} px window` });
  for (const e of document.querySelectorAll('main *')) {
    const s = getComputedStyle(e);
    if (s.overflowX !== 'visible' && e.scrollWidth > e.clientWidth + 1 && !clipBefore.has(e) && (e.innerText || '').trim()) found.push({ what: 'text cut by its box', where: name(e), detail: `content ${e.scrollWidth} px in a box ${e.clientWidth} px wide (${s.textOverflow === 'ellipsis' ? 'ellipsis' : 'clipped'})` });
  }
  let rewrapped = 0; let grew = 0;
  for (const b of B) {
    if (b.to === b.r.size) continue;
    grew += 1;
    const el = b.el; const nl = lines(el);
    if (nl > b.lines) rewrapped += 1;
    const fb = fixedBox(el);
    if (fb) { const fr = fb.getBoundingClientRect(); const er = el.getBoundingClientRect(); if (er.right > fr.right + 1 && getComputedStyle(fb).overflowX === 'visible') found.push({ what: 'text spills past a box of fixed width', where: name(el), detail: `${b.r.size} to ${b.to} px: its right edge ${Math.round(er.right)} past the box's ${Math.round(fr.right)}` }); }
    if (nl > b.lines && fb && b.lines === 1) found.push({ what: 'a label of fixed or minimum width wraps', where: name(el), detail: `${b.r.size} to ${b.to} px: 1 line to ${nl}; box ${Math.round(fb.getBoundingClientRect().width)} px (${fb.style.width ? `width ${fb.style.width}` : fb.style.minWidth ? `min-width ${fb.style.minWidth}` : `max-width ${fb.style.maxWidth}`})` });
    if (b.ctl) { const cr = b.ctl.getBoundingClientRect(); const cl = lines(b.ctl); if (cl > b.ctlLines && b.ctlLines === 1) found.push({ what: 'a control\'s label wraps', where: name(b.ctl), detail: `${b.r.size} to ${b.to} px: control ${Math.round(b.ctlRect.width)}x${Math.round(b.ctlRect.height)} to ${Math.round(cr.width)}x${Math.round(cr.height)}` }); }
  }
  const seen = new Set();
  const uniq = found.filter((f) => { const k = `${f.what}|${f.where}|${f.detail}`; if (seen.has(k)) return false; seen.add(k); return true; });
  const byKind = {}; for (const b of B) { if (b.to === b.r.size) continue; const k = `${b.kind} ${b.r.size} to ${b.to}`; byKind[k] = (byKind[k] || 0) + 1; }
  return { before, after, under: under.length, grew, applied, notApplied, rewrapped, byKind, found: uniq };
}

const require = createRequire(join(tree, 'package.json'));
const { chromium } = require('playwright');
const servers = { e2e: await devServer(5393, {}), configured: await devServer(5394, CONFIGURED_ENV) };
const out = {};
try {
  const st = await PP.makeSettlement(tree);
  const browser = await chromium.launch({ executablePath: args.chromium || '/opt/pw-browsers/chromium' });
  for (const id of only) {
    const p = PAGES.find((x) => x.id === id);
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'UTC', reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    try {
      await PP.prepare(page, p, st, `${id}@${width}`, ['127.0.0.1', 'localhost']);
      await page.goto(servers[p.server || 'e2e'].url + p.path, { waitUntil: 'load', timeout: 60000 });
      await PP.settle(page);
      if (p.action) { await PP.ACTIONS[p.action](page); await PP.settle(page); }
      await PP.loadEverything(page); await PP.settle(page); await PP.bringToRest(page); await PP.settle(page);
      const runs = await page.evaluate(collectRuns);
      out[id] = await page.evaluate(probe, runs);
      log(`${id}@${width}: ${out[id].under} under 14, ${out[id].grew} raised, ${out[id].rewrapped} take more lines, ${out[id].found.length} breaks; height ${out[id].before.h} to ${out[id].after.h}, main ${out[id].before.main} to ${out[id].after.main}, applied ${out[id].applied}`);
    } catch (e) { out[id] = { failed: String(e).slice(0, 300) }; log(`${id} FAILED ${String(e).slice(0, 300)}`); }
    await ctx.close();
  }
  await browser.close();
} finally { servers.e2e.close(); servers.configured.close(); }
writeFileSync(resolve(args.out || 'floorProbe.json'), `${JSON.stringify(out, null, 1)}\n`);
