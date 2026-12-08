#!/usr/bin/env node
/**
 * census.mjs (REBUILD-GUARD 5's COPY, rebuild-hues/tools): part 1 below is REBUILD-GUARD 2's file at 7283492
 * unchanged but for `take` (which now also collects the hues) and the dispatch; part 2, THE HUES, is
 * added at the end (collectHues, hueTrace, agreeHues, hues). The rule is ../STATE.md (this seat's
 * reading of ../../rebuild-census/STATE.md part 2). Hue commands:
 *   node $C take --work <w> --out <run> --chromium /opt/pw-browsers/chromium   # runs and hues, both widths
 *   node $C agree-hues <runA> <runB>
 *   node $C hue-trace --tree . --out <trace> --chromium /opt/pw-browsers/chromium   # dev servers, 1440
 *   node $C hues <run> --trace <trace> --md HUES.md
 *
 * census.mjs: THE COUNT OF TEXT SIZES ON THE SITE'S PAGES (REBUILD-GUARD 2, part 1), a mode of
 * the proof tool (../../rebuild-guard/tools/proofPages.mjs). It forks nothing: the same list of
 * pages (pages.mjs), the same builds and server (proofPages.mjs :: build, serve), the same way of
 * holding a page still (e2e/support/pageProof.js :: prepare, settle, loadEverything, bringToRest,
 * ACTIONS). The classing rule it applies is written in ../STATE.md; `classOf` below is that rule.
 *
 * RUN (one heavy run at a time):
 *   T=docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs
 *   C=docs/chair/2026-12-08/seventeenth/rebuild-census/tools/census.mjs
 *   node $T build --tree . --work <w>                                   # the proof tool's builds
 *   node $C take  --work <w> --out <run> --chromium /opt/pw-browsers/chromium   # every run, both widths
 *   node $C trace --tree . --out <trace> --chromium /opt/pw-browsers/chromium   # dev servers, 1440: the
 *        source line that sets the size of every run under 14 px (React's own record of where each
 *        element was written, mapped through the dev server's source maps; CSS rules by their sheet)
 *   node $C agree <runA> <runB>          # exit 0 when two runs found the same runs (the tool's check)
 *   node $C sizes <run> --trace <trace> --md SIZES.md   # the tables
 * Options of take and trace: --only id,id | --widths 1440,390.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGES } from '../../rebuild-guard/tools/pages.mjs';
import { CONFIGURED_ENV, serve } from '../../rebuild-guard/tools/proofPages.mjs';
import {
  ACTIONS, bringToRest, loadEverything, makeSettlement, prepare, settle,
} from '../../../../../../e2e/support/pageProof.js';

const log = (...a) => process.stderr.write(`${a.join(' ')}\n`);
export const FLOOR = 14;

/** Left out of the count, with the reason (STATE.md). */
export const LEFT_OUT = Object.freeze({
  'create-made': 'a made settlement (the dossier) fills the page',
  'moment-card': 'a saved settlement (the dossier) fills the page',
  'stale-deploy': 'its notice stands over a made settlement (the dossier)',
  'public-frame': "a shared settlement's page (the dossier)",
  'party-link': "a shared settlement's page (the dossier)",
  'gallery-report': "a dialog over a shared settlement's page",
  'admin-refusal': 'Admin is outside the rebuild',
});

/** The dossier's own directories and files (house/MEASURES.md :: 92-95, MEAS:85-90). */
export const DOSSIER_DIRS = ['dossier', 'settlement', 'settlementDetail', 'new', 'edit', 'interior', 'tableLedger', 'townMap', 'session', 'map', 'region', 'auspice', 'temperament'];
export const DOSSIER_FILES = ['OutputContainer', 'SettlementDetail', 'TableView', 'TonightSheet', 'ChroniclePanel', 'InstitutionalGrid', 'TradeDynamicsPanel', 'ServicesTogglePanel', 'MapOverlay', 'InterviewPanel', 'AiAnalystPanel', 'UndoHistoryPanel', 'StaleNarrativeModal', 'ProseParagraph', 'ControlsStrip', 'PipelineRail', 'BuyThisDossier', 'EntityPicker', 'ConfigurationPanel', 'WorldMap'];
export function isDossierFile(rel) {
  const m = /^src\/components\/(.+)$/.exec(rel || '');
  if (!m) return false;
  const parts = m[1].split('/');
  if (parts.length > 1) return DOSSIER_DIRS.includes(parts[0]);
  return DOSSIER_FILES.includes(parts[0].replace(/\.jsx?$/, ''));
}

/**
 * THE COLLECTOR, run inside the page: every visible run with its size, face, weight, length,
 * where it sits and its class (STATE.md, part 1's rule, in its order). Pure: it changes nothing.
 * Elements are kept on window.__censusEls (index = run.i) for the trace.
 */
export function collectRuns() {
  const main = document.querySelector('main#main-content') || document.querySelector('main');
  const cs = (el) => getComputedStyle(el);
  const hiddenCache = new Map();
  const hidden = (el) => {
    if (!el || el === document.documentElement) return false;
    if (hiddenCache.has(el)) return hiddenCache.get(el);
    const s = cs(el);
    let h = s.display === 'none' || s.opacity === '0';
    if (!h && s.position !== 'static' && (s.clip === 'rect(0px, 0px, 0px, 0px)' || s.clipPath === 'inset(50%)')) h = true;
    if (!h) { const r = el.getBoundingClientRect(); if ((r.width <= 1 || r.height <= 1) && s.overflow === 'hidden') h = true; if (r.right + scrollX <= 0 || r.bottom + scrollY <= 0) h = true; }
    if (!h) h = hidden(el.parentElement);
    hiddenCache.set(el, h);
    return h;
  };
  const visible = (el) => el.getClientRects().length > 0 && cs(el).visibility !== 'hidden' && !hidden(el);
  const collapse = (t) => t.replace(/\s+/g, ' ').trim();
  const isBlock = (el) => !/^inline/.test(cs(el).display) && cs(el).display !== 'contents';
  const blockOf = (el) => { let b = el; while (b && b !== document.body && !isBlock(b)) b = b.parentElement; return b || document.body; };
  const described = new Set();
  for (const e of document.querySelectorAll('[aria-describedby]')) for (const id of e.getAttribute('aria-describedby').split(/\s+/)) if (id) described.add(id);
  const headings = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,h6,[role=heading]')).filter(visible);
  const nearestHeading = (el) => {
    let last = null;
    for (const h of headings) { if (h === el || h.contains(el)) return collapse(h.innerText).slice(0, 60); if (h.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) last = h; else break; }
    return last ? collapse(last.innerText).slice(0, 60) : '';
  };
  const cls = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) { const c = typeof e.className === 'string' ? e.className.trim() : ''; if (c) return c.split(/\s+/).slice(0, 3).join(' '); } return ''; };
  const classOf = (el, text, isControl) => {
    const inMain = main && main.contains(el);
    if (!inMain && el.closest('header,footer,[role=banner],[role=contentinfo]')) return 'shell';
    if (!inMain && el.closest('nav') && !el.closest('[role=dialog],dialog')) return 'shell';
    if (isControl) return 'working';
    if (el.closest('h1,h2,h3,h4,h5,h6,[role=heading]')) return 'heading';
    const a = el.closest('a');
    const inControl = !!el.closest('button,[role=button],summary,[role=switch]') || !!(a && collapse(blockOf(a).innerText) === collapse(a.innerText));
    // The chair's ruling of 2026-12-08 (STATE.md): a control's text with a word of letters is its label, whatever its length.
    if (inControl && /[A-Za-z]{2,}/.test(text)) return 'control';
    if ((text.length <= 8 && /^[0-9.,%/:+\-−\s]+$/.test(text)) || text.length === 1 || el.closest('svg') || (!inControl && text.length <= 3)) return 'mark';
    if (inControl) return 'control';
    if (el.closest('[role=tab],[role=menuitem],[role=menuitemradio],[role=menuitemcheckbox],[role=option],option,label,legend,td,th,[role=cell],[role=gridcell],[role=row],dt,form,fieldset')) return 'working';
    for (let e = el; e && e !== document.body; e = e.parentElement) if (e.id && described.has(e.id)) return 'working';
    const li = el.closest('li,[role=listitem],dd');
    if (li) return collapse(blockOf(li).innerText).length >= 120 ? 'reading' : 'working';
    if (el.closest('p,blockquote,figcaption')) return 'reading';
    if (collapse(blockOf(el).innerText).length >= 80) return 'reading';
    return 'unclassed';
  };
  const runs = []; const els = [];
  const add = (el, text, isControl) => {
    text = collapse(text);
    if (!text) return;
    const s = cs(el);
    const tid = el.closest('[data-testid]'); const role = el.closest('[role]');
    runs.push({
      i: els.length, text: text.slice(0, 80), len: text.length, size: Math.round(parseFloat(s.fontSize) * 100) / 100,
      face: s.fontFamily.split(',')[0].replace(/["']/g, '').trim(), weight: s.fontWeight, tag: el.tagName.toLowerCase(),
      cls: classOf(el, text, isControl), part: main && main.contains(el) ? 'page' : 'shell',
      heading: nearestHeading(el), role: role ? role.getAttribute('role') : '', testid: tid ? tid.getAttribute('data-testid') : '', klass: cls(el),
    });
    els.push(el);
  };
  const owners = new Map();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    if (!el || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|TEXTAREA|OPTION|TITLE)$/.test(el.tagName) || el.closest('select')) continue;
    if (!n.nodeValue.trim()) continue;
    owners.set(el, (owners.get(el) || '') + n.nodeValue);
  }
  for (const [el, t] of owners) if (visible(el)) add(el, t, false);
  for (const el of document.querySelectorAll('input,textarea,select')) {
    if (!visible(el)) continue;
    const ty = (el.getAttribute('type') || '').toLowerCase();
    if (/^(hidden|checkbox|radio|range|file|color|image)$/.test(ty)) continue;
    if (/^(submit|button|reset)$/.test(ty)) { add(el, el.value, false); continue; }
    const t = el.tagName === 'SELECT' ? (el.selectedOptions[0] ? el.selectedOptions[0].text : '') : (el.value || el.placeholder || '');
    add(el, t, true);
  }
  window.__censusEls = els;
  return runs;
}

