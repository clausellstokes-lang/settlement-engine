#!/usr/bin/env node
// fixedLayers.mjs: THE CENSUS OF FIXED LAYERS (SITE-GROUND 6, unit 1 (a)). Every place the product declares a fixed
// layer (position: fixed, or sticky with a z-index), by file and line, its z-index, and WHERE IT MOUNTS:
//   main   inside <main id="main-content"> (App.jsx's route block, and everything it reaches by import),
//   shell  in the shell beside <main> (App.jsx outside that block, and what it reaches),
//   body   carried to the document's body (a file that calls createPortal).
// A file reached both ways says both. Read from source, never typed.
//
//   node fixedLayers.mjs [--root .] [--json]
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';

const argv = process.argv.slice(2);
const ROOT = resolve(argv.includes('--root') ? argv[argv.indexOf('--root') + 1] : '.');
const SRC = join(ROOT, 'src');
const files = [];
(function walk(d) {
  for (const n of readdirSync(d)) {
    const f = join(d, n);
    if (statSync(f).isDirectory()) { if (!/__tests__|\.test\./.test(n)) walk(f); }
    else if (/\.(jsx?|css)$/.test(n) && !/\.test\./.test(n)) files.push(f);
  }
})(SRC);
const text = new Map(files.map((f) => [f, readFileSync(f, 'utf8')]));
const rel = (f) => relative(ROOT, f);

