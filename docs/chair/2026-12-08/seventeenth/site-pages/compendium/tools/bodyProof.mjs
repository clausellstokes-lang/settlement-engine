#!/usr/bin/env node
// bodyProof.mjs: THE RE-CAST PROOF (SITE-PAGE COMPENDIUM 7, the chair's ruling (A) of 2026-12-08). A section or entry
// page NOT YET REBUILT differs from its base only by the ground and the common frame: its body's words, its body's
// elements and what each control in it does are the base's. Base beside tip, one tool, at each width.
//
//   node bodyProof.mjs --base <work dir> --tip <work dir> --tip-tree <checkout> --out <dir>
//        [--pages economy,arch-arcane-academy,...] [--widths 1440,390] [--chromium /opt/pw-browsers/chromium]
//        [--plant-base <css>] [--plant-tip <css>]   (a stylesheet added on that side after the page rests: the plants)
//
// <work dir> is a `proofPages.mjs build` folder; its `e2e/` build is served as proofPages.mjs serves it, and each page
// is stilled as proofPages.mjs stills it (e2e/support/pageProof.js: fixed clock, seeded random, reduced motion, faces
// awaited, brought to rest). THE BODY is the section's content root, `[data-compendium-filter-root]`, the same element
// at the base and at the tip (src/components/CompendiumPanel.jsx renders `renderTab()` inside it on both trees).
//
// For each page and width, base beside tip, it writes `<out>/<page>@<w>.json` and one row of `<out>/report.md`:
//  (i)   THE WORDS: the body's textContent and innerText equal; the page's printed text (pageProof.readPrintedText)
//        diffed by line, each added or removed line named.
//  (ii)  THE ELEMENTS: the body's tree in document order, each element as tag, class, role, accessible name, href and
//        every attribute but `class` (ids, aria-*, data-*, type, tabindex, inline style...); paired in order; each
//        difference named (an LCS over the signatures when the trees differ in length).
//  (iii) THE DRAWING: for every body element its computed font-size, line-height, color, background-color and box
//        width; per property how many differ; each kind of difference (property, base value, tip value) with the rule
//        that makes it on each tree (CDP CSS.getMatchedStylesForNode: the winning declaration on the element, else on
//        the nearest ancestor that declares it; its selector and the source sheet under src/ that holds that
//        selector). A box width that moved is laid to the nearest ancestor of the body whose max-width or width is set
//        by a rule. For every element with its own text: its colour over the ground it stands on (the first opaque
//        background up the tree, alpha composed, an ancestor's drawn ::before over its own), contrast at the base and at
//        the tip; the lowest of the texts whose colour or ground moved, and the lowest of all. THE RULE (the chair,
//        2026-12-09): a text at or above 4.5 at the base and under it at the tip is a STOP; a text under 4.5 at both
//        is LISTED (`contrast.debt`, its section's rebuild cures it), not a STOP.
//  (iv)  THE CONTROLS: every a[href], button, input, select, textarea, summary and [role=button|tab|link] of the body,
//        with its name and destination; counts, names, destinations equal; each fold (aria-expanded, or a <details>)
//        clicked at the tip and at the base and read open (aria-expanded "true" or details[open]) with its content
//        drawn (a box over 0 px where aria-controls names one).
// Exit 0 when every page holds (only ground and frame), 1 when a row is a STOP (named in the report), 2 on a fault.
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bringToRest, loadEverything, prepare, readPrintedText, settle } from '../../../../../../../e2e/support/pageProof.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../../../../../../..');
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const NINE = ['economy', 'powers', 'magic-and-religion', 'stress', 'calamity', 'neighbours', 'operations', 'living-world', 'a-z'];
const FIFTEEN = ['arcane-arcane-criminal-ecosystem', 'arch-arcane-academy', 'calamity-fire', 'econ-coherence-check', 'ladder-capture',
  'living-advance-time', 'op-addforest', 'rel-allied', 'route-crossroads', 'stress-famine', 'system-calamity',
  'threat-active-frontier', 'tier-city', 'tier-village', 'xset-bidirectional-cascade'];