/** In the page: where React recorded element i (or the nearest ancestor that sets its size inline) was written. */
function fiberStackOf({ i, depth }) {
  let el = window.__censusEls[i];
  for (let d = 0; d < depth && el; d += 1) el = el.parentElement;
  if (!el) return null;
  const k = Object.keys(el).find((x) => x.startsWith('__reactFiber$'));
  const f = k ? el[k] : null;
  if (!f) return null;
  return { stack: f._debugStack ? String(f._debugStack.stack || '') : '', owner: f._debugOwner && f._debugOwner.type ? (f._debugOwner.type.displayName || f._debugOwner.type.name || '') : '' };
}

const pageList = (o) => {
  let pages = PAGES.filter((p) => !LEFT_OUT[p.id]);
  if (o.only) { const want = new Set(String(o.only).split(',')); pages = pages.filter((p) => want.has(p.id)); }
  return pages;
};

/** The same steps the proof tool's take uses to bring a page still, the picture left out. */
async function bringStill(page, p, url) {
  await page.goto(url + p.path, { waitUntil: 'load', timeout: 60000 });
  await settle(page);
  const held = { loading: !!p.holdsLoading };
  if (p.action) { await ACTIONS[p.action](page); await settle(page, held); }
  await loadEverything(page);
  await settle(page, held);
  await bringToRest(page);
  await settle(page, held);
  if (!p.holdsLoading) await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
}

async function runPages(o, servers, tree, onPage) {
  const require = createRequire(join(tree, 'package.json'));
  const { chromium } = require('playwright');
  const widths = o.widths ? String(o.widths).split(',').map(Number) : [1440, 390];
  const out = resolve(o.out); mkdirSync(out, { recursive: true });
  const st = await makeSettlement(tree);
  const browser = await chromium.launch(o.chromium ? { executablePath: o.chromium } : {});
  let failed = 0;
  for (const p of pageList(o)) {
    for (const w of widths) {
      const key = `${p.id}@${w}`;
      const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'UTC', reducedMotion: 'reduce', isMobile: w < 600, hasTouch: w < 600 });
      const page = await ctx.newPage();
      try {
        await prepare(page, p, st, key, ['127.0.0.1', 'localhost']);
        await bringStill(page, p, servers[p.server].url);
        const runs = await page.evaluate(collectRuns);
        const extra = onPage ? await onPage(page, runs, w) : {};
        writeFileSync(join(out, `${key}.json`), JSON.stringify({ id: p.id, width: w, path: p.path, who: p.who, door: p.door || null, runs, ...extra }) + '\n');
        log(`${key.padEnd(34)} ${String(runs.length).padStart(5)} runs ${String(runs.filter((r) => r.size < FLOOR).length).padStart(5)} under ${FLOOR}`);
      } catch (e) { failed += 1; log(`${key} FAILED ${String(e).slice(0, 300)}`); }
      await ctx.close();
    }
  }
  await browser.close();
  writeFileSync(join(out, 'census.json'), JSON.stringify({ tool: 'census.mjs', tree, taken: new Date().toISOString(), leftOut: LEFT_OUT, failed }, null, 2) + '\n');
  return failed ? 1 : 0;
}

async function take(o) {
  const work = resolve(o.work);
  const info = JSON.parse(readFileSync(join(work, 'build.json'), 'utf8'));
  const servers = { e2e: await serve(join(work, 'e2e')), configured: await serve(join(work, 'configured')) };
  const withHues = async (page, runs) => ({ hues: await page.evaluate(collectHues, runs.map((r) => r.cls)) });
  try { return await runPages(o, servers, info.tree, withHues); } finally { await servers.e2e.close(); await servers.configured.close(); }
}

// ── trace: dev servers, React's record of where each element was written ──

function devServer(tree, port, env) {
  const child = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--mode', 'e2e', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: tree, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
  return new Promise((ok, no) => {
    let buf = '';
    const t = setTimeout(() => no(new Error(`dev server on ${port} did not start: ${buf.slice(-500)}`)), 90000);
    const on = (d) => { buf += d; if (/Local:|ready in/.test(buf)) { clearTimeout(t); ok({ url: `http://127.0.0.1:${port}`, close: async () => { child.kill('SIGTERM'); } }); } };
    child.stdout.on('data', on); child.stderr.on('data', on);
  });
}

const MAPS = new Map();
async function originalOf(tree, frameUrl, line, col) {
  const u = new URL(frameUrl);
  const key = u.origin + u.pathname;
  if (!MAPS.has(key)) {
    let consumer = null;
    try {
      const code = await (await fetch(key)).text();
      const m = /\/\/# sourceMappingURL=data:application\/json;(?:charset=utf-8;)?base64,([A-Za-z0-9+/=]+)\s*$/.exec(code);
      if (m) {
        const require = createRequire(join(tree, 'package.json'));
        const { SourceMapConsumer } = require('source-map-js');
        consumer = new SourceMapConsumer(JSON.parse(Buffer.from(m[1], 'base64').toString('utf8')));
      }
    } catch { consumer = null; }
    MAPS.set(key, consumer);
  }
  const c = MAPS.get(key);
  const rel = decodeURIComponent(u.pathname).replace(/^\//, '');
  if (!c) return { file: rel, line, mapped: false };
  const pos = c.originalPositionFor({ line, column: Math.max(0, col - 1) });
  return { file: rel, line: pos.line || line, mapped: !!pos.line };
}

/** The `fontSize` the element's opening tag sets, read from the source after its line. */
function fontSizeNear(tree, file, line) {
  const abs = join(tree, file);
  if (!existsSync(abs)) return null;
  const lines = readFileSync(abs, 'utf8').split('\n');
  for (let k = line - 1; k < Math.min(lines.length, line + 14); k += 1) {
    const m = /fontSize\s*:\s*(.+?)\s*,?\s*(\}\}.*)?$/.exec(lines[k]);
    if (m) return { line: k + 1, value: m[1].trim() };
    if (k > line - 1 && /^\s*(<|\)|\}|return\b)/.test(lines[k]) && !/^\s*\}\}/.test(lines[k])) break;
    if (/(^|[^=])>\s*$|\/>\s*$/.test(lines[k]) && k > line - 1) break;
  }
  return null;
}

const FONT_PROPS = new Set(['font-size', 'font']);
const setsSize = (style) => (style && style.cssProperties || []).filter((p) => FONT_PROPS.has(p.name) && p.value && !p.disabled && p.parsedOk !== false).pop();