// ---- the import graph ----
function resolveImport(from, spec) {
  if (!spec.startsWith('.')) return null;
  const base = resolve(dirname(from), spec);
  for (const c of [base, `${base}.jsx`, `${base}.js`, join(base, 'index.jsx'), join(base, 'index.js')]) {
    if (text.has(c)) return c;
  }
  return null;
}
const IMPORT = /(?:import\s+(?:([\w$]+)\s*,?\s*)?(?:\{([^}]*)\}\s*)?(?:\*\s+as\s+([\w$]+)\s*)?from\s*|import\s*\(\s*|import\s+)['"]([^'"]+)['"]/g;
function importsOf(f) {
  const out = []; // { names: [...], target }
  const src = text.get(f);
  if (!/\.jsx?$/.test(f)) return out;
  for (const m of src.matchAll(IMPORT)) {
    const t = resolveImport(f, m[4]);
    if (!t) continue;
    const names = [];
    if (m[1]) names.push(m[1]);
    if (m[2]) for (const p of m[2].split(',')) { const n = p.trim().split(/\s+as\s+/).pop(); if (n) names.push(n); }
    if (m[3]) names.push(m[3]);
    out.push({ names, target: t, index: m.index });
  }
  // const X = lazy(() => import('./x')) : the name is the const's
  for (const m of src.matchAll(/const\s+([\w$]+)\s*=\s*(?:React\.)?lazy\w*\(\s*\(\)\s*=>\s*import\(\s*['"]([^'"]+)['"]/g)) {
    const t = resolveImport(f, m[2]);
    if (t) out.push({ names: [m[1]], target: t, index: m.index });
  }
  return out;
}

// ---- App.jsx: the route block is <main ...> to </main> ----
const APP = join(SRC, 'App.jsx');
const appLines = text.get(APP).split('\n');
const mainOpen = appLines.findIndex((l) => /^\s*<main\s+id="main-content"/.test(l)) + 1;
const mainClose = appLines.findIndex((l) => /<\/main>/.test(l)) + 1;
const appBody = appLines.map((l, i) => ({ l, n: i + 1 }));
const appMount = (n) => (n >= mainOpen && n <= mainClose ? 'main' : 'shell');

const labels = new Map(); // file -> Set(main|shell)
const add = (f, lab) => { if (!labels.has(f)) labels.set(f, new Set()); const s = labels.get(f); if (s.has(lab)) return false; s.add(lab); return true; };
const queue = [];
// App's own imports: a name used in JSX (<Name or {Name} as a value) inside the route block is main; elsewhere shell.
// A module whose names App uses in both places takes both; one App uses only in hooks/logic takes the label of
// the lines it is used on.
for (const imp of importsOf(APP)) {
  for (const name of imp.names) {
    const re = new RegExp(`(^|[^\\w$.])${name.replace('$', '\\$')}([^\\w$]|$)`);
    for (const { l, n } of appBody) {
      if (/^\s*(import|export)\b/.test(l) || /^\s*(\/\/|\*|\/\*)/.test(l)) continue;
      if (re.test(l)) { if (add(imp.target, appMount(n))) queue.push(imp.target); }
    }
  }
}
while (queue.length) {
  const f = queue.shift();
  for (const imp of importsOf(f)) for (const lab of labels.get(f)) if (add(imp.target, lab)) queue.push(imp.target);
}
const portals = new Set(files.filter((f) => /createPortal\s*\(/.test(text.get(f))));
function mountOf(f, line) {
  const m = new Set();
  if (f === APP) m.add(appMount(line));
  else for (const l of labels.get(f) || []) m.add(l);
  if (portals.has(f)) { m.clear(); m.add('body'); }
  return m.size ? [...m].sort().join('+') : 'not reached from App';
}

// ---- the declarations ----
const rows = [];
for (const f of files) {
  const lines = text.get(f).split('\n');
  const isCss = f.endsWith('.css');
  lines.forEach((l, i) => {
    let kind = null;
    if (isCss) { const m = l.match(/position\s*:\s*(fixed|sticky)\b/); if (m) kind = m[1]; }
    else {
      const m = l.match(/position\s*:\s*([^,}]*)/);
      if (m) {
        const v = m[1];
        if (/['"]fixed['"]/.test(v)) kind = 'fixed';
        else if (/['"]sticky['"]/.test(v)) kind = 'sticky';
      }
      if (!kind && /className=.*['"` ]fixed[ '"`]/.test(l)) kind = 'fixed';
    }
    if (!kind) return;
    // the z-index of the same rule / style object: CSS from the rule's { to its }; JS within the object's lines
    let z = null;
    if (isCss) {
      let a = i; while (a > 0 && !lines[a].includes('{')) a--;
      let b = i; while (b < lines.length - 1 && !lines[b].includes('}')) b++;
      for (let k = a; k <= b && z === null; k++) { const m = lines[k].match(/z-index\s*:\s*([^;}]+)/); if (m) z = m[1].trim(); }
    } else {
      // nearest zIndex within 24 lines, never past another position declaration (another layer's object)
      const reach = (step) => {
        for (let k = i, d = 0; d <= 24 && k >= 0 && k < lines.length; k += step, d++) {
          if (k !== i && /position\s*:/.test(lines[k])) return null;
          const m = lines[k].match(/zIndex\s*:\s*([^,}\n]+)/);
          if (m) return { z: m[1].trim(), d };
        }
        return null;
      };
      const fwd = reach(1); const back = reach(-1);
      const best = [fwd, back].filter(Boolean).sort((x, y) => x.d - y.d)[0];
      if (best) z = best.z;
    }
    if (kind === 'sticky' && z === null) return; // a sticky without a z-index is no layer of its own
    let mount = mountOf(f, i + 1);
    if (isCss) {
      // a stylesheet mounts nowhere itself: its layer mounts where the classes of its rule are used
      let a = i; while (a > 0 && !lines[a].includes('{')) a--;
      const sel = lines[a].split('{')[0];
      const classes = [...sel.matchAll(/\.([\w-]+)/g)].map((m) => m[1]);
      const users = files.filter((g) => /\.jsx?$/.test(g) && classes.some((c) => new RegExp(`['"\` ]${c}['"\` ]`).test(text.get(g))));
      const m = new Set(users.flatMap((g) => mountOf(g, 0).split('+')).filter((x) => x !== 'not reached from App'));
      mount = m.size ? [...m].sort().join('+') : 'not reached from App';
    }
    rows.push({ file: rel(f), line: i + 1, kind, z: z ?? 'auto', mount });
  });
}

const zSet = (mount) => [...new Set(rows.filter((r) => r.mount.split('+').includes(mount)).map((r) => r.z))]
  .sort((x, y) => (parseFloat(x) || 0) - (parseFloat(y) || 0));
const summary = {
  appMainBlock: `src/App.jsx:${mainOpen}-${mainClose}`,
  declarations: rows.length,
  byMount: Object.fromEntries(['main', 'shell', 'body', 'not reached from App'].map((m) => [m, rows.filter((r) => r.mount.split('+').includes(m) || r.mount === m).length])),
  distinctZ: { main: zSet('main'), shell: zSet('shell'), body: zSet('body') },
};
if (argv.includes('--json')) console.log(JSON.stringify({ summary, rows }, null, 1));
else {
  console.log('file:line\tkind\tz-index\tmount');
  for (const r of rows) console.log(`${r.file}:${r.line}\t${r.kind}\t${r.z}\t${r.mount}`);
  console.log(JSON.stringify(summary));
}
