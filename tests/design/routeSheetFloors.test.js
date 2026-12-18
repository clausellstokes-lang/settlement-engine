/**
 * routeSheetFloors.test.js: THE OWNER'S FLOORS IN THE STYLE SHEETS (Z-6 point 4; Z-7 point 5 (a) and (d)).
 *
 * The owner's floors: nothing under 14 px on a desk, nothing under 12 px on a phone. The inline census
 * (tests/components/phoneChromeFloor.census.test.js) reads JSX `fontSize` sites only, and the sizes moved into
 * style sheets, one of which set text under the floors. So this arm reads every font-size of every style sheet a
 * route (or the shell) reaches, resolved at a phone's width (390) and a desk's (1440), against those floors.
 *
 * THE SHEETS COME FROM THE ROUTER, as the census's tree does (tests/helpers/routeClosure.js, FOLLOW_ALL): every
 * `.css` that a route's import closure, or the shell's (main.jsx, App.jsx), imports.
 *
 * HOW A SIZE IS RESOLVED: px; rem (x16); vw at the width; var() through every sheet's custom properties under
 * `src/`, at the width (a definition inside a media block counts only where its media holds; within one sheet and
 * one selector the last that holds wins, as the cascade has it; across sheets and selectors the smallest wins);
 * clamp(), min(), max(), calc(). A declaration inside a media block is judged only at the widths where it holds.
 * A size relative to its parent (em, %, inherit, a container unit) is not judged here: its parent is.
 *
 * A LAYOUT DEVICE (font-size 0, to close the gaps between inline blocks) draws no text. It is never excused by a
 * size: each is named below with its file, and checked to draw no text (every child it holds is given a size
 * that clears both floors, and the markup that carries its class holds no words of its own).
 */
import { describe, expect, test } from 'vitest';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';
import { parse } from '@babel/parser';

import { routeClosures, importClosure, FOLLOW_ALL } from '../helpers/routeClosure.js';
import { PHONE_CHROME_FLOOR } from '../../src/design/proseScale.js';

const ROOT = process.cwd();
/** The owner's floors (Z-7 point 5): a phone's 12 px is the chrome floor of proseScale.js; a desk's is 14 px. */
const WIDTHS = Object.freeze([
  Object.freeze({ W: 390, floor: PHONE_CHROME_FLOOR }),
  Object.freeze({ W: 1440, floor: 14 }),
]);

/** The layout devices, each by its sheet, its selector and the markup that carries its class. */
const LAYOUT_DEVICES = Object.freeze([
  Object.freeze({
    sheet: 'src/styles/organicInstitutionsRoll.css',
    selector: '.lk-houses-page .lk-houses-links',
    className: 'lk-houses-links',
    markup: 'src/components/new/tabs/InstitutionsTab.jsx',
  }),
]);

// ── the reading, pure: CSS text in, rules out ───────────────────────────────────────────────────────────────
const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '');

/** Every rule of a sheet as { selector, body, conds }, conds the media conditions it sits under. */
function rulesOf(css, conds = []) {
  const out = [];
  const src = stripComments(css);
  let i = 0;
  while (i < src.length) {
    const open = src.indexOf('{', i);
    if (open < 0) break;
    const semi = src.indexOf(';', i);
    if (semi >= 0 && semi < open && /^\s*@/.test(src.slice(i, semi))) { i = semi + 1; continue; } // @import, @charset
    let depth = 1; let j = open + 1;
    while (j < src.length && depth > 0) { if (src[j] === '{') depth++; else if (src[j] === '}') depth--; j++; }
    const prelude = src.slice(i, open).trim();
    const inner = src.slice(open + 1, j - 1);
    if (/^@media\b/i.test(prelude)) out.push(...rulesOf(inner, [...conds, prelude.replace(/^@media\s*/i, '')]));
    else if (/^@(supports|container|layer|document)\b/i.test(prelude)) out.push(...rulesOf(inner, conds));
    else if (/^@/.test(prelude)) { /* @keyframes, @font-face, @property, @page: no text sizes of a page */ }
    else if (inner.includes('{')) out.push(...rulesOf(inner, conds).map((r) => ({ ...r, selector: `${prelude} ${r.selector}` })));
    else out.push({ selector: prelude, body: inner, conds });
    i = j;
  }
  return out;
}

