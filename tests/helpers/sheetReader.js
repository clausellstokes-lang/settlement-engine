/**
 * sheetReader.js: THE STYLE SHEETS' READER, moved whole out of tests/design/routeSheetFloors.test.js (FIX 2, the twenty-fifth
 * chair's answer (b): tests/components/dossierPhoneFloorAllViews.test.jsx reads a line's size by its class through the reader
 * routeSheetFloors uses, imported, not copied). How a size is resolved is said in routeSheetFloors.test.js's header.
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';

import { routeClosures, importClosure, FOLLOW_ALL } from './routeClosure.js';

const ROOT = process.cwd();

// ── the reading, pure: CSS text in, rules out ───────────────────────────────────────────────────────────────
const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '');

/** Every rule of a sheet as { selector, body, conds }, conds the media conditions it sits under. */
export function rulesOf(css, conds = []) {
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
export function mediaHolds(query, W) {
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
export const holdsAt = (conds, W) => conds.every((c) => mediaHolds(c, W));

/** The custom properties of a set of sheets: name -> [{ file, selector, conds, value, order }]. */
export function customPropertiesOf(sheets) {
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
export function resolveLength(value, W, defs, depth = 0) {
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
  // parted at the spaces outside every bracket, a product kept whole: `2 * var(--sg-text)` is one part (THE LAW OF SPACE, 2026-12-25)
  const toks = []; let cur = ''; let deep = 0;
  for (const ch of e.trim().replace(/\s*\*\s*/g, '*')) {
    if (ch === '(') deep++; if (ch === ')') deep--;
    if (/\s/.test(ch) && deep === 0) { if (cur) toks.push(cur); cur = ''; } else cur += ch;
  }
  if (cur) toks.push(cur);
  let total = 0; let sign = 1;
  for (const t of toks) {
    if (t === '+') { sign = 1; continue; }
    if (t === '-') { sign = -1; continue; }
    let val = 1;
    for (const p of factorsOf(t)) { const x = atomOf(p, W, defs, depth); if (x == null) return null; val *= x; }
    total += sign * val;
  }
  return total;
}
function factorsOf(t) {
  const out = ['']; let deep = 0;
  for (const ch of t) { if (ch === '(') deep++; if (ch === ')') deep--; if (ch === '*' && deep === 0) out.push(''); else out[out.length - 1] += ch; }
  return out;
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
// ── the estate ──────────────────────────────────────────────────────────────────────────────────────────────
export async function reachedSheets() {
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
export function everySheetUnderSrc() {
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