const pagesArg = arg('pages', [...NINE, ...FIFTEEN].join(','));
const PAGES = pagesArg.split(',').filter(Boolean);
const WIDTHS = String(arg('widths', '1440,390')).split(',').map(Number);
const OUT = resolve(arg('out', 'body-proof')); mkdirSync(OUT, { recursive: true });
const TIP_TREE = resolve(arg('tip-tree', ROOT));
const PROPS = ['fontSize', 'lineHeight', 'color', 'backgroundColor', 'width'];
// What moves a text box's width when its container did not: the text's own drawing (read as causes, not in the count).
const CAUSES = ['fontFamily', 'fontWeight', 'letterSpacing', 'textTransform', 'fontStyle', 'fontSize'];
const CSS_NAME = { fontSize: 'font-size', lineHeight: 'line-height', color: 'color', backgroundColor: 'background-color', fontFamily: 'font-family', fontWeight: 'font-weight', letterSpacing: 'letter-spacing', textTransform: 'text-transform', fontStyle: 'font-style' };
const SHORTHAND = { 'padding-left': ['padding'], 'max-width': [], width: [], 'font-size': ['font'], 'line-height': ['font'], 'font-family': ['font'], 'font-weight': ['font'], 'font-style': ['font'], 'background-color': ['background'], color: [] };

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon' };
function serve(dist) { // as proofPages.mjs serves a build (vercel.json's rules)
  const server = createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = null;
    for (const t of [p, `${p}.html`, join(p, 'index.html')]) { const a = join(dist, t); if (a.startsWith(dist) && existsSync(a) && statSync(a).isFile()) { file = a; break; } }
    if (!file) { if (extname(p)) { res.writeHead(404); res.end(); return; } file = join(dist, 'index.html'); }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    createReadStream(file).pipe(res);
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${server.address().port}`, close: () => new Promise((c) => server.close(c)) })));
}

// The selectors of every stylesheet under the tip's src/, normalised, to name the sheet a winning rule comes from.
const norm = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*([>+~,])\s*/g, '$1').replace(/\s+/g, ' ').replace(/::?(before|after)/g, '').trim();
const SHEETS = new Map();
(function index(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) index(p);
    else if (f.endsWith('.css')) {
      const src = readFileSync(p, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
      for (const m of src.matchAll(/([^{}@;]+)\{/g)) for (const sel of m[1].split(',')) {
        const k = norm(sel); if (k && !SHEETS.has(k)) SHEETS.set(k, p.slice(TIP_TREE.length + 1));
      }
    }
  }
})(join(TIP_TREE, 'src'));
const sheetOf = (selector) => {
  if (!selector) return null;
  const hits = selector.split(',').map((s) => SHEETS.get(norm(s))).filter(Boolean);
  return hits[0] || null;
};

// ── in the page ──
function measureBody() {
  const root = document.querySelector('[data-compendium-filter-root]');
  if (!root) return { missing: true };
  const els = [root, ...root.querySelectorAll('*')];
  const rgba = (s) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return [0, 0, 0, 0]; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [v[0], v[1], v[2], v.length > 3 ? v[3] : 1]; };
  const over = (top, under) => { const a = top[3]; return [0, 1, 2].map((i) => top[i] * a + under[i] * (1 - a)).concat(1); };
  const ground = (el) => { // the colour the element stands on: backgrounds composed from the top of the tree down;
    // an ancestor's drawn ::before (the wash's paper is main::before) is composed over that ancestor's own background
    // (COMPENDIUM 8: without it the reading took the painted wrapper's own 247,240,228, which the paper covers).
    const chain = [];
    for (let e = el; e; e = e.parentElement) {
      const pb = getComputedStyle(e, '::before');
      if (e !== el && pb.content !== 'none' && pb.display !== 'none') chain.push(rgba(pb.backgroundColor));
      chain.push(rgba(getComputedStyle(e).backgroundColor));
    }
    let g = [255, 255, 255, 1];
    for (const c of chain.reverse()) g = c[3] > 0 ? over(c, g) : g;
    return g;
  };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const name = (el) => {
    const l = el.getAttribute('aria-label'); if (l) return l.trim();
    const lb = el.getAttribute('aria-labelledby'); if (lb) return lb.split(' ').map((i) => document.getElementById(i)?.textContent || '').join(' ').replace(/\s+/g, ' ').trim();
    if (/^(A|BUTTON|SUMMARY)$/.test(el.tagName) || el.getAttribute('role')) return (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 120);
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return el.getAttribute('placeholder') || el.name || '';
    return '';
  };
  const rows = els.map((el, i) => {
    const cs = getComputedStyle(el);
    const attrs = {}; for (const a of el.attributes) if (a.name !== 'class' && a.name !== 'data-bp-i') attrs[a.name] = a.value;
    const own = Array.from(el.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').replace(/\s+/g, ' ').trim();
    const r = el.getBoundingClientRect();
    const row = { i, depth: (() => { let d = 0; for (let e = el; e !== root; e = e.parentElement) d++; return d; })(), tag: el.tagName.toLowerCase(), cls: el.getAttribute('class') || '',
      role: el.getAttribute('role') || '', name: name(el), href: el.getAttribute('href') || '', attrs, own,
      fontSize: cs.fontSize, lineHeight: cs.lineHeight, color: cs.color, backgroundColor: cs.backgroundColor, width: String(Math.round(r.width * 10) / 10),
      fontFamily: cs.fontFamily, fontWeight: cs.fontWeight, letterSpacing: cs.letterSpacing, textTransform: cs.textTransform, fontStyle: cs.fontStyle,
      drawn: r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' };
    if (own) { const g = ground(el); const c = over(rgba(cs.color), g); row.ground = g.slice(0, 3).map(Math.round).join(','); row.contrast = Math.round(ratio(c, g) * 100) / 100; }
    el.setAttribute('data-bp-i', String(i));
    return row;
  });
  const chain = []; for (let e = root; e && e !== document.documentElement; e = e.parentElement) { const cs = getComputedStyle(e); chain.push({ tag: e.tagName.toLowerCase(), cls: (e.getAttribute('class') || '').slice(0, 60), width: Math.round(e.getBoundingClientRect().width * 10) / 10, content: Math.round((e.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) * 10) / 10, maxWidth: cs.maxWidth, pad: `${cs.paddingLeft} ${cs.paddingRight}` }); if (!e.hasAttribute('data-bp-a')) e.setAttribute('data-bp-a', String(chain.length - 1)); }
  return { rows, chain, textContent: root.textContent.replace(/\s+/g, ' ').trim(), innerText: root.innerText.replace(/\s+/g, ' ').trim() };
}

const CONTROL = (r) => /^(a|button|input|select|textarea|summary)$/.test(r.tag) || /^(button|tab|link|switch|checkbox)$/.test(r.role);
const FOLD = (r) => r.attrs['aria-expanded'] !== undefined || r.tag === 'summary';

async function openFolds(page, rows) {
  const folds = rows.filter((r) => CONTROL(r) && FOLD(r));
  const out = [];
  for (const f of folds) {
    const res = await page.evaluate(async (i) => {
      const el = document.querySelector(`[data-bp-i="${i}"]`); if (!el) return { gone: true };
      const before = el.tagName === 'SUMMARY' ? String(el.parentElement.open) : el.getAttribute('aria-expanded');
      if (before === 'true') return { already: true, open: true };
      el.scrollIntoView({ block: 'center' }); el.click();
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const now = el.tagName === 'SUMMARY' ? String(el.parentElement.open) : el.getAttribute('aria-expanded');
      const ctl = el.getAttribute('aria-controls'); const c = ctl && document.getElementById(ctl);
      const box = c ? c.getBoundingClientRect() : null;
      return { open: now === 'true', drawn: c ? box.width > 0 && box.height > 0 : null };
    }, f.i);
    out.push({ i: f.i, name: f.name, ...res });
  }
  return out;
}

// The winning declaration of a property for a node (CDP), the node itself first, then its ancestors (inherited).
function winner(m, prop) {
  const decl = (style) => (style?.cssProperties || []).filter((p) => p.name === prop || (SHORTHAND[prop] || []).includes(p.name)).filter((p) => p.disabled !== true && p.parsedOk !== false);
  const pick = (rules, inline) => {
    let best = null;
    for (const r of rules || []) for (const d of decl(r.rule.style)) if (!best || d.important || !best.d.important) best = { d, sel: r.rule.selectorList.text, origin: r.rule.origin };
    for (const d of decl(inline)) if (!best || d.important || !best.d.important) best = { d, sel: '(inline style)', origin: 'inline' };
    return best;
  };
  const own = pick(m.matchedCSSRules, m.inlineStyle);
  if (own) return { from: 'element', ...own };
  if (prop === 'background-color') return null; // not inherited: no rule = transparent
  for (const [k, inh] of (m.inherited || []).entries()) { const w = pick(inh.matchedCSSRules, inh.inlineStyle); if (w) return { from: `ancestor ${k + 1}`, ...w }; }
  return null;
}
async function ruleFor(cdp, docId, sel, prop) {
  const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: docId, selector: sel });
  if (!nodeId) return null;
  const m = await cdp.send('CSS.getMatchedStylesForNode', { nodeId });
  const w = winner(m, prop);
  return w ? { selector: w.sel, value: w.d.value + (w.d.important ? ' !important' : ''), origin: w.origin, from: w.from, sheet: w.origin === 'regular' ? sheetOf(w.sel) : w.origin } : { selector: null, note: 'no rule: initial or inherited from outside the matched chain' };
}

async function takeOne(browser, base, slug, w, side) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'UTC', reducedMotion: 'reduce', isMobile: w < 600, hasTouch: w < 600 });
  const page = await ctx.newPage();
  const p = { id: `body-${slug}`, path: `/compendium/${slug}`, who: 'anon', server: 'e2e' };
  await prepare(page, p, null, `${p.id}@${w}`);
  await page.goto(base + p.path, { waitUntil: 'load', timeout: 45000 });
  await settle(page); await loadEverything(page); await settle(page); await bringToRest(page); await settle(page);
  const plant = side === 'base' ? arg('plant-base') : arg('plant-tip'); // the proof that the contrast rule bites
  if (plant) { await page.addStyleTag({ content: plant }); await settle(page); }
  const text = await page.evaluate(readPrintedText);
  const body = await page.evaluate(measureBody);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
  const { root } = await cdp.send('DOM.getDocument', { depth: 0 });
  return { ctx, page, cdp, docId: root.nodeId, text: text.page, body };
}

function lcsDiff(a, b) { // indices of a and b not in their longest common subsequence
  const n = a.length, m = b.length;
  if (n * m > 4e7) return { tooBig: true };
  const L = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const onlyA = [], onlyB = [], pairs = []; let i = 0, j = 0;
  while (i < n && j < m) { if (a[i] === b[j]) { pairs.push([i, j]); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) onlyA.push(i++); else onlyB.push(j++); }
  while (i < n) onlyA.push(i++); while (j < m) onlyB.push(j++);
  return { onlyA, onlyB, pairs };
}
const lines = (t) => t.split('\n').map((s) => s.trim()).filter(Boolean);

async function main() {
  const require = createRequire(join(TIP_TREE, 'package.json'));
  const { chromium } = require('playwright');
  const browser = await chromium.launch({ executablePath: arg('chromium', '/opt/pw-browsers/chromium') });
  const sB = await serve(join(resolve(arg('base')), 'e2e')); const sT = await serve(join(resolve(arg('tip')), 'e2e'));
  const report = []; let stops = 0;
  for (const slug of PAGES) for (const w of WIDTHS) {
    const key = `${slug}@${w}`;
    const A = await takeOne(browser, sB.url, slug, w, 'base'); const B = await takeOne(browser, sT.url, slug, w, 'tip');
    const res = { key, stop: [] };
    if (A.body.missing || B.body.missing) { res.stop.push('the body root is missing'); }
    else {
      // (i) words
      const la = lines(A.text), lb = lines(B.text); const d = lcsDiff(la, lb);
      res.words = { bodyTextContentEqual: A.body.textContent === B.body.textContent, bodyInnerTextEqual: A.body.innerText === B.body.innerText,
        bodyChars: [A.body.textContent.length, B.body.textContent.length], pageLinesRemoved: (d.onlyA || []).map((i) => la[i]), pageLinesAdded: (d.onlyB || []).map((i) => lb[i]) };
      if (!res.words.bodyTextContentEqual) res.stop.push('body textContent differs');
      if (!res.words.bodyInnerTextEqual) res.stop.push('body innerText differs');
      // (ii) elements
      const sig = (r) => JSON.stringify([r.depth, r.tag, r.cls, r.role, r.name, r.href, r.attrs, r.own]);
      const sa = A.body.rows.map(sig), sb = B.body.rows.map(sig);
      const td = lcsDiff(sa, sb);
      res.elements = { count: [sa.length, sb.length], onlyBase: (td.onlyA || []).slice(0, 20).map((i) => sa[i]), onlyTip: (td.onlyB || []).slice(0, 20).map((i) => sb[i]), differ: (td.onlyA || []).length + (td.onlyB || []).length };
      if (res.elements.differ) res.stop.push(`the body tree differs in ${res.elements.differ} element(s)`);
      // (iii) drawing, on the paired elements
      const pairs = td.pairs || [];
      const kinds = new Map(); const byProp = Object.fromEntries(PROPS.map((p) => [p, 0]));
      for (const [i, j] of pairs) for (const p of PROPS) {
        const a = A.body.rows[i][p], b = B.body.rows[j][p];
        if (a !== b) { byProp[p]++; const k = p === 'width' ? `width|${A.body.chain[0].width !== B.body.chain[0].width ? 'container' : CAUSES.filter((c) => A.body.rows[i][c] !== B.body.rows[j][c]).map((c) => `${c}:${A.body.rows[i][c]}>${B.body.rows[j][c]}`).join(';') || 'none of the causes'}` : `${p}|${a}|${b}`; if (!kinds.has(k)) kinds.set(k, { prop: p, base: a, tip: b, n: 0, at: [i, j], tag: `${B.body.rows[j].tag}.${B.body.rows[j].cls.split(' ')[0]}` }); kinds.get(k).n++; }
      }
      res.drawing = { elements: pairs.length, differByProp: byProp, kinds: [] };
      for (const k of kinds.values()) {
        const row = { ...k };
        if (k.prop === 'width' && A.body.chain[0].width === B.body.chain[0].width) {
          const [i, j] = k.at; const causes = CAUSES.filter((c) => A.body.rows[i][c] !== B.body.rows[j][c]);
          row.base = `${A.body.rows[i].width} (e.g. "${A.body.rows[i].own.slice(0, 30)}")`; row.tip = `${B.body.rows[j].width}`;
          row.causes = [];
          for (const c of causes) row.causes.push({ prop: c, base: A.body.rows[i][c], tip: B.body.rows[j][c], baseRule: await ruleFor(A.cdp, A.docId, `[data-bp-i="${i}"]`, CSS_NAME[c]), tipRule: await ruleFor(B.cdp, B.docId, `[data-bp-i="${j}"]`, CSS_NAME[c]) });
        } else if (k.prop === 'width') {
          // the box that limits the body: the first of the chain narrower than its parent's content box (its own max-width
          // or width), else the first whose padding narrows its content (its padding)
          const firstSet = (chain) => { const i = chain.findIndex((c, n) => chain[n + 1] && c.width < chain[n + 1].content - 0.5); if (i >= 0) return i; return chain.findIndex((c) => c.pad !== '0px 0px'); };
          const ia = firstSet(A.body.chain), ib = firstSet(B.body.chain);
          row.base = `${A.body.chain[0].width} (body root)`; row.tip = `${B.body.chain[0].width} (body root)`;
          const lim = async (t, chain, i) => { if (i < 0) return null; const c = chain[i]; const narrower = chain[i + 1] && c.width < chain[i + 1].content - 0.5;
            const props = narrower ? ['max-width', 'width'] : ['padding-left'];
            const rules = []; for (const pr of props) { const r = await ruleFor(t.cdp, t.docId, `[data-bp-a="${i}"]`, pr); if (r?.selector) rules.push({ prop: pr, ...r }); }
            return { ...c, by: narrower ? 'its own width' : 'its padding', rules }; };
          row.baseRule = await lim(A, A.body.chain, ia); row.tipRule = await lim(B, B.body.chain, ib);
          row.chainBase = A.body.chain.slice(0, 6); row.chainTip = B.body.chain.slice(0, 6);
        } else {
          row.baseRule = await ruleFor(A.cdp, A.docId, `[data-bp-i="${k.at[0]}"]`, CSS_NAME[k.prop]);
          row.tipRule = await ruleFor(B.cdp, B.docId, `[data-bp-i="${k.at[1]}"]`, CSS_NAME[k.prop]);
        }
        res.drawing.kinds.push(row);
      }
      // contrast of every text: the lowest where its colour or ground moved, and the lowest of all, at the tip.
      // THE RULE (the chair, 2026-12-09): a text under 4.5 to 1 on today's card may stand on the paper until its
      // section is rebuilt (LISTED, the debt); no text that passed on today's card fails on the paper (a STOP).
      let movedLow = null, allLow = null, movedN = 0; const under = []; const fell = [];
      for (const [i, j] of pairs) {
        const a = A.body.rows[i], b = B.body.rows[j]; if (!b.own || !b.drawn || !a.own || !a.drawn) continue;
        if (a.contrast >= 4.5 && b.contrast < 4.5) fell.push({ text: b.own.slice(0, 40), size: b.fontSize, base: a.contrast, tip: b.contrast, color: [a.color, b.color], ground: [a.ground, b.ground] });
      }
      for (const [i, j] of pairs) {
        const a = A.body.rows[i], b = B.body.rows[j]; if (!b.own || !b.drawn) continue;
        if (!allLow || b.contrast < allLow.contrast) allLow = { contrast: b.contrast, base: a.contrast, text: b.own.slice(0, 50), color: b.color, ground: b.ground };
        if (a.color !== b.color || a.ground !== b.ground) { movedN++; if (b.contrast < 4.5) under.push({ text: b.own.slice(0, 40), size: b.fontSize, weight: b.fontWeight, base: a.contrast, tip: b.contrast, color: [a.color, b.color], ground: [a.ground, b.ground] }); if (!movedLow || b.contrast < movedLow.contrast) movedLow = { contrast: b.contrast, base: a.contrast, text: b.own.slice(0, 50), color: [a.color, b.color], ground: [a.ground, b.ground] }; }
      }
      const debt = under.filter((u) => u.base < 4.5);
      res.contrast = { textsMoved: movedN, lowestMoved: movedLow, lowestAll: allLow, movedUnder45: under.length, movedUnder45AlsoUnderAtBase: debt.length, movedUnder45List: under,
        debt: { count: debt.length, lowestTip: debt.length ? Math.min(...debt.map((u) => u.tip)) : null, lowestBase: debt.length ? Math.min(...debt.map((u) => u.base)) : null },
        fellUnder45: fell.length, fellList: fell };
      if (fell.length) res.stop.push(`${fell.length} text(s) at or above 4.5 at the base fall under it at the tip (the lowest ${Math.min(...fell.map((f) => f.tip))}:1)`);
      // (iv) controls
      const ca = A.body.rows.filter(CONTROL), cb = B.body.rows.filter(CONTROL);
      const csig = (r) => JSON.stringify([r.tag, r.role, r.name, r.href, r.attrs['aria-controls'] || '', r.attrs.type || '']);
      const cd = lcsDiff(ca.map(csig), cb.map(csig));
      res.controls = { count: [ca.length, cb.length], links: [ca.filter((r) => r.tag === 'a').length, cb.filter((r) => r.tag === 'a').length],
        buttons: [ca.filter((r) => r.tag === 'button' || r.role === 'button').length, cb.filter((r) => r.tag === 'button' || r.role === 'button').length],
        fields: [ca.filter((r) => /input|select|textarea/.test(r.tag)).length, cb.filter((r) => /input|select|textarea/.test(r.tag)).length],
        differ: (cd.onlyA || []).length + (cd.onlyB || []).length, onlyBase: (cd.onlyA || []).map((i) => csig(ca[i])), onlyTip: (cd.onlyB || []).map((i) => csig(cb[i])) };
      if (res.controls.differ) res.stop.push(`${res.controls.differ} control(s) differ`);
      const fa = await openFolds(A.page, A.body.rows), fb = await openFolds(B.page, B.body.rows);
      res.folds = { count: [fa.length, fb.length], openedBase: fa.filter((f) => f.open).length, openedTip: fb.filter((f) => f.open).length,
        notOpenTip: fb.filter((f) => !f.open).map((f) => f.name), drawnTip: fb.filter((f) => f.drawn === false).map((f) => f.name) };
      if (res.folds.openedTip !== fb.length || res.folds.openedBase !== fa.length) res.stop.push('a fold does not open');
    }
    for (const t of [A, B]) await t.ctx.close();
    writeFileSync(join(OUT, `${key}.json`), JSON.stringify(res, null, 2) + '\n');
    if (res.stop.length) stops++;
    report.push(res);
    process.stderr.write(`${key.padEnd(44)} ${res.stop.length ? 'STOP ' + res.stop.join('; ') : 'holds'}\n`);
  }
  await browser.close(); await sB.close(); await sT.close();
  writeFileSync(join(OUT, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  return stops ? 1 : 0;
}
main().then((c) => process.exit(c), (e) => { console.error(e); process.exit(2); });
