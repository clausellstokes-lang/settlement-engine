#!/usr/bin/env node
/**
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

/**
 * THE READING PAGES (T-38 (2)): on these, every paragraph and list item of the page's body is reading
 * text, whatever its length. A listed set, by page id (STATE.md, "the wave-2 classes"); the chair's T-41
 * (2026-12-08) ruled the list: a Compendium entry is NOT a reading page (its text is working text).
 */
export const READING_PAGES = new Set(['about', 'guide', 'roadmap', 'founders', 'first-hundred', 'terms', 'refunds', 'privacy', 'covenant', 'bounty']);

/**
 * THE WORKING PAGES (the chair's T-41, 2026-12-08): a page where a visitor works. On these, every
 * paragraph, list item and definition of the body is WORKING text (floor 14), whatever its length.
 */
export const WORKING_PAGES = new Set(['compendium-entry']);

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
export function collectRuns(opts = {}) {
  const readingPage = !!(opts && opts.reading);
  const workingPage = !!(opts && opts.working);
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
  // WAVE 2's marks (T-38 (4)): a badge, a chip, a tag, a count, an eyebrow over a heading, a column's head,
  // a keyboard hint, a date stamp. Told apart by element, by a word of the class name, by the place
  // before a heading, or by the shape of a chip; see STATE.md, "the wave-2 classes".
  const MARK_WORDS = new Set(['badge', 'chip', 'chips', 'pill', 'tag', 'tags', 'stamp', 'eyebrow', 'kicker', 'count', 'counter', 'kbd', 'rubric']);
  const classWords = (e) => (typeof e.className === 'string' ? e.className : '').split(/\s+/).flatMap((t) => t.split(/[-_]+|(?=[A-Z])/)).map((w) => w.toLowerCase());
  const HEAD = 'h1,h2,h3,h4,h5,h6,[role=heading]';
  const DATE = /^((updated|last updated|effective|posted|published)\b.{0,24})?((\d{1,2}\s+)?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2},?\s+)?\d{4}|\d{4}-\d{2}-\d{2})$/i;
  const isMark = (el, text) => {
    if (el.closest('kbd,time,th,[role=columnheader]')) return true;
    if (text.length <= 32 && DATE.test(text)) return true;
    for (let e = el, d = 0; e && e !== main && d < 4; e = e.parentElement, d += 1) if (classWords(e).some((w) => MARK_WORDS.has(w))) return true;
    if (text.length <= 40) {
      const b = blockOf(el);
      const n = b && b.nextElementSibling;
      if (n && (n.matches(HEAD) || (n.firstElementChild && n.firstElementChild.matches(HEAD)))) return true;
    }
    if (text.length <= 24) {
      for (let e = el, d = 0; e && d < 2; e = e.parentElement, d += 1) {
        const s = cs(e);
        if (!/^inline/.test(s.display)) break;
        const filled = s.backgroundColor && !/rgba\(0, 0, 0, 0\)|transparent/.test(s.backgroundColor);
        const ruled = parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== 'none';
        if (filled || ruled) return true;
      }
    }
    return false;
  };
  // A row of a list drawn without list markup: the run sits in one of three or more siblings of
  // one tag and one class name, within four levels of it (T-38 (1)).
  const isRow = (el) => {
    for (let e = el, d = 0; e && e !== main && d < 4; e = e.parentElement, d += 1) {
      const par = e.parentElement;
      if (!par) break;
      const k = typeof e.className === 'string' ? e.className : '';
      let same = 0;
      for (const c of par.children) if (c.tagName === e.tagName && (typeof c.className === 'string' ? c.className : '') === k) same += 1;
      if (same >= 3) return true;
    }
    return false;
  };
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
    // ── WAVE 2 (the chair's T-38, 2026-12-08): the marks a reader only glances at ──
    if (isMark(el, text)) return 'mark';
    // On a reading page every paragraph and list item of the body is reading text, whatever its length.
    if (readingPage && inMain && el.closest('p,li,[role=listitem],dd,blockquote,figcaption')) return 'reading';
    // On a working page (T-41) every paragraph, list item and definition of the body is working text,
    // and so is a run in a block of 80 characters or more.
    if (workingPage && inMain && (el.closest('p,li,[role=listitem],dd,dt,blockquote,figcaption') || collapse(blockOf(el).innerText).length >= 80)) return 'working';
    if (el.closest('[role=tab],[role=menuitem],[role=menuitemradio],[role=menuitemcheckbox],[role=option],option,label,legend,td,[role=cell],[role=gridcell],[role=row],dt,form,fieldset')) return 'working';
    for (let e = el; e && e !== document.body; e = e.parentElement) if (e.id && described.has(e.id)) return 'working';
    // The rows of a list or a table that a person reads are working text, with list markup or without.
    if (el.closest('li,[role=listitem],dd')) return 'working';
    if (el.closest('p,blockquote,figcaption')) return 'reading';
    if (collapse(blockOf(el).innerText).length >= 80) return 'reading';
    if (inMain && isRow(el)) return 'working';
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

export async function runPages(o, servers, tree, onPage) {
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
        const runs = await page.evaluate(collectRuns, { reading: READING_PAGES.has(p.id), working: WORKING_PAGES.has(p.id) });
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

export async function take(o) {
  const work = resolve(o.work);
  const info = JSON.parse(readFileSync(join(work, 'build.json'), 'utf8'));
  const servers = { e2e: await serve(join(work, 'e2e')), configured: await serve(join(work, 'configured')) };
  try { return await runPages(o, servers, info.tree); } finally { await servers.e2e.close(); await servers.configured.close(); }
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

export async function trace(o) {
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

export function readRun(dir) {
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
    else { log('usage: census.mjs take|trace|agree|sizes (see the header)'); process.exitCode = 2; }
  } catch (e) { log(e.stack || String(e)); process.exitCode = 2; }
}
