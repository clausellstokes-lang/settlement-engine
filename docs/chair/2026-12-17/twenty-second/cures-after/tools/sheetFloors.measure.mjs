// The sheet arm's measure: every font-size of every sheet a route (or the shell) reaches, resolved at 390 and 1440.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';
const root = process.argv[2];
const rc = await import(join(root, 'tests/helpers/routeClosure.js'));
const ROUTES = await rc.routeClosures(root, rc.FOLLOW_ALL);
const files = new Set();
for (const r of ROUTES) for (const f of r.files) files.add(join(root, f));
// the shell, every file App.jsx and main.jsx reach (AppViews included: its pages are the routes' anyway)
for (const e of ['src/main.jsx', 'src/App.jsx']) for (const f of rc.importClosure([join(root, e)], rc.FOLLOW_ALL).seen) files.add(f);
const sheets = new Map();
const cssSpec = /(?:import\s+|import\s*\(\s*)['"]([^'"]+\.css)(?:\?[^'"]*)?['"]/g;
for (const f of files) {
  if (!/\.(jsx?|mjs)$/.test(f) || !existsSync(f)) continue;
  for (const m of readFileSync(f, 'utf8').matchAll(cssSpec)) {
    const p = resolve(dirname(f), m[1]);
    if (existsSync(p)) { const rel = relative(root, p); if (!sheets.has(rel)) sheets.set(rel, relative(root, f)); }
  }
}
// custom properties from every sheet under src
const allCss = []; (function walk(d) { for (const e of readdirSync(d)) { const p = join(d, e); if (statSync(p).isDirectory()) walk(p); else if (e.endsWith('.css')) allCss.push(p); } })(join(root, 'src'));
const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '');
const vars = {};
for (const p of allCss) for (const m of strip(readFileSync(p, 'utf8')).matchAll(/(--[\w-]+)\s*:\s*([^;}]+)/g)) (vars[m[1]] ||= []).push(m[2].trim());
function evalLen(v, W, depth = 0) {
  v = v.trim(); if (depth > 12) return null;
  let m;
  if ((m = v.match(/^var\(\s*(--[\w-]+)\s*(?:,\s*(.+))?\)$/))) {
    const defs = vars[m[1]]; if (defs) { const xs = defs.map((d) => evalLen(d, W, depth + 1)).filter((x) => x != null); if (xs.length) return Math.min(...xs); }
    return m[2] ? evalLen(m[2], W, depth + 1) : null;
  }
  if ((m = v.match(/^(clamp|min|max|calc)\((.*)\)$/))) {
    const args = []; let d = 0, cur = '';
    for (const ch of m[2]) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && d === 0) { args.push(cur); cur = ''; } else cur += ch; }
    args.push(cur);
    if (m[1] === 'calc') return evalExpr(args[0], W, depth);
    const xs = args.map((a) => evalExpr(a, W, depth)); if (xs.some((x) => x == null)) return null;
    if (m[1] === 'clamp') return Math.max(xs[0], Math.min(xs[1], xs[2]));
    return m[1] === 'min' ? Math.min(...xs) : Math.max(...xs);
  }
  return evalExpr(v, W, depth);
}
function evalExpr(e, W, depth) {
  e = e.trim();
  // sum of terms: a + b - c, terms may be products
  const toks = e.replace(/\s+([+-])\s+/g, ' $1 ').split(' ').filter(Boolean);
  let total = 0, sign = 1;
  for (const t of toks) {
    if (t === '+') { sign = 1; continue; } if (t === '-') { sign = -1; continue; }
    const parts = t.split('*'); let val = 1;
    for (const p of parts) { const x = atom(p, W, depth); if (x == null) return null; val *= x; }
    total += sign * val;
  }
  return total;
}
function atom(a, W, depth) {
  a = a.trim(); let m;
  if ((m = a.match(/^(-?[\d.]+)px$/))) return +m[1];
  if ((m = a.match(/^(-?[\d.]+)rem$/))) return +m[1] * 16;
  if ((m = a.match(/^(-?[\d.]+)vw$/))) return +m[1] * W / 100;
  if ((m = a.match(/^(-?[\d.]+)$/))) return +m[1];
  if (/^(var|clamp|min|max|calc)\(/.test(a)) return evalLen(a, W, depth + 1);
  return null; // em, %, inherit, keywords: relative to the parent, not judged here
}
const out = []; let judged = 0; const unjudged = {};
for (const [rel, by] of sheets) {
  const css = strip(readFileSync(join(root, rel), 'utf8'));
  // rules with their enclosing media (one level of nesting is all these sheets use)
  const re = /@media([^{]+)\{((?:[^{}]*\{[^{}]*\})*)\s*\}|([^{}@]+)\{([^{}]*)\}/g; let m;
  while ((m = re.exec(css))) {
    const blocks = m[1] ? [...m[2].matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((x) => [x[1], x[2], m[1]]) : [[m[3], m[4], '']];
    for (const [sel, body, media] of blocks) {
      for (const d of body.matchAll(/font-size\s*:\s*([^;]+)/g)) {
        const mx = /max-width:\s*(\d+)px/.exec(media), mn = /min-width:\s*(\d+)px/.exec(media);
        const at390 = (!mx || +mx[1] >= 390) && (!mn || +mn[1] <= 390), at1440 = (!mx || +mx[1] >= 1440) && (!mn || +mn[1] <= 1440);
        const v = d[1].trim();
        for (const [W, on, floor] of [[390, at390, 12], [1440, at1440, 14]]) {
          if (!on) continue;
          const px = evalLen(v, W);
          if (px == null) { unjudged[v] = (unjudged[v] || 0) + 1; continue; }
          judged++;
          if (px < floor - 1e-6) out.push({ sheet: rel, sel: sel.trim().slice(0, 70), value: v, W, px: Math.round(px * 100) / 100, floor });
        }
      }
    }
  }
}
console.log(JSON.stringify({ sheets: sheets.size, judged, reds: out.length, unjudged, out }, null, 1));