async function trace(o) {
  const tree = resolve(o.tree || '.');
  const servers = { e2e: await devServer(tree, 5391, {}), configured: await devServer(tree, 5392, CONFIGURED_ENV) };
  const sheets = new Map();
  try {
    return await runPages({ ...o, widths: o.widths || '1440' }, servers, tree, async (page, runs) => {
      const cdp = await page.context().newCDPSession(page);
      sheets.clear();
      cdp.on('CSS.styleSheetAdded', (e) => sheets.set(e.header.styleSheetId, e.header));
      await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
      await cdp.send('DOM.getDocument', { depth: -1 });
      const devId = async (header) => {
        if (!header) return '';
        if (header.sourceURL && /\/src\//.test(header.sourceURL)) return header.sourceURL;
        if (!header.ownerNode) return header.origin || '';
        try { const d = await cdp.send('DOM.describeNode', { backendNodeId: header.ownerNode }); const a = d.node.attributes || []; const k = a.indexOf('data-vite-dev-id'); return k >= 0 ? a[k + 1] : header.sourceURL || ''; } catch { return ''; }
      };
      const sources = {};
      for (const r of runs) {
        if (r.size >= FLOOR) continue;
        const { result } = await cdp.send('Runtime.evaluate', { expression: `window.__censusEls[${r.i}]` });
        const { nodeId } = await cdp.send('DOM.requestNode', { objectId: result.objectId });
        const ms = await cdp.send('CSS.getMatchedStylesForNode', { nodeId });
        const levels = [{ inline: ms.inlineStyle, rules: ms.matchedCSSRules || [] }, ...(ms.inherited || []).map((h) => ({ inline: h.inlineStyle, rules: h.matchedCSSRules || [] }))];
        let src = { kind: 'untraced' };
        for (let depth = 0; depth < levels.length; depth += 1) {
          const L = levels[depth];
          const inl = setsSize(L.inline);
          let rule = null;
          for (const m of L.rules) { const d = setsSize(m.rule.style); if (d) rule = { m, d }; }
          if (inl) {
            const f = await page.evaluate(fiberStackOf, { i: r.i, depth }).catch(() => null);
            src = { kind: 'inline', value: inl.value, depth };
            const fr = f && /(https?:\/\/127\.0\.0\.1:\d+\/src\/[^\s)]+?):(\d+):(\d+)/.exec(f.stack.split('\n').filter((x) => /\/src\//.test(x) && !/node_modules/.test(x))[0] || '');
            if (!fr && f) src.stack = f.stack.split('\n').slice(0, 4).join(' / ').slice(0, 300);
            if (fr) {
              const pos = await originalOf(tree, fr[1], Number(fr[2]), Number(fr[3]));
              const near = fontSizeNear(tree, pos.file, pos.line);
              Object.assign(src, { file: pos.file, line: near ? near.line : pos.line, element: pos.line, set: near ? near.value : null, owner: f.owner });
            }
            break;
          }
          if (rule) {
            const h = sheets.get(rule.m.rule.styleSheetId);
            if (rule.m.rule.origin === 'user-agent') src = { kind: 'browser', value: rule.d.value, selector: rule.m.rule.selectorList.text, depth };
            else {
              const id = await devId(h);
              const file = id ? relative(tree, id.replace(/^https?:\/\/[^/]+\//, '/').replace(/^\/@fs/, '').replace(/\?.*$/, '')).replace(/^\.\.\/.*$/, id) : '';
              src = { kind: 'css', value: rule.d.value, selector: rule.m.rule.selectorList.text.slice(0, 120), file, line: rule.d.range ? rule.d.range.startLine + 1 : (rule.m.rule.style.range ? rule.m.rule.style.range.startLine + 1 : null), depth };
            }
            break;
          }
        }
        if (src.kind === 'untraced' && levels.length) src = { kind: 'default', value: 'the document default' };
        sources[r.i] = src;
      }
      await cdp.detach().catch(() => {});
      return { sources };
    });
  } finally { await servers.e2e.close(); await servers.configured.close(); }
}

// ── agree: the tool's own check that two runs found the same runs ──

function readRun(dir) {
  const out = {};
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.json') && x !== 'census.json')) { const j = JSON.parse(readFileSync(join(dir, f), 'utf8')); out[`${j.id}@${j.width}`] = j; }
  return out;
}
const sig = (r) => `${r.cls}|${r.size}|${r.face}|${r.weight}|${r.len}|${r.text}`;
function agree(a, b) {
  const A = readRun(a); const B = readRun(b);
  let diffs = 0;
  for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) {
    if (!A[k] || !B[k]) { log(`${k}: only in ${A[k] ? 'A' : 'B'}`); diffs += 1; continue; }
    const x = A[k].runs.map(sig); const y = B[k].runs.map(sig);
    if (x.join('\n') !== y.join('\n')) { diffs += 1; const ys = new Set(y); const xs = new Set(x); log(`${k}: ${x.length} vs ${y.length} runs; first only-A: ${x.find((s) => !ys.has(s)) || '-'}; first only-B: ${y.find((s) => !xs.has(s)) || '-'}`); }
  }
  log(diffs ? `${diffs} page-widths differ` : `agree: ${Object.keys(A).length} page-widths, every run equal`);
  return diffs ? 1 : 0;
}

// ── sizes: the tables ──

export const CLASSES = ['reading', 'working', 'control', 'heading', 'mark', 'shell', 'unclassed'];
const ROADMAP_TYPE = '3 to 17 sizes a page, median 7, from a table of 30 (ours); class 1: 9 on home pages, 8.5 on prices pages, 5 on making pages';

function sizes(runDir, o) {
  const R = readRun(runDir);
  const T = o.trace ? readRun(o.trace) : {};
  const keys = Object.keys(R).sort((x, y) => (R[x].id === R[y].id ? R[y].width - R[x].width : PAGES.findIndex((p) => p.id === R[x].id) - PAGES.findIndex((p) => p.id === R[y].id)));
  const L = [];
  const fmt = (n) => (n ? String(n) : '·');
  L.push('# SIZES: the count of text sizes (REBUILD-GUARD 2, part 1)', '');
  L.push(`Written by \`tools/census.mjs sizes\` from run \`${relative(process.cwd(), runDir)}\`${o.trace ? ` and trace \`${relative(process.cwd(), o.trace)}\`` : ''}. Do not edit by hand. The classing rule is in STATE.md. A run is the visible text one element holds itself (STATE.md). At 390 a signed-in name in the header (the account chip) fits itself by timing and reads whole or cut; the picture tool masks it; this count reads it as it stands and it is one shell run on signed-in pages. Left out: ${Object.entries(LEFT_OUT).map(([k, v]) => `\`${k}\` (${v})`).join('; ')}.`, '');
  // (a)
  L.push(`## (a) Runs and characters under ${FLOOR} px, by class, each page and width`, '', 'Each cell: runs / characters. The last columns: all runs on the page, and runs under the floor.', '');
  L.push(`| page | width | ${CLASSES.join(' | ')} | runs | under ${FLOOR} |`, `|---|---|${CLASSES.map(() => '---|').join('')}---|---|`);
  const tot = { 1440: {}, 390: {} };
  for (const k of keys) {
    const j = R[k]; const by = {};
    for (const r of j.runs) if (r.size < FLOOR) { by[r.cls] = by[r.cls] || [0, 0]; by[r.cls][0] += 1; by[r.cls][1] += r.len; const t = tot[j.width]; t[r.cls] = t[r.cls] || [0, 0]; t[r.cls][0] += 1; t[r.cls][1] += r.len; }
    const under = j.runs.filter((r) => r.size < FLOOR).length;
    L.push(`| ${j.id} | ${j.width} | ${CLASSES.map((c) => (by[c] ? `${by[c][0]} / ${by[c][1]}` : '·')).join(' | ')} | ${j.runs.length} | ${under} |`);
  }
  for (const w of [1440, 390]) L.push(`| **all pages** | ${w} | ${CLASSES.map((c) => (tot[w][c] ? `**${tot[w][c][0]} / ${tot[w][c][1]}**` : '·')).join(' | ')} | | |`);
  L.push('');
  // (b)
  L.push('## (b) How many different sizes each page uses', '', `Every visible run counted, shell included; sizes rounded to a hundredth of a pixel. The roadmap (3.1, Type): ${ROADMAP_TYPE}.`, '');
  L.push('| page | sizes at 1440 | the sizes (px) | sizes at 390 |', '|---|---|---|---|');
  const counts = [];
  for (const id of [...new Set(keys.map((k) => R[k].id))]) {
    const d = R[`${id}@1440`]; const m = R[`${id}@390`];
    const s1 = d ? [...new Set(d.runs.map((r) => r.size))].sort((x, y) => x - y) : [];
    const s3 = m ? new Set(m.runs.map((r) => r.size)).size : 0;
    counts.push(s1.length);
    L.push(`| ${id} | ${fmt(s1.length)} | ${s1.join(', ')} | ${fmt(s3)} |`);
  }
  const sorted = [...counts].sort((x, y) => x - y);
  L.push('', `At 1440: ${sorted[0]} to ${sorted[sorted.length - 1]} sizes a page, median ${sorted[Math.floor(sorted.length / 2)]} (${counts.length} pages).`, '');
  // (c)
  if (o.trace) {
    L.push(`## (c) By source: every run under ${FLOOR} px at 1440, the line that sets its size`, '');
    L.push('From the trace (dev servers, the same pages and states). Grouped by file (a component); each line: where the size is set, the token or literal, and how many runs and characters it sizes, by class. `inline` is a style written on an element (the line of its `fontSize`, or the element\'s own line when the size comes through a style object); `css` is a stylesheet rule; `browser` is the browser\'s own style for that element (no line of ours sets it); `default` is the document\'s default. A run whose source is in the dossier\'s own directories is listed apart and is outside the count.', '');
    const agreeRows = [];
    const groups = new Map();
    for (const k of Object.keys(T)) {
      const t = T[k]; const pr = R[k];
      // The dev server adds one control of its own to every page, a "flags" button (system-ui, 12 px):
      // not in the production build, so it is set aside here.
      const under = t.runs.filter((r) => r.size < FLOOR && !(r.text === 'flags' && r.face === 'system-ui'));
      agreeRows.push([k, pr ? pr.runs.filter((r) => r.size < FLOOR).length : null, under.length]);
      for (const r of under) {
        const s = (t.sources || {})[r.i] || { kind: 'untraced' };
        const file = s.kind === 'inline' || s.kind === 'css' ? (s.file || '(file unknown)') : `(${s.kind})`;
        const site = s.kind === 'inline' ? `${s.file || '?'}:${s.line || '?'} \`${s.set || s.value}\`${s.set ? '' : ' (through a style object)'}`
          : s.kind === 'css' ? `${s.file}:${s.line} \`${s.selector}\` { font-size: ${s.value} }`
            : s.kind === 'browser' ? `the browser's own \`${s.selector}\` (${s.value})` : s.kind === 'default' ? 'the document default' : 'untraced';
        if (!groups.has(file)) groups.set(file, new Map());
        const g = groups.get(file);
        if (!g.has(site)) g.set(site, { runs: 0, chars: 0, cls: {}, pages: new Set(), size: new Set(), dossier: isDossierFile(s.file) });
        const e = g.get(site); e.runs += 1; e.chars += r.len; e.cls[r.cls] = (e.cls[r.cls] || 0) + 1; e.pages.add(t.id); e.size.add(r.size);
      }
    }
    const ordered = [...groups.entries()].map(([f, g]) => [f, g, [...g.values()].reduce((a, e) => a + e.runs, 0)]).sort((a, b) => b[2] - a[2]);
    for (const [f, g, n] of ordered) {
      L.push(`### ${f}: ${n} runs${[...g.values()].some((e) => e.dossier) ? ' (DOSSIER: outside the count)' : ''}`, '', '| where the size is set | px | runs | characters | by class | pages |', '|---|---|---|---|---|---|');
      for (const [site, e] of [...g.entries()].sort((a, b) => b[1].runs - a[1].runs)) L.push(`| ${site.replace(/\|/g, '\\|')} | ${[...e.size].join(', ')} | ${e.runs} | ${e.chars} | ${Object.entries(e.cls).map(([c, v]) => `${c} ${v}`).join(', ')} | ${[...e.pages].slice(0, 6).join(', ')}${e.pages.size > 6 ? ` and ${e.pages.size - 6} more` : ''} |`);
      L.push('');
    }
    const off = agreeRows.filter(([, a, b]) => a !== b);
    L.push(`The trace beside the production run, runs under ${FLOOR} at 1440 (the dev server's own "flags" button set aside): ${agreeRows.length - off.length} of ${agreeRows.length} pages equal.${off.length ? ` Differing: ${off.map(([k, a, b]) => `${k} ${a} vs ${b}`).join('; ')}.` : ''}`, '');
  }
  // (d)
  L.push('## (d) At 390, beside the two censuses of the phone\'s floors', '', 'The phone\'s floors (`src/design/proseScale.js`, which do not move): 12 px for chrome, 14 px for prose. The two censuses (`tests/components/phoneChromeFloor.census.test.js`, the dossier; `tests/components/publicChromeFloor.census.test.js`, the phone\'s bottom bar and Create) read SOURCE: a `fontSize` literal under the floor that is not passed through `chromeFontSize` or `proseFontSize` and not ruled. This count reads what RENDERS at 390 on every page: runs under 12 px of any class, and reading or working runs under 14 px. The dossier is outside this count, so the first census has no page here; Create\'s pages and the shell are where the second can be read beside it.', '');
  L.push('| page | runs under 12 (any class) | of them shell | reading under 14 | working under 14 | the sizes under 12 |', '|---|---|---|---|---|---|');
  const D = { u12: 0, sh: 0, rd: 0, wk: 0 };
  for (const k of keys.filter((x) => R[x].width === 390)) {
    const rs = R[k].runs; const u12 = rs.filter((r) => r.size < 12);
    const row = [u12.length, u12.filter((r) => r.cls === 'shell').length, rs.filter((r) => r.cls === 'reading' && r.size < 14).length, rs.filter((r) => r.cls === 'working' && r.size < 14).length];
    D.u12 += row[0]; D.sh += row[1]; D.rd += row[2]; D.wk += row[3];
    if (row.some(Boolean)) L.push(`| ${R[k].id} | ${row.map(fmt).join(' | ')} | ${[...new Set(u12.map((r) => r.size))].sort((x, y) => x - y).join(', ')} |`);
  }
  L.push(`| **all pages** | **${D.u12}** | **${D.sh}** | **${D.rd}** | **${D.wk}** | |`, '');
  writeFileSync(o.md, L.join('\n'));
  log(`wrote ${o.md}`);
  return 0;
}

// ═══ PART 2, THE HUES (REBUILD-GUARD 5). The rule: ../STATE.md. ═══

/**
 * THE COLLECTOR OF COLOURS, run inside the page after collectRuns (it reads window.__censusEls and
 * the runs' part-1 classes). Every use (STATE.md): the text colour of each run, each border side,
 * the fill, a gradient's stops, an svg shape's fill and stroke; the meaning by the rule's order.
 * Elements are kept on window.__hueEls (index = use.e) for the trace. Pure: it changes nothing.
 */
export function collectHues(runCls) {
  const main = document.querySelector('main#main-content') || document.querySelector('main');
  const cs = (el) => getComputedStyle(el);
  const hiddenCache = new Map();
  const hidden = (el) => {
    if (!el || el === document.documentElement) return false;
    if (hiddenCache.has(el)) return hiddenCache.get(el);
    const s = cs(el);
    let h = s.display === 'none' || s.opacity === '0';
    if (!h && s.position !== 'static' && (s.clip === 'rect(0px, 0px, 0px, 0px)' || s.clipPath === 'inset(50%)')) h = true;
    if (!h) { const r = el.getBoundingClientRect(); if ((r.width <= 1 || r.height <= 1) && s.overflow === 'hidden') h = true; if (r.right + scrollX <= 0 || r.bottom + scrollY <= 0) h = true; }
    if (!h) h = hidden(el.parentElement);
    hiddenCache.set(el, h);
    return h;
  };
  const visible = (el) => el.getClientRects().length > 0 && cs(el).visibility !== 'hidden' && !hidden(el);
  const collapse = (t) => String(t || '').replace(/\s+/g, ' ').trim();
  const isBlock = (el) => !/^inline/.test(cs(el).display) && cs(el).display !== 'contents';
  const blockOf = (el) => { let b = el; while (b && b !== document.body && !isBlock(b)) b = b.parentElement; return b || document.body; };
  const klass = (e) => (e.getAttribute && e.getAttribute('class')) || '';
  const words = (x) => String(x || '').replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().split(/[-_\s]+/).filter(Boolean);
  const attrs = (e) => [klass(e), e.getAttribute('data-testid') || '', e.getAttribute('aria-label') || ''];
  const anc = (el) => { const a = []; for (let e = el; e && e !== document.documentElement; e = e.parentElement) a.push(e); return a; };
  const ownText = (el) => {
    const t = collapse(el.innerText !== undefined ? el.innerText : el.textContent);
    if (t.length <= 80) return t;
    let s = ''; for (const n of el.childNodes) if (n.nodeType === 3) s += n.nodeValue;
    return collapse(s);
  };
  const alpha = (c) => { const m = /rgba?\(([^)]+)\)/.exec(c); if (!m) return c === 'transparent' ? 0 : 1; const p = m[1].split(/[ ,/]+/).filter(Boolean); return p.length > 3 ? parseFloat(p[3]) : 1; };
  const rgb = (c) => { const m = /rgba?\(([^)]+)\)/.exec(c); return m ? m[1].split(/[ ,/]+/).slice(0, 3).join(',') : c; };
  const CONTROL = 'button,[role=button],[role=tab],[role=switch],[role=menuitem],[role=menuitemradio],[role=menuitemcheckbox],summary,input,select,textarea';
  const hasFill = (e) => alpha(cs(e).backgroundColor) > 0 || /gradient/.test(cs(e).backgroundImage);
  const hasBorder = (e) => ['top', 'right', 'bottom', 'left'].some((d) => parseFloat(cs(e)[`border-${d}-width`]) > 0 && cs(e)[`border-${d}-style`] !== 'none');
  const standsAlone = (a) => collapse(blockOf(a).innerText) === collapse(a.innerText);
  const controlOf = (el) => { const c = el.closest(CONTROL); if (c) return c; const a = el.closest('a'); return a && (hasFill(a) || hasBorder(a) || standsAlone(a)) ? a : null; };
  const behind = (el) => { for (let e = el.parentElement; e; e = e.parentElement) { const b = cs(e).backgroundColor; if (alpha(b) > 0) return rgb(b); } return '255,255,255'; };

  // 7. THE MAIN ACTION: in the open dialog (if one is open) or in <main>; filled; the largest box.
  const dialogs = Array.from(document.querySelectorAll('[role=dialog],[role=alertdialog],dialog[open],[aria-modal=true]')).filter(visible);
  const scope = dialogs.length ? dialogs[dialogs.length - 1] : main;
  const mainSet = new Set(); const mainAction = [];
  if (scope) {
    const cands = [];
    for (const c of scope.querySelectorAll('button,[role=button],input[type=submit],input[type=button],a')) {
      if (!visible(c)) continue;
      const s = cs(c);
      const filled = (alpha(s.backgroundColor) >= 0.5 && rgb(s.backgroundColor) !== behind(c)) || /gradient/.test(s.backgroundImage);
      if (!filled) continue;
      const r = c.getBoundingClientRect();
      cands.push({ c, area: Math.round(r.width * r.height) });
    }
    const max = Math.max(0, ...cands.map((x) => x.area));
    for (const x of cands) if (x.area === max && max > 0) { mainSet.add(x.c); mainAction.push({ label: collapse(x.c.innerText || x.c.value || x.c.getAttribute('aria-label')).slice(0, 60), area: x.area, tag: x.c.tagName.toLowerCase(), scope: dialogs.length ? 'dialog' : 'main' }); }
  }

  const PAID = /price|pricing|purchase|premium|paid|founder|launch|subscri|checkout/i;
  const PAID_TXT = /\b(prices?|pricing|purchases?|premium|paid|founders?|launch\w*|subscri\w*|checkout|plans?)\b/i;
  const DANGER = /error|danger|warning|delete|remove|destructive/i;
  const DANGER_TXT = /\b(errors?|danger\w*|warnings?|delete\w*|remove\w*|destructive)\b/i;
  const SUCCESS = /success|saved|done|complete|confirmed/i;
  const SUCCESS_TXT = /\b(success\w*|saved|done|complete|completed|confirmed)\b/i;
  const TIER = /^(thorp|hamlet|village|town|city|metropolis|wanderer|cartographer|founder)s?$/i;
  const meaningCache = new Map();
  const meaningOf = (el, kind, rc) => {
    const key = `${kind === 'text' ? `t${rc}` : kind}`;
    let mc = meaningCache.get(el); if (!mc) { mc = {}; meaningCache.set(el, mc); }
    if (mc[key]) return mc[key];
    const A = anc(el); const own = ownText(el); const mine = attrs(el).join(' ');
    let m = 'unclassed';
    const ctl = controlOf(el);
    if (kind === 'svg' || el.closest('svg,canvas,input[type=range],[role=slider],meter,progress') || A.slice(0, 4).some((e) => words(klass(e)).some((w) => /^(chart|bar|bars|slider|meter)$/.test(w)))) m = 'data';
    else if (A.some((e) => attrs(e).some((x) => words(x).includes('ai') || /surveyor|analyst|narrat/i.test(x))) || /\bSurveyor\b|\bAI\b/.test(own)) m = 'ai';
    else if (A.some((e) => attrs(e).some((x) => PAID.test(x) || words(x).some((w) => w === 'plan' || w === 'plans'))) || PAID_TXT.test(own)) m = 'paid';
    else if (el.closest('[role=alert]') || el.getAttribute('aria-invalid') === 'true' || DANGER.test(mine) || DANGER_TXT.test(own)) m = 'danger';
    else if (SUCCESS.test(mine) || SUCCESS_TXT.test(own)) m = 'success';
    else if (TIER.test(own) || words(klass(el)).includes('tier')) m = 'tier';
    else if (A.some((e) => mainSet.has(e))) m = 'main';
    else if (ctl) m = 'control';
    else if (el.closest('a') && (kind === 'text' ? rc === 'reading' : collapse(blockOf(el.closest('a')).innerText).length >= 80)) m = 'link';
    else if (/^border|^hr/.test(kind) || (kind === 'text' && el.closest('h1,h2,h3,h4,h5,h6,[role=heading]'))) m = 'structure';
    else if (kind === 'text' && parseFloat(cs(el).letterSpacing) > 0 && (cs(el).textTransform === 'uppercase' || (/[A-Z]{2}/.test(own) && !/[a-z]/.test(own)))) m = 'structure';
    else if (el.closest('[aria-hidden=true]') || kind === 'fill' || kind === 'gradient') m = 'decoration';
    mc[key] = m;
    return m;
  };

  const els = []; const nodes = []; const index = new Map(); const uses = [];
  const elOf = (el) => {
    if (index.has(el)) return index.get(el);
    const i = els.length; index.set(el, i); nodes.push(el);
    const tid = el.closest('[data-testid]');
    els.push({ tag: el.tagName.toLowerCase(), text: ownText(el).slice(0, 40), testid: tid ? tid.getAttribute('data-testid') : '', klass: klass(el).trim().split(/\s+/).slice(0, 3).join(' '), part: main && main.contains(el) ? 'page' : 'shell', ctl: !!controlOf(el) });
    return i;
  };
  const add = (el, kind, c, rc) => { if (!c || alpha(c) === 0) return; uses.push({ e: elOf(el), k: kind, c, m: meaningOf(el, kind === 'hr' ? 'border' : kind, rc) }); };

  const runEls = window.__censusEls || [];
  runEls.forEach((el, i) => add(el, 'text', cs(el).color, runCls[i] || ''));
  const all = [document.body, ...document.body.querySelectorAll('*')];
  for (const el of all) {
    if (/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|TITLE|svg|defs|clipPath|mask|linearGradient|radialGradient|stop|symbol|g|text|tspan|use)$/.test(el.tagName)) continue;
    if (!visible(el)) continue;
    const s = cs(el);
    if (el instanceof SVGElement) {
      if (/^(path|circle|rect|line|polyline|polygon|ellipse)$/.test(el.tagName)) {
        if (s.fill && s.fill !== 'none' && /rgb/.test(s.fill)) add(el, 'svg', s.fill);
        if (s.stroke && s.stroke !== 'none' && /rgb/.test(s.stroke) && parseFloat(s.strokeWidth) > 0) add(el, 'svg', s.stroke);
      }
      continue;
    }
    for (const d of ['top', 'right', 'bottom', 'left']) if (parseFloat(s[`border-${d}-width`]) > 0 && s[`border-${d}-style`] !== 'none' && s[`border-${d}-style`] !== 'hidden') add(el, el.tagName === 'HR' ? 'hr' : `border-${d}`, s[`border-${d}-color`]);
    if (alpha(s.backgroundColor) > 0) add(el, 'fill', s.backgroundColor);
    if (/gradient/.test(s.backgroundImage)) for (const c of s.backgroundImage.match(/rgba?\([^)]*\)/g) || []) add(el, 'gradient', c);
  }
  window.__hueEls = nodes;
  return { els, uses, mainAction };
}

