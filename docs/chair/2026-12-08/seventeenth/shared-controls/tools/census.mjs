// SHARED CONTROLS: the census of shared parts, by the import graph (static and lazy imports).
// Run from the repository's root:  node docs/chair/2026-12-08/seventeenth/shared-controls/tools/census.mjs [--json out.json]
// A view "mounts" a part when the part's file is reachable from the view's root component by imports
// (static or lazy). The shell (src/App.jsx outside AppViews) is on every view and is listed as SHELL.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SRC = path.join(ROOT, 'src');
const rel = (p) => path.relative(ROOT, p).split(path.sep).join('/');
const read = (p) => fs.readFileSync(p, 'utf8');
const EXT = ['', '.js', '.jsx', '.ts', '.tsx', '/index.js', '/index.jsx'];

function resolve(from, spec) {
  if (!spec.startsWith('.')) return null;
  const base = path.resolve(path.dirname(from), spec);
  for (const e of EXT) { const p = base + e; if (fs.existsSync(p) && fs.statSync(p).isFile()) return p; }
  return null;
}
const IMPORT_RE = /(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\s*\(\s*['"]([^'"]+)['"]\s*\)|import\s+['"]([^'"]+)['"]/g;
const graph = new Map();
function deps(file) {
  if (graph.has(file)) return graph.get(file);
  const out = [];
  graph.set(file, out);
  if (!/\.(jsx?|tsx?)$/.test(file)) return out;
  const src = read(file).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  for (const m of src.matchAll(IMPORT_RE)) {
    const r = resolve(file, m[1] || m[2] || m[3]);
    if (r) out.push(r);
  }
  return out;
}
function closure(roots, stop = new Set()) {
  const seen = new Set();
  const stack = [...roots];
  while (stack.length) {
    const f = stack.pop();
    if (seen.has(f) || stop.has(f)) continue;
    seen.add(f);
    for (const d of deps(f)) stack.push(d);
  }
  return seen;
}

// 1. The views and their roots, read from src/AppViews.jsx.
const AV = path.join(SRC, 'AppViews.jsx');
const avSrc = read(AV);
const compPath = {};
for (const m of avSrc.matchAll(/const\s+(\w+)\s*=\s*\w*[lL]azy\(\s*\(\)\s*=>\s*import\(\s*['"]([^'"]+)['"]/g)) compPath[m[1]] = resolve(AV, m[2]);
for (const m of avSrc.matchAll(/import\s+(\w+)\s*(?:,\s*\{[^}]*\})?\s*from\s*['"]([^'"]+)['"]/g)) compPath[m[1]] ??= resolve(AV, m[2]);
const body = avSrc.slice(avSrc.indexOf('return ('));
const blocks = body.split(/\{\(?view === /).slice(1);
const views = {};
for (const b of blocks) {
  const head = "view === " + b;
  const ids = [...head.matchAll(/view === '([\w-]+)'/g)].map((m) => m[1]);
  const end = b.search(/\n\s*\{\(?view === /);
  const chunk = end > 0 ? b.slice(0, end) : b;
  const comps = [...new Set([...chunk.matchAll(/<([A-Z]\w+)/g)].map((m) => m[1]))].filter((c) => compPath[c] && c !== 'Loading');
  for (const id of ids) views[id] = [...new Set([...(views[id] || []), ...comps.map((c) => compPath[c])])];
}
// AppViews' own Loading is in AppViews.jsx: a view that renders <Loading /> reaches it.
for (const b of blocks) {
  const ids = [...("view === " + b).matchAll(/view === '([\w-]+)'/g)].map((m) => m[1]);
  if (/<Loading\b/.test(b.split(/\n\s*\{\(?view === /)[0])) for (const id of ids) views[id].push(AV + '#Loading');
}
graph.set(AV + '#Loading', []);
const ALIAS = { map: 'realm', refunds: 'terms' };
const viewIds = Object.keys(views).filter((v) => !ALIAS[v]);

// 2. The shell: App.jsx's graph with AppViews' views cut off.
const APP = path.join(SRC, 'App.jsx');
const viewRoots = new Set(Object.values(views).flat());
const shell = closure([APP], viewRoots);

const reach = {};
for (const v of viewIds) reach[v] = closure(views[v]);

// 3. The candidate parts.
const PRIM = path.join(SRC, 'components/primitives');
const named = [
  'components/compendium/HelpPopover.jsx', 'components/AccountMenu.jsx', 'components/FeatureErrorBoundary.jsx',
  'components/UnderDevelopmentMark.jsx', 'components/UnderDevelopment.jsx', 'components/brand/HouseDevice.jsx',
  'components/StaleDeployNotice.jsx', 'components/SessionEvictedBanner.jsx', 'components/CampaignSyncBanner.jsx',
  'components/auth/authUI.jsx', 'components/dossier/DossierTabStrip.jsx', 'components/dossier/DossierGroupTabStrip.jsx',
].map((p) => path.join(SRC, p));
// Named by the chair: always in the table, whatever their count.
const NAMED = new Set(['components/compendium/HelpPopover.jsx', 'components/primitives/Toast.jsx',
  'components/primitives/AvailableAtLaunchPill.jsx', 'components/UnderDevelopmentMark.jsx', 'components/primitives/RefusalNotice.jsx',
  'components/AccountMenu.jsx', 'components/FeatureErrorBoundary.jsx', 'components/primitives/Dialog.jsx',
  'components/primitives/Badge.jsx', 'components/primitives/PageHeader.jsx', 'components/primitives/Button.jsx',
  'components/primitives/InfoPill.jsx'].map((p) => path.join(SRC, p)));
const parts = [
  ...fs.readdirSync(PRIM).filter((f) => f.endsWith('.jsx')).map((f) => path.join(PRIM, f)),
  ...named, AV + '#Loading',
];

// 4. The tests that pin a part: a test file naming the part's file by its base name.
function walk(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== 'node_modules') walk(p, acc); } else if (/\.(test|spec)\.(m?jsx?|tsx?)$/.test(e.name)) acc.push(p);
  }
  return acc;
}
const testFiles = walk(path.join(ROOT, 'tests')).map((f) => [f, read(f)]);
function pins(part) {
  if (part.endsWith('#Loading')) return testFiles.filter(([, s]) => /\bLoading\b/.test(s) && /AppViews/.test(s)).map(([f]) => rel(f));
  const base = path.basename(part).replace(/\.jsx?$/, '');
  const re = new RegExp(`(?:/|['"\\s])${base}(?:\\.jsx?)?['"]`);
  return testFiles.filter(([, s]) => re.test(s)).map(([f]) => rel(f));
}

// 5. States and spoken name, as the source tells them (mechanisms found, not judged).
function states(part) {
  if (part.endsWith('#Loading')) return { hover: '-', focus: '-', pressed: '-', disabled: '-', busy: 'role=status', name: 'text' };
  const s = read(part);
  const has = (re) => re.test(s);
  return {
    hover: [has(/onMouseEnter|onPointerEnter/) && 'js', has(/:hover/) && 'css', has(/oc-m-press|sf-btn/) && 'class'].filter(Boolean).join('+') || '-',
    focus: [has(/focus-visible|:focus/) && 'css', has(/onFocus\b/) && 'js', has(/outline/) && 'outline'].filter(Boolean).join('+') || 'ua',
    pressed: [has(/aria-pressed/) && 'aria-pressed', has(/aria-selected/) && 'aria-selected', has(/aria-checked|checked=/) && 'checked', has(/aria-current/) && 'aria-current', has(/:active|oc-m-press/) && 'active'].filter(Boolean).join('+') || '-',
    disabled: [has(/\bdisabled\b/) && 'disabled', has(/opacity/) && 'opacity'].filter(Boolean).join('+') || '-',
    busy: [has(/aria-busy/) && 'aria-busy', has(/\bbusy\b/) && 'busy', has(/Loader2|sf-spin/) && 'spinner', has(/role=["']status/) && 'role=status'].filter(Boolean).join('+') || '-',
    name: [has(/aria-label=/) && 'aria-label', has(/aria-labelledby/) && 'aria-labelledby', has(/\btitle=/) && 'title', has(/\{children\}/) && 'children'].filter(Boolean).join('+') || 'text',
  };
}

// 6. The table. "sites" = the source files that import the part (its surfaces of mounting).
const allSrc = []; (function w(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const q = path.join(d, e.name); if (e.isDirectory()) w(q); else if (/\.(jsx?|tsx?)$/.test(e.name)) allSrc.push(q); } })(SRC);
const importers = (part) => part.endsWith('#Loading') ? allSrc.filter((f) => f !== AV && /<Loading\b/.test(read(f)) && /import\s*\{[^}]*\bLoading\b/.test(read(f))).length + 1 : allSrc.filter((f) => deps(f).includes(part)).length;
const rows = parts.filter((p) => p.endsWith('#Loading') || fs.existsSync(p)).map((p) => {
  const vs = viewIds.filter((v) => reach[v].has(p));
  const inShell = shell.has(p) || p === AV + '#Loading';
  return { part: p.endsWith('#Loading') ? 'src/AppViews.jsx#Loading' : rel(p), named: NAMED.has(p) || p.endsWith('#Loading'), sites: importers(p), shell: shell.has(p), views: vs, count: vs.length, states: states(p), pins: pins(p) };
}).filter((r) => r.count >= 2 || r.shell || r.named)
  .sort((a, b) => b.count - a.count || a.part.localeCompare(b.part));

// 7. Classes: class selectors in the shared stylesheets used by two or more views.
const sheets = ['index.css', ...fs.readdirSync(path.join(SRC, 'styles')).filter((f) => f.endsWith('.css')).map((f) => 'styles/' + f)]
  .filter((f) => !/siteGrammar|siteWash/.test(f)).map((f) => path.join(SRC, f));
const classes = new Map();
for (const f of sheets) {
  const css = read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/url\([^)]*\)/g, '').replace(/\{[^{}]*\}/g, '{}');
  for (const sel of css.split('{}')) for (const m of sel.matchAll(/\.([a-z][\w-]*)/gi)) (classes.get(m[1]) || classes.set(m[1], new Set()).get(m[1])).add(rel(f));
}
const CLASSNAME_RE = /className=(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\}|\{([^}]*)\})/g;
const usedClasses = new Map();
const usesOf = (f) => {
  if (!usedClasses.has(f)) { const set = new Set(); if (!f.includes('#') && /\.(jsx?|tsx?)$/.test(f)) for (const m of read(f).matchAll(CLASSNAME_RE)) for (const w of (m[1] || m[2] || m[3] || m[4] || '').match(/[a-z][\w-]*/gi) || []) set.add(w); usedClasses.set(f, set); }
  return usedClasses.get(f);
};
const fileText = new Map();
const txt = (f) => { if (!fileText.has(f)) fileText.set(f, f.includes('#') ? '' : read(f)); return fileText.get(f); };
const classRows = [];
for (const [c, from] of classes) {
  if (/^(sg|wash|page-wash)/.test(c) || c.length < 3) continue;
  const vs = viewIds.filter((v) => [...reach[v]].some((f) => usesOf(f).has(c)));
  const sh = [...shell].some((f) => usesOf(f).has(c));
  if (vs.length >= 2) classRows.push({ cls: c, sheet: [...from].join(' '), shell: sh, count: vs.length, views: vs });
}
classRows.sort((a, b) => b.count - a.count || a.cls.localeCompare(b.cls));

// 8. Other component files that draw a field, a select, a checkbox or a tab and are reached by two or more views.
const partSet = new Set(parts);
const controlRe = /<input\b|<select\b|<textarea\b|type=["']checkbox|role=["']tab["']/;
const others = [];
for (const f of new Set(Object.values(reach).flatMap((s) => [...s]))) {
  if (partSet.has(f) || viewRoots.has(f) || !/src\/components\/.*\.jsx$/.test(f) || !controlRe.test(read(f))) continue;
  const vs = viewIds.filter((v) => reach[v].has(f));
  const kinds = ['input', 'select', 'textarea', 'checkbox', 'tab'].filter((k) => new RegExp(k === 'checkbox' ? `type=["']checkbox` : k === 'tab' ? `role=["']tab["']` : `<${k}\\b`).test(read(f)));
  if (vs.length >= 2) others.push({ file: rel(f), count: vs.length, views: vs, kinds, pins: pins(f).length });
}
others.sort((a, b) => b.count - a.count || a.file.localeCompare(b.file));
// 9. Button's variants by site: a literal variant="x", and the names a variant={...} expression holds.
const BTN = path.join(SRC, 'components/primitives/Button.jsx');
const variantSites = {};
for (const f of allSrc) {
  if (!deps(f).includes(BTN)) continue;
  const src = read(f);
  for (const m of src.matchAll(/<Button\b[^<]{0,600}?\bvariant=(?:"(\w+)"|'(\w+)'|\{([^}]*)\})/gs)) {
    const names = m[1] || m[2] ? [m[1] || m[2]] : [...(m[3].matchAll(/['"](\w+)['"]/g))].map((x) => x[1] + (m[3].includes('?') ? ' (by state)' : ''));
    for (const n of names) (variantSites[n] ||= new Set()).add(rel(f));
  }
}
const variants = Object.fromEntries(Object.entries(variantSites).map(([k, v]) => [k, [...v]]));
const out = { variants, views: viewIds, alias: ALIAS, shellFiles: shell.size, rows, classRows, others };
const j = process.argv.indexOf('--json');
if (j > 0) fs.writeFileSync(process.argv[j + 1], JSON.stringify(out, null, 1));
console.log(`views (${viewIds.length}): ${viewIds.join(' ')}`);
console.log(`| part | shell | views | count | sites | hover | focus | pressed/chosen | disabled | busy | spoken name | pins (test files) |`);
console.log('|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const r of rows) {
  const s = r.states;
  console.log(`| \`${r.part}\` | ${r.shell ? 'yes' : 'no'} | ${r.shell ? 'SHELL (every view)' + (r.count ? '; also ' + r.views.length + ' view roots' : '') : r.views.join(', ')} | ${r.count} | ${r.sites} | ${s.hover} | ${s.focus} | ${s.pressed} | ${s.disabled} | ${s.busy} | ${s.name} | ${r.pins.length} |`);
}
console.log(`\nclasses used by two or more views (${classRows.length}):`);
for (const c of classRows) console.log(`| \`.${c.cls}\` | ${c.sheet} | ${c.shell ? 'yes' : 'no'} | ${c.count} | ${c.count === viewIds.length ? 'all' : c.views.join(', ')} |`);
console.log(`\nButton's variants, by the files that ask for each (a "(by state)" name is chosen by an expression):`);
for (const [k, v] of Object.entries(variants).sort((a, b) => b[1].length - a[1].length)) console.log(`| ${k} | ${v.length} |`);
console.log(`\nother files drawing a field, select, checkbox or tab, reached by two or more views (${others.length}):`);
for (const o of others) console.log(`| \`${o.file}\` | ${o.kinds.join('+')} | ${o.count} | ${o.views.join(', ')} | ${o.pins} |`);