const toPx = (n, unit) => (unit === 'rem' || unit === 'em' ? +n * 16 : +n);
/** Whether one media query list holds at a width. A feature that is not a width holds (the stricter reading). */
function mediaHolds(query, W) {
  return query.split(',').some((part) => {
    const p = part.trim().toLowerCase();
    if (/^print\b/.test(p) || /^only\s+print\b/.test(p)) return false;
    let ok = true;
    for (const m of p.matchAll(/(min|max)-width\s*:\s*([\d.]+)(px|rem|em)/g)) {
      const px = toPx(m[2], m[3]);
      if (m[1] === 'min' ? W < px : W > px) ok = false;
    }
    return /^not\s+\(\s*(min|max)-width/.test(p) ? !ok : ok;
  });
}
const holdsAt = (conds, W) => conds.every((c) => mediaHolds(c, W));

/** The custom properties of a set of sheets: name -> [{ file, selector, conds, value, order }]. */
function customPropertiesOf(sheets) {
  const defs = {};
  let order = 0;
  for (const [file, css] of sheets) {
    for (const r of rulesOf(css)) {
      for (const m of r.body.matchAll(/(--[\w-]+)\s*:\s*([^;]+)/g)) {
        (defs[m[1]] ||= []).push({ file, selector: r.selector, conds: r.conds, value: m[2].trim(), order: order++ });
      }
    }
  }
  return defs;
}

/** A length resolved to px at a width, or null where it is relative to its parent. */
function resolveLength(value, W, defs, depth = 0) {
  const v = value.replace(/!important/i, '').trim();
  if (depth > 16) return null;
  let m;
  if ((m = v.match(/^var\(\s*(--[\w-]+)\s*(?:,\s*(.+))?\)$/))) {
    const live = (defs[m[1]] || []).filter((d) => holdsAt(d.conds, W));
    const lastOf = new Map();
    for (const d of live) { const k = `${d.file}\u0000${d.selector}`; if (!lastOf.has(k) || lastOf.get(k).order < d.order) lastOf.set(k, d); }
    const xs = [...lastOf.values()].map((d) => resolveLength(d.value, W, defs, depth + 1)).filter((x) => x != null);
    if (xs.length) return Math.min(...xs);
    return m[2] ? resolveLength(m[2], W, defs, depth + 1) : null;
  }
  if ((m = v.match(/^(clamp|min|max|calc)\((.*)\)$/))) {
    const args = []; let d = 0; let cur = '';
    for (const ch of m[2]) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && d === 0) { args.push(cur); cur = ''; } else cur += ch; }
    args.push(cur);
    if (m[1] === 'calc') return sumOf(args[0], W, defs, depth);
    const xs = args.map((a) => sumOf(a, W, defs, depth));
    if (xs.some((x) => x == null)) return null;
    if (m[1] === 'clamp') return Math.max(xs[0], Math.min(xs[1], xs[2]));
    return m[1] === 'min' ? Math.min(...xs) : Math.max(...xs);
  }
  return sumOf(v, W, defs, depth);
}
function sumOf(e, W, defs, depth) {
  const toks = e.trim().replace(/\s+([+-])\s+/g, ' $1 ').split(' ').filter(Boolean);
  let total = 0; let sign = 1;
  for (const t of toks) {
    if (t === '+') { sign = 1; continue; }
    if (t === '-') { sign = -1; continue; }
    let val = 1;
    for (const p of t.split('*')) { const x = atomOf(p, W, defs, depth); if (x == null) return null; val *= x; }
    total += sign * val;
  }
  return total;
}
function atomOf(a, W, defs, depth) {
  const t = a.trim(); let m;
  if ((m = t.match(/^(-?[\d.]+)px$/))) return +m[1];
  if ((m = t.match(/^(-?[\d.]+)rem$/))) return +m[1] * 16;
  if ((m = t.match(/^(-?[\d.]+)vw$/))) return (+m[1] * W) / 100;
  if ((m = t.match(/^(-?[\d.]+)$/))) return +m[1];
  if (/^(var|clamp|min|max|calc)\(/.test(t)) return resolveLength(t, W, defs, depth + 1);
  return null;
}
/** The forms a size may take and go unjudged: relative to its parent. */
const RELATIVE = /^(inherit|initial|unset|smaller|larger|-?[\d.]+(em|%)|.*\dcq(i|w|h|b|min|max)\b.*)$/;

/**
 * Every font-size of a set of sheets, judged at each width: { judged, reds, unjudged, zeros }. Within one sheet and
 * one selector, the last declaration whose media holds at a width is the one judged there, as the cascade has it.
 */
function judgeSheets(reached, defs) {
  const reds = []; const unjudged = []; const zeros = []; let judged = 0;
  for (const [file, css] of reached) {
    const rules = rulesOf(css);
    for (const { W, floor } of WIDTHS) {
      const lastOf = new Map();
      for (const r of rules) {
        if (!holdsAt(r.conds, W)) continue;
        for (const d of r.body.matchAll(/(?:^|;|\s)font-size\s*:\s*([^;]+)/g)) lastOf.set(r.selector, d[1].trim());
      }
      for (const [selector, value] of lastOf) {
        const px = resolveLength(value, W, defs);
        if (px == null) { unjudged.push({ file, selector, value }); continue; }
        judged++;
        if (px === 0) { zeros.push({ file, selector, W }); continue; }
        if (px < floor - 1e-6) reds.push({ file, selector, value, W, px: Math.round(px * 100) / 100, floor });
      }
    }
  }
  return { judged, reds, unjudged, zeros };
}

// ── the estate ──────────────────────────────────────────────────────────────────────────────────────────────
async function reachedSheets() {
  const files = new Set();
  for (const r of await routeClosures(ROOT, FOLLOW_ALL)) for (const f of r.files) files.add(join(ROOT, f));
  for (const e of ['src/main.jsx', 'src/App.jsx']) for (const f of importClosure([join(ROOT, e)], FOLLOW_ALL).seen) files.add(f);
  const sheets = new Map();
  const cssSpec = /(?:import\s+|import\s*\(\s*)['"]([^'"]+\.css)(?:\?[^'"]*)?['"]/g;
  for (const f of files) {
    if (!/\.(jsx?|mjs)$/.test(f) || !existsSync(f)) continue;
    for (const m of readFileSync(f, 'utf8').matchAll(cssSpec)) {
      const p = resolve(dirname(f), m[1]);
      if (existsSync(p)) { const rel = relative(ROOT, p); if (!sheets.has(rel)) sheets.set(rel, readFileSync(p, 'utf8')); }
    }
  }
  return sheets;
}
function everySheetUnderSrc() {
  const all = new Map();
  (function walk(d) {
    for (const e of readdirSync(d)) {
      const p = join(d, e);
      if (statSync(p).isDirectory()) walk(p);
      else if (e.endsWith('.css')) all.set(relative(ROOT, p), readFileSync(p, 'utf8'));
    }
  })(join(ROOT, 'src'));
  return all;
}

/** The words a JSX element of a class holds of its own: its text children, and the strings its expressions write. */
function ownWordsOf(source, className) {
  const ast = parse(source, { sourceType: 'module', plugins: ['jsx'] });
  const found = [];
  const stringsOf = (node) => {
    if (!node || typeof node !== 'object') return [];
    if (node.type === 'JSXElement' || node.type === 'JSXFragment') return [];
    if (node.type === 'StringLiteral') return [node.value];
    if (node.type === 'TemplateLiteral') return node.quasis.map((q) => q.value.cooked);
    return Object.entries(node).filter(([k]) => !['loc', 'start', 'end'].includes(k)).flatMap(([, v]) => (Array.isArray(v) ? v.flatMap(stringsOf) : stringsOf(v)));
  };
  (function visit(node) {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'JSXElement') {
      const cls = node.openingElement.attributes.find((a) => a.type === 'JSXAttribute' && a.name.name === 'className');
      if (cls && cls.value && cls.value.type === 'StringLiteral' && cls.value.value.split(/\s+/).includes(className)) {
        const words = [];
        for (const c of node.children) {
          if (c.type === 'JSXText') words.push(c.value);
          else if (c.type === 'JSXExpressionContainer') words.push(...stringsOf(c.expression));
        }
        found.push(words);
      }
    }
    for (const [k, v] of Object.entries(node)) {
      if (k === 'loc') continue;
      if (Array.isArray(v)) v.forEach(visit); else if (v && typeof v === 'object') visit(v);
    }
  })(ast);
  return found;
}

// ── the cases ───────────────────────────────────────────────────────────────────────────────────────────────
describe('THE OWNER\'S FLOORS IN THE STYLE SHEETS (Z-7 point 5)', () => {
  test('controls: the reading finds a size under each floor, honours media, the cascade within a sheet, and a device', () => {
    const sheets = new Map([
      ['a.css', ':root { --a: 12px; } @media (min-width: 640px) { :root { --a: 14px; } } .x { font-size: var(--a); }'],
      ['b.css', '.under { font-size: 0.68rem; } @media (max-width: 600px) { .phone { font-size: 11px; } } @media print { .p { font-size: 8px; } }'],
      ['c.css', '.fluid { font-size: clamp(0.75rem, 0.7372rem + 0.0568vw, 0.7813rem); } .rel { font-size: 0.85em; } .dev { font-size: 0; }'],
      ['d.css', '@media (max-width: 40rem) { .rem { font-size: 11.5px; } } .imp { font-size: 16px !important; }'],
      ['e.css', '.desk { font-size: 0.8rem; } @media (min-width: 640px) { .desk { font-size: 0.875rem; } }'],
    ]);
    const defs = customPropertiesOf(sheets);
    const { reds, unjudged, zeros } = judgeSheets(sheets, defs);
    const key = (r) => `${r.selector}@${r.W}`;
    expect(reds.map(key).sort()).toEqual(['.fluid@1440', '.phone@390', '.rem@390', '.under@1440', '.under@390']);
    expect(resolveLength('var(--a)', 390, defs)).toBe(12);
    expect(resolveLength('var(--a)', 1440, defs)).toBe(14);
    expect(unjudged.map((u) => u.value)).toEqual(['0.85em', '0.85em']);
    expect(reds.filter((r) => r.selector === '.desk')).toEqual([]); // the later declaration at the desk wins there
    expect(zeros.map(key)).toEqual(['.dev@390', '.dev@1440']);
    expect(mediaHolds('(max-width: 600px)', 390)).toBe(true);
    expect(mediaHolds('(max-width: 600px)', 1440)).toBe(false);
    expect(mediaHolds('print', 390)).toBe(false);
    expect(mediaHolds('(prefers-reduced-motion: reduce)', 1440)).toBe(true);
  });

  test('every font-size of every sheet a route reaches clears the owner\'s floors at 390 and 1440', async () => {
    const reached = await reachedSheets();
    const defs = customPropertiesOf(everySheetUnderSrc());
    const { judged, reds } = judgeSheets(reached, defs);
    // Anti-vacuity: the reach measured on 2026-12-18 (70 sheets; 646 sizes judged at the two widths, one per selector and width).
    expect(reached.size).toBeGreaterThanOrEqual(70);
    expect(judged).toBeGreaterThanOrEqual(640);
    expect(reds.map((r) => `${r.file} ${r.selector} ${r.value} at ${r.W}: ${r.px} px under ${r.floor}`)).toEqual([]);
  });

  test('a size this arm cannot resolve is one relative to its parent, never a form it was not taught', async () => {
    const reached = await reachedSheets();
    const { unjudged } = judgeSheets(reached, customPropertiesOf(everySheetUnderSrc()));
    expect(unjudged.filter((u) => !RELATIVE.test(u.value.replace(/!important/i, '').trim()))).toEqual([]);
  });

  test('a size of nought is a named layout device, and each one draws no text', async () => {
    const reached = await reachedSheets();
    const defs = customPropertiesOf(everySheetUnderSrc());
    const { zeros } = judgeSheets(reached, defs);
    const named = new Set(LAYOUT_DEVICES.map((d) => `${d.sheet} ${d.selector}`));
    expect([...new Set(zeros.map((z) => `${z.file} ${z.selector}`))].sort()).toEqual([...named].sort());
    for (const dev of LAYOUT_DEVICES) {
      // every child it holds is given a size that clears both floors
      const childRules = rulesOf(readFileSync(join(ROOT, dev.sheet), 'utf8'))
        .filter((r) => r.selector === `${dev.selector} > *` && /font-size\s*:/.test(r.body));
      expect(childRules.length, `${dev.selector} > * sets a size`).toBeGreaterThan(0);
      for (const r of childRules) {
        const value = r.body.match(/font-size\s*:\s*([^;]+)/)[1];
        for (const { W, floor } of WIDTHS) expect(resolveLength(value, W, defs), `${value} at ${W}`).toBeGreaterThanOrEqual(floor);
      }
      // the markup that carries its class writes no words of its own: only the spaces between its children
      const elements = ownWordsOf(readFileSync(join(ROOT, dev.markup), 'utf8'), dev.className);
      expect(elements.length, `${dev.className} in ${dev.markup}`).toBeGreaterThan(0);
      for (const words of elements) expect(words.filter((w) => w.trim() !== '')).toEqual([]);
    }
  });
});