// ── names and families, in node ──

const HUE_ORDER = ['gold', 'reds', 'green', 'purple', 'slate', 'blue', 'lavender', 'pink', 'amber', 'neutral', 'unparsed'];
export const RULED = { gold: ['main'], reds: ['structure', 'danger'], slate: ['ai'], purple: ['paid'], green: ['success'] };
export const MEANINGS = ['main', 'structure', 'danger', 'ai', 'paid', 'success', 'link', 'tier', 'data', 'control', 'decoration', 'unclassed'];
const MEANING_NAME = { main: 'the main action', structure: 'structure', danger: 'danger', ai: 'the AI register', paid: 'paid or launch', success: 'success', link: 'a link in running text', tier: "a tier's own ink", data: 'data', control: "a control's own chrome", decoration: 'decoration', unclassed: 'unclassed' };

const lin = (c) => { const x = c / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
export function oklch(r, g, b) {
  const R = lin(r); const G = lin(g); const B = lin(b);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B); const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B); const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s; const a = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s; const bb = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
  let h = (Math.atan2(bb, a) * 180) / Math.PI; if (h < 0) h += 360;
  return { L, C: Math.hypot(a, bb), h };
}
/** '#rrggbb' or '#rrggbb/0.12' from a computed rgb()/rgba() or a token's hex or rgba literal. */
export function keyOf(c) {
  c = String(c).trim().toLowerCase();
  let r; let g; let b; let a = 1;
  let m = /^#([0-9a-f]{3,8})$/.exec(c);
  if (m) {
    let h = m[1]; if (h.length === 3 || h.length === 4) h = h.split('').map((x) => x + x).join('');
    if (h.length !== 6 && h.length !== 8) return null;
    [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); if (h.length === 8) a = parseInt(h.slice(6, 8), 16) / 255;
  } else if ((m = /^rgba?\(([^)]+)\)$/.exec(c))) {
    const p = m[1].split(/[ ,/]+/).filter(Boolean).map(parseFloat); [r, g, b] = p; if (p.length > 3) a = p[3];
  } else return null;
  const hex = `#${[r, g, b].map((x) => Math.round(x).toString(16).padStart(2, '0')).join('')}`;
  return a >= 0.995 ? hex : `${hex}/${(Math.round(a * 100) / 100).toFixed(2)}`;
}
const FAMILY_BY_NAME = [
  [/parchment|(^|\.)ink|muted|\.text[A-Z]|pageBg|cardBg|cardHover|cardBorder|\bBORDER2?$|\.CARD|\.PARCH|\.INK|\.MUTED|\.BODY|\.SECOND|PARCHMENT/, 'neutral'],
  [/gold|GOLD|ctaPrimary|BORDER_STRONG/, 'gold'], [/slate|SLATE|ctaAi/, 'slate'], [/launch|Violet/, 'purple'],
  [/(^|[.'-])red|RED|destructive|operatorAlert|rubric/, 'reds'], [/green|GREEN|success/, 'green'], [/amber|AMBER|warning/, 'amber'],
  [/info|BLUE|ring-blue|founderRingDeveloper/, 'blue'], [/ring-mauve|founderRingAdmin/, 'pink'],
];
export function familyOf(key, token) {
  if (!key) return 'unparsed';
  if (token) for (const [re, f] of FAMILY_BY_NAME) if (re.test(token)) return f;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(key.slice(i, i + 2), 16));
  const { L, C, h } = oklch(r, g, b);
  const warm = h >= 45 && h < 110;
  if (C < 0.012 || (warm && C < 0.05) || (warm && L > 0.85 && C < 0.065)) return 'neutral';
  if (h >= 355 || h < 45) return 'reds';
  if (h < 75) return 'amber';
  if (h < 110) return 'gold';
  if (h < 200) return 'green';
  if (h < 280) return h >= 225 && h < 260 && C < 0.06 ? 'slate' : 'blue';
  if (h < 330) return L > 0.8 ? 'lavender' : 'purple';
  return 'pink';
}
let TOKENS = null;
export async function tokenMap(tree) {
  if (TOKENS) return TOKENS;
  const T = await import(join(tree, 'src/design/tokens.js'));
  const map = new Map();
  const put = (name, v) => { if (typeof v !== 'string') return; const k = keyOf(v); if (k && !map.has(k)) map.set(k, name); };
  for (const [k, v] of Object.entries(T.color)) put(`color['${k}']`, v);
  for (const [k, v] of Object.entries(T.semantic)) put(`semantic.${k}`, v);
  for (const [k, v] of Object.entries(T.legacy)) put(`legacy.${k}`, v);
  for (const [k, v] of Object.entries(T)) put(k, v);
  for (const [k, v] of Object.entries(T.launchSkin)) put(`launchSkin.${k}`, v);
  for (const [k, v] of Object.entries(T.swatch)) put(`swatch['${k}']`, v);
  TOKENS = map;
  return map;
}
/** Names and families for a page's uses (in place). */
function nameUses(hu, tokens) {
  for (const u of hu.uses) { const k = keyOf(u.c); u.key = k || u.c; u.tok = (k && tokens.get(k)) || ''; u.fam = familyOf(k, u.tok); }
  return hu;
}

// ── hue-trace: the source line of every hued use at 1440 (dev servers) ──

const PROPS = {
  text: ['color'], fill: ['background-color', 'background'], gradient: ['background-image', 'background'], svg: ['fill', 'stroke'],
  'border-top': ['border-top-color', 'border-color', 'border-top', 'border-block-start-color', 'border-block-start', 'border-block', 'border-block-color', 'border'],
  'border-bottom': ['border-bottom-color', 'border-color', 'border-bottom', 'border-block-end-color', 'border-block-end', 'border-block', 'border-block-color', 'border'],
  'border-left': ['border-left-color', 'border-color', 'border-left', 'border-inline-start-color', 'border-inline-start', 'border-inline', 'border-inline-color', 'border'],
  'border-right': ['border-right-color', 'border-color', 'border-right', 'border-inline-end-color', 'border-inline-end', 'border-inline', 'border-inline-color', 'border'],
};
PROPS.hr = PROPS['border-top'];
const JSX_PROP = { text: /(^|[^A-Za-z-])color\s*:/, fill: /background(Color)?\s*:/, gradient: /background(Image)?\s*:/, svg: /(^|\s)(fill|stroke)\s*[:=]/, border: /border\w*\s*:/ };
const HAS_COLOUR = /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|var\(|currentcolor|\b(red|blue|green|purple|white|black|gold|transparent|inherit)\b/i;
function propNear(tree, file, line, kind) {
  const abs = join(tree, file);
  if (!existsSync(abs)) return null;
  const re = JSX_PROP[/^border|^hr/.test(kind) ? 'border' : kind];
  const lines = readFileSync(abs, 'utf8').split('\n');
  for (let k = line - 1; k < Math.min(lines.length, line + 20); k += 1) {
    const m = re.exec(lines[k]);
    if (m) return { line: k + 1, value: lines[k].slice(m.index).replace(/^[^A-Za-z]/, '').trim().slice(0, 90) };
    if (k > line - 1 && /^\s*(<[A-Za-z]|\)|return\b)/.test(lines[k])) break;
  }
  return null;
}

async function hueTrace(o) {
  const tree = resolve(o.tree || '.');
  const tokens = await tokenMap(tree);
  const servers = { e2e: await devServer(tree, 5391, {}), configured: await devServer(tree, 5392, CONFIGURED_ENV) };
  const sheets = new Map();
  try {
    return await runPages({ ...o, widths: o.widths || '1440' }, servers, tree, async (page, runs) => {
      const hu = nameUses(await page.evaluate(collectHues, runs.map((r) => r.cls)), tokens);
      const cdp = await page.context().newCDPSession(page);
      sheets.clear();
      cdp.on('CSS.styleSheetAdded', (e) => sheets.set(e.header.styleSheetId, e.header));
      await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
      await cdp.send('DOM.getDocument', { depth: -1 });
      const devId = async (header) => {
        if (!header) return '';
        if (header.sourceURL && /\/src\//.test(header.sourceURL)) return header.sourceURL;
        if (!header.ownerNode) return header.origin || '';
        try { const d = await cdp.send('DOM.describeNode', { backendNodeId: header.ownerNode }); const a = d.node.attributes || []; const k = a.indexOf('data-vite-dev-id'); return k >= 0 ? a[k + 1] : header.sourceURL || ''; } catch { return ''; }
      };
      const matched = new Map();
      const sources = {};
      for (let ui = 0; ui < hu.uses.length; ui += 1) {
        const u = hu.uses[ui];
        if (u.fam === 'neutral' || u.fam === 'unparsed') continue;
        if (!matched.has(u.e)) {
          let ms = null;
          try {
            const { result } = await cdp.send('Runtime.evaluate', { expression: `window.__hueEls[${u.e}]` });
            const { nodeId } = await cdp.send('DOM.requestNode', { objectId: result.objectId });
            ms = await cdp.send('CSS.getMatchedStylesForNode', { nodeId });
          } catch { ms = null; }
          matched.set(u.e, ms);
        }
        const ms = matched.get(u.e);
        if (!ms) { sources[ui] = { kind: 'untraced' }; continue; }
        const inherits = u.k === 'text' || u.k === 'svg';
        const levels = [{ inline: ms.inlineStyle, attr: ms.attributesStyle, rules: ms.matchedCSSRules || [] }, ...(inherits ? (ms.inherited || []).map((h) => ({ inline: h.inlineStyle, rules: h.matchedCSSRules || [] })) : [])];
        const names = new Set(PROPS[u.k] || []);
        const pick = (style) => (style && style.cssProperties || []).filter((p) => names.has(p.name) && p.value && !p.disabled && p.parsedOk !== false && (/^border/.test(p.name) && !/color$/.test(p.name) ? HAS_COLOUR.test(p.value) : true)).pop();
        let src = { kind: 'untraced' };
        for (let depth = 0; depth < levels.length; depth += 1) {
          const L = levels[depth];
          const inl = pick(L.inline) || pick(L.attr);
          let rule = null;
          for (const m of L.rules) { const d = pick(m.rule.style); if (d) rule = { m, d }; }
          if (inl) {
            const f = await page.evaluate(({ i, depth: dd }) => {
              let el = window.__hueEls[i]; for (let d = 0; d < dd && el; d += 1) el = el.parentElement;
              if (!el) return null;
              const k = Object.keys(el).find((x) => x.startsWith('__reactFiber$')); const fb = k ? el[k] : null;
              return fb ? { stack: fb._debugStack ? String(fb._debugStack.stack || '') : '', owner: fb._debugOwner && fb._debugOwner.type ? (fb._debugOwner.type.displayName || fb._debugOwner.type.name || '') : '' } : null;
            }, { i: u.e, depth }).catch(() => null);
            src = { kind: 'inline', value: inl.value, depth };
            const fr = f && /(https?:\/\/127\.0\.0\.1:\d+\/src\/[^\s)]+?):(\d+):(\d+)/.exec(f.stack.split('\n').filter((x) => /\/src\//.test(x) && !/node_modules/.test(x))[0] || '');
            if (fr) {
              const pos = await originalOf(tree, fr[1], Number(fr[2]), Number(fr[3]));
              const near = propNear(tree, pos.file, pos.line, u.k);
              Object.assign(src, { file: pos.file, line: near ? near.line : pos.line, element: pos.line, set: near ? near.value : null, owner: f.owner });
            }
            break;
          }
          if (rule) {
            const h = sheets.get(rule.m.rule.styleSheetId);
            if (rule.m.rule.origin === 'user-agent') src = { kind: 'browser', value: rule.d.value, selector: rule.m.rule.selectorList.text.slice(0, 80), depth };
            else {
              const id = await devId(h);
              const file = id ? relative(tree, id.replace(/^https?:\/\/[^/]+\//, '/').replace(/^\/@fs/, '').replace(/\?.*$/, '')).replace(/^\.\.\/.*$/, id) : '';
              src = { kind: 'css', value: rule.d.value, selector: rule.m.rule.selectorList.text.slice(0, 120), file, line: rule.d.range ? rule.d.range.startLine + 1 : (rule.m.rule.style.range ? rule.m.rule.style.range.startLine + 1 : null), depth };
            }
            break;
          }
        }
        if (src.kind === 'untraced' && /^border|^hr/.test(u.k)) src = { kind: 'currentcolor', value: 'the text colour (no border colour is set)' };
        if (src.kind === 'untraced' && u.k === 'text') src = { kind: 'default', value: 'the document default' };
        sources[ui] = src;
      }
      await cdp.detach().catch(() => {});
      return { hues: hu, sources };
    });
  } finally { await servers.e2e.close(); await servers.configured.close(); }
}

// ── agree-hues: the tool's own check that two takes found the same uses ──

const hueSig = (j) => (j.hues ? j.hues.uses.map((u) => `${j.hues.els[u.e].tag}|${u.k}|${u.c}|${u.m}`) : []);
function agreeHues(a, b) {
  const A = readRun(a); const B = readRun(b);
  let diffs = 0;
  for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) {
    if (!A[k] || !B[k]) { log(`${k}: only in ${A[k] ? 'A' : 'B'}`); diffs += 1; continue; }
    const x = hueSig(A[k]); const y = hueSig(B[k]);
    const ma = JSON.stringify(A[k].hues && A[k].hues.mainAction); const mb = JSON.stringify(B[k].hues && B[k].hues.mainAction);
    if (x.join('\n') !== y.join('\n') || ma !== mb) { diffs += 1; const ys = new Set(y); const xs = new Set(x); log(`${k}: ${x.length} vs ${y.length} uses; first only-A: ${x.find((s) => !ys.has(s)) || '-'}; first only-B: ${y.find((s) => !xs.has(s)) || '-'}${ma !== mb ? `; main action ${ma} vs ${mb}` : ''}`); }
  }
  log(diffs ? `${diffs} page-widths differ` : `agree-hues: ${Object.keys(A).length} page-widths, every use equal`);
  return diffs ? 1 : 0;
}

// ── hues: the tables ──

const ROADMAP_COLOUR = 'ours, 9 text colours on the median page; 19 on the landing, 15 on Advanced, 24 to 28 on the two frames; class 1 alone, 7 (5 to 14); weighted 7; all alike 5.5 (roadmap 3.1, Colour, lines 364-367)';
async function hues(runDir, o) {
  const tree = resolve(o.tree || '.');
  const tokens = await tokenMap(tree);
  const R = readRun(runDir); const T = o.trace ? readRun(o.trace) : {};
  for (const j of [...Object.values(R), ...Object.values(T)]) if (j.hues) nameUses(j.hues, tokens);
  // The dev server adds one control of its own to every page, a "flags" button (gold, 5 uses): not in
  // the production build, so it is set aside from the trace here (as part 1 set it aside).
  for (const j of Object.values(T)) if (j.hues) { const src = j.sources || {}; const keep = []; const ns = {}; j.hues.uses.forEach((u, ui) => { const e = j.hues.els[u.e]; if (e.tag === 'button' && e.text === 'flags') return; if (src[ui]) ns[keep.length] = src[ui]; keep.push(u); }); j.hues.uses = keep; j.sources = ns; }
  const order = (x, y) => (R[x].id === R[y].id ? R[y].width - R[x].width : PAGES.findIndex((p) => p.id === R[x].id) - PAGES.findIndex((p) => p.id === R[y].id));
  const keys = Object.keys(R).filter((k) => R[k].hues).sort(order);
  const ids = [...new Set(keys.map((k) => R[k].id))];
  const off = (u) => RULED[u.fam] && !RULED[u.fam].includes(u.m);
  const L = []; const fmt = (n) => (n ? String(n) : '·');
  const esc = (x) => String(x).replace(/\|/g, '\\|');
  const roleOf = (k) => (/^border|^hr/.test(k) ? 'border' : k);
  L.push('# HUES: what each hue is used to mean (REBUILD-GUARD 5, part 2 of the census)', '');
  L.push(`Written by \`tools/census.mjs hues\` from run \`${relative(process.cwd(), runDir)}\`${o.trace ? ` and trace \`${relative(process.cwd(), o.trace)}\`` : ''}. Do not edit by hand above the line "NOTES". The rule: \`STATE.md\` (this seat's reading of \`../rebuild-census/STATE.md\` part 2, with the chair's ruling). A USE is one colour on one element in one role (a run's text; each border side; a fill; and, the two additions the chair may strike, a gradient's stops and an svg shape's fill or stroke). Families by the token's name, else by OKLCH hue. THE ONE MEANING (item 7): gold, the main action; reds (oxblood), structure or danger; slate, the AI register; purple, paid or launch; green, success. Left out: ${Object.keys(LEFT_OUT).map((k) => `\`${k}\``).join(', ')} (the dossier, a shared settlement, Admin; as part 1).`, '');

  // ── (c) FIRST: the table a builder works from ──
  if (o.trace) {
    const tk = Object.keys(T).filter((k) => T[k].hues);
    const sites = new Map(); let untraced = 0; let total = 0;
    const siteOf = (s) => (s.kind === 'inline' ? `${s.file || '?'}:${s.line || '?'}${s.set ? ` \`${s.set}\`` : ` (element; through a style object, \`${s.value}\`)`}`
      : s.kind === 'css' ? `${s.file}:${s.line} \`${s.selector}\``
        : s.kind === 'browser' ? `the browser's own \`${s.selector}\`` : s.kind === 'currentcolor' ? 'currentColor (a border with no colour of its own: the text colour)' : s.kind === 'default' ? 'the document default' : 'UNTRACED');
    for (const k of tk) {
      const t = T[k];
      t.hues.uses.forEach((u, ui) => {
        if (!off(u)) return;
        total += 1;
        const s = (t.sources || {})[ui] || { kind: 'untraced' };
        if (s.kind === 'untraced') untraced += 1;
        const site = siteOf(s);
        if (!sites.has(site)) sites.set(site, { n: 0, fam: {}, tok: {}, m: {}, role: {}, pages: new Set(), dossier: isDossierFile(s.file), file: s.file || `(${s.kind})` });
        const e = sites.get(site); e.n += 1; e.pages.add(t.id);
        for (const [f, v] of [['fam', u.fam], ['tok', u.tok || u.key], ['m', u.m], ['role', roleOf(u.k)]]) e[f][v] = (e[f][v] || 0) + 1;
      });
    }
    const list = [...sites.entries()].sort((a, b) => b[1].n - a[1].n);
    const top = (obj, n = 3) => Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, n).map(([x, v]) => `${x} ${v}`).join(', ');
    L.push('## (c) BY SOURCE: every use of a ruled hue whose meaning by the rule is not that hue\'s one meaning (1440)', '');
    L.push(`From the trace (dev servers, the same pages and states, 1440 only). ${total} such uses on ${tk.length} pages, at ${list.length} source sites; untraced: ${untraced}. Each row: where the colour is set (\`inline\`: the line of the property in the element's style, or the element's line when it comes through a style object; a CSS rule by its sheet and line; \`currentColor\`: a border that takes the text colour), the family, today's token or literal, the meanings the rule gives it, the role, the count, the pages. A source in the dossier's own directories is marked and is outside the count's pages by construction (it prints here inside a page that is counted).`, '');
    L.push('| # | where the colour is set | family | token or literal | meaning by the rule | role | uses | pages |', '|---|---|---|---|---|---|---|---|');
    list.forEach(([site, e], i) => L.push(`| ${i + 1} | ${esc(site)}${e.dossier ? ' (DOSSIER)' : ''} | ${top(e.fam)} | ${esc(top(e.tok))} | ${top(e.m, 4)} | ${top(e.role)} | ${e.n} | ${[...e.pages].slice(0, 5).join(', ')}${e.pages.size > 5 ? ` and ${e.pages.size - 5} more` : ''} |`));
    L.push('');
    // by file
    const files = new Map(); for (const [, e] of list) files.set(e.file, (files.get(e.file) || 0) + e.n);
    L.push('By file (the same uses):', '', '| file | uses |', '|---|---|');
    for (const [f, n] of [...files.entries()].sort((a, b) => b[1] - a[1])) L.push(`| ${esc(f)} | ${n} |`);
    L.push('');
    // trace beside production
    const agreeRows = tk.map((k) => [k, R[k] ? R[k].hues.uses.filter(off).length : null, T[k].hues.uses.filter(off).length]);
    const diff = agreeRows.filter(([, a, b]) => a !== b);
    L.push(`The trace beside the production run, uses outside the one meaning at 1440: ${agreeRows.length - diff.length} of ${agreeRows.length} pages equal (the dev server's own "flags" button set aside).${diff.length ? ` Differing: ${diff.map(([k, a, b]) => `${k} ${a} vs ${b}`).join('; ')}.` : ''}`, '');
  }

  // ── (a) per page ──
  L.push('## (a) Each page: different text colours, uses, and the main action the rule took', '', `Text colours: the different colours of every visible run (any family, neutral included; alpha kept). The roadmap: ${ROADMAP_COLOUR}. "outside": uses of a ruled family (gold, reds, green, purple, slate) not in its one meaning. "unruled": uses in blue, lavender, pink, amber. The main action: the label of the control the rule took (the largest filled control in <main>, or in an open dialog); two where two tie.`, '');
  L.push('| page | text colours 1440 | 390 | uses 1440 | hued | outside | unruled | the main action at 1440 | at 390 |', '|---|---|---|---|---|---|---|---|---|');
  const tc = [];
  const ma = (j) => (j && j.hues.mainAction.length ? j.hues.mainAction.map((x) => `"${esc(x.label || `(${x.tag}, no text)`)}"${x.scope === 'dialog' ? ' (dialog)' : ''}`).join(' and ') : 'none');
  for (const id of ids) {
    const d = R[`${id}@1440`]; const m = R[`${id}@390`];
    const n = (j) => (j ? new Set(j.hues.uses.filter((u) => u.k === 'text').map((u) => u.key)).size : 0);
    const du = d ? d.hues.uses : [];
    tc.push(n(d));
    L.push(`| ${id} | ${n(d)} | ${n(m)} | ${du.length} | ${du.filter((u) => u.fam !== 'neutral').length} | ${fmt(du.filter(off).length)} | ${fmt(du.filter((u) => ['blue', 'lavender', 'pink', 'amber'].includes(u.fam)).length)} | ${ma(d)} | ${ma(m)} |`);
  }
  const s = [...tc].sort((x, y) => x - y);
  L.push('', `At 1440: ${s[0]} to ${s[s.length - 1]} text colours a page, median ${s[Math.floor(s.length / 2)]} (${s.length} pages). Most: ${ids.map((id, i) => [id, tc[i]]).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([id, v]) => `${id} ${v}`).join('; ')}.`, '');

  // ── (b) each family, every meaning ──
  L.push('## (b) Each family: every meaning it carries today, with counts', '', 'Uses on every page counted together; each cell: uses at 1440 / at 390, and (in brackets) pages at 1440 where it occurs. The cell in **bold** is the family\'s one meaning by item 7.', '');
  const fams = HUE_ORDER.filter((f) => f !== 'unparsed');
  L.push(`| family | ${MEANINGS.map((m) => MEANING_NAME[m]).join(' | ')} | all | in its one meaning |`, `|---|${MEANINGS.map(() => '---|').join('')}---|---|`);
  const cell = {}; const pages = {};
  for (const k of keys) { const j = R[k]; for (const u of j.hues.uses) { const c = `${u.fam}|${u.m}|${j.width}`; cell[c] = (cell[c] || 0) + 1; if (j.width === 1440) { pages[`${u.fam}|${u.m}`] = pages[`${u.fam}|${u.m}`] || new Set(); pages[`${u.fam}|${u.m}`].add(j.id); } } }
  const famTot = {};
  for (const f of fams) {
    const row = MEANINGS.map((m) => { const a = cell[`${f}|${m}|1440`] || 0; const b = cell[`${f}|${m}|390`] || 0; const txt = a || b ? `${a} / ${b} (${pages[`${f}|${m}`] ? pages[`${f}|${m}`].size : 0})` : '·'; return RULED[f] && RULED[f].includes(m) ? `**${txt}**` : txt; });
    const all = MEANINGS.reduce((acc, m) => acc + (cell[`${f}|${m}|1440`] || 0), 0);
    const inOne = RULED[f] ? RULED[f].reduce((acc, m) => acc + (cell[`${f}|${m}|1440`] || 0), 0) : null;
    famTot[f] = { all, inOne };
    L.push(`| ${f} | ${row.join(' | ')} | ${all} | ${inOne === null ? (f === 'neutral' ? 'not ruled' : 'none (no meaning under item 7)') : `${inOne} (${all ? Math.round((100 * inOne) / all) : 0}%)`} |`);
  }
  L.push('');
  L.push('The same at 1440, by role (text, border, fill, and the two additions):', '', `| family | ${['text', 'border', 'fill', 'gradient', 'svg'].join(' | ')} |`, '|---|---|---|---|---|---|');
  for (const f of fams) { const c = {}; for (const k of keys) if (R[k].width === 1440) for (const u of R[k].hues.uses) if (u.fam === f) c[roleOf(u.k)] = (c[roleOf(u.k)] || 0) + 1; L.push(`| ${f} | ${['text', 'border', 'fill', 'gradient', 'svg'].map((r) => fmt(c[r])).join(' | ')} |`); }
  L.push('');
  L.push('Each family\'s tokens and literals at 1440 (the ten most used):', '', '| family | tokens and literals, uses |', '|---|---|');
  for (const f of fams.filter((x) => x !== 'neutral')) { const c = {}; for (const k of keys) if (R[k].width === 1440) for (const u of R[k].hues.uses) if (u.fam === f) c[u.tok || u.key] = (c[u.tok || u.key] || 0) + 1; L.push(`| ${f} | ${esc(Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([t, v]) => `\`${t}\` ${v}`).join(', '))} |`); }
  L.push('');

  // ── (d) the families item 7 has no meaning for: every use, by source ──
  if (o.trace) {
    L.push('## (d) Blue, lavender, pink and amber today (1440, by source)', '', 'Item 7 gives these families no meaning; the roadmap (371) says lavender, light blue, pink and the browser\'s own blue leave. Every use at 1440, by the line that sets it. The rule sets alpha aside, so the roadmap\'s lavender (the violet `#7C3AED` at 6 to 25 per cent) falls in PURPLE by hue; its uses are listed here too, under its own name, and are also counted as purple in (b) and (c). The roadmap\'s own list, and where the sliders\' hues and the tier names\' inks stand, follow under NOTES.', '');
    const sites = new Map();
    for (const k of Object.keys(T).filter((x) => T[x].hues)) {
      const t = T[k];
      t.hues.uses.forEach((u, ui) => {
        const violet = /^#7c3aed/.test(u.key);
        if (!['blue', 'lavender', 'pink', 'amber'].includes(u.fam) && !violet) return;
        const fam = violet ? 'violet #7C3AED (purple by hue)' : u.fam;
        const sx = (t.sources || {})[ui] || { kind: 'untraced' };
        const site = sx.kind === 'inline' ? `${sx.file || '?'}:${sx.line || '?'}${sx.set ? ` \`${sx.set}\`` : ' (element)'}` : sx.kind === 'css' ? `${sx.file}:${sx.line} \`${sx.selector}\`` : sx.kind === 'browser' ? `the browser's own \`${sx.selector}\`` : sx.kind;
        const key = `${fam}|${site}`;
        if (!sites.has(key)) sites.set(key, { fam, site, n: 0, tok: {}, m: {}, pages: new Set() });
        const e = sites.get(key); e.n += 1; e.pages.add(t.id); e.tok[u.tok || u.key] = (e.tok[u.tok || u.key] || 0) + 1; e.m[u.m] = (e.m[u.m] || 0) + 1;
      });
    }
    const top = (obj, n = 3) => Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, n).map(([x, v]) => `${x} ${v}`).join(', ');
    L.push('| family | where the colour is set | token or literal | meaning by the rule | uses | pages |', '|---|---|---|---|---|---|');
    for (const e of [...sites.values()].sort((a, b) => (a.fam === b.fam ? b.n - a.n : HUE_ORDER.indexOf(a.fam) - HUE_ORDER.indexOf(b.fam)))) L.push(`| ${e.fam} | ${esc(e.site)} | ${esc(top(e.tok))} | ${top(e.m, 4)} | ${e.n} | ${[...e.pages].slice(0, 5).join(', ')}${e.pages.size > 5 ? ` and ${e.pages.size - 5} more` : ''} |`);
    L.push('');
  }
  L.push('---', '', 'NOTES', '');
  for (const f of (o.append ? String(o.append).split(',') : [])) L.push(readFileSync(f, 'utf8'), '');
  writeFileSync(o.md, L.join('\n'));
  log(`wrote ${o.md}`);
  const summary = {};
  for (const f of Object.keys(RULED)) summary[f] = famTot[f];
  log(JSON.stringify(summary));
  return 0;
}

function parseArgs(argv) {
  const a = { _: [] };
  for (let i = 0; i < argv.length; i += 1) { if (argv[i].startsWith('--')) { const k = argv[i].slice(2); const v = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true; a[k] = v; } else a._.push(argv[i]); }
  return a;
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const a = parseArgs(process.argv.slice(2));
  try {
    const cmd = a._[0];
    if (cmd === 'take') process.exitCode = await take(a);
    else if (cmd === 'trace') process.exitCode = await trace(a);
    else if (cmd === 'agree') process.exitCode = agree(a._[1], a._[2]);
    else if (cmd === 'sizes') process.exitCode = sizes(a._[1], a);
    else if (cmd === 'hue-trace') process.exitCode = await hueTrace(a);
    else if (cmd === 'agree-hues') process.exitCode = agreeHues(a._[1], a._[2]);
    else if (cmd === 'hues') process.exitCode = await hues(a._[1], a);
    else { log('usage: census.mjs take|trace|agree|sizes (see the header)'); process.exitCode = 2; }
  } catch (e) { log(e.stack || String(e)); process.exitCode = 2; }
}
