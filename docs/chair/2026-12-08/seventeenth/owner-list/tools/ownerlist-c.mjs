// OWNER-LIST C: every printed string lane C changed, read from the product at the two commits.
// Copied from part A's ownerlist-a.mjs (lane/owner-list-a-2026-12-08), itself from part B's; part A's changes are
// marked `A:`, part C's `C:`.
//
// Run from the repository root (needs `npm ci` for @babel/parser):
//   node docs/chair/2026-12-08/seventeenth/owner-list/tools/ownerlist-c.mjs extract <base> <tip> <out.tsv>
//   node docs/chair/2026-12-08/seventeenth/owner-list/tools/ownerlist-c.mjs render <out.tsv> <places.tsv> <PART-C.md> <PART-C-CUTS.md>
//
// extract: for each product file the lane changed (src/), parse the file at <base> and at <tip> with
//   `git show <sha>:<file>`, collect every printable unit (a block element's text joined as JSX prints it, a
//   printed attribute, a words string outside JSX), diff base against tip, split changed units into sentences,
//   and label each changed sentence with the builder's row id (parts/*.md and STATE-B.md tables) by its words.
// render: writes the owner's document from the diff and a hand-kept places table (row id -> page, place, wave).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { parse } from '@babel/parser';

const WB = 'docs/chair/2026-12-08/seventeenth/words-build';
const sh = (args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] });
const show = (sha, f) => { try { return sh(['show', `${sha}:${f}`]); } catch { return null; } };

// ---------- printable units ----------
const INLINE = new Set(['a', 'em', 'strong', 'i', 'b', 'span', 'code', 'abbr', 'kbd', 'sup', 'sub', 'small', 'mark',
  'q', 'cite', 'dfn', 'br', 'A', 'Link', 'ExtLink', 'Term', 'Em', 'InlineLink', 's', 'u', 'time']);
const NOT_PRINTED_ATTR = /^(className|id|key|href|to|src|type|role|data-.*|variant|size|name|rel|target|as|htmlFor|style|icon|tone|kind|mode|path|route|viewBox|d|fill|stroke|xmlns|width|height|x|y|cx|cy|r|points|transform|strokeWidth|fontSize|textAnchor|dominantBaseline|opacity|anchor|section|tab|view|testId|autoComplete|inputMode|method|action|value|defaultValue|loading|decoding|sizes|srcSet|media|lang|dir|tabIndex|accept|pattern|step|min|max|form|align|justify|gap|color|bg|layout|placement|side|level|ratio|aspect|fit|position|slot|ref|onClick|eyebrowId|labelledBy|aria-labelledby|aria-describedby|aria-controls|aria-hidden|aria-current|aria-expanded|aria-live|aria-modal|aria-pressed|aria-selected|aria-haspopup|aria-invalid|aria-required|aria-busy|aria-atomic|aria-relevant|aria-orientation|aria-level|aria-setsize|aria-posinset|aria-valuenow|aria-valuemin|aria-valuemax|aria-checked|aria-disabled|aria-readonly|aria-multiline|aria-sort|aria-colcount|aria-rowcount|strokeLinecap|strokeLinejoin|clipPath|filter|mask|marker|gradientUnits|offset|stopColor|preserveAspectRatio|focusable)$/;

function cleanJSXText(raw) {
  const lines = raw.split(/\r\n|\n|\r/);
  let last = 0;
  for (let i = 0; i < lines.length; i++) if (/[^ \t]/.test(lines[i])) last = i;
  let out = '';
  for (let i = 0; i < lines.length; i++) {
    let l = lines[i].replace(/\t/g, ' ');
    if (i !== 0) l = l.replace(/^ +/, '');
    if (i !== lines.length - 1) l = l.replace(/ +$/, '');
    if (l) { if (i !== last) l += ' '; out += l; }
  }
  return decodeEntities(out);
}
function decodeEntities(s) {
  const map = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘',
    ldquo: '“', rdquo: '”', mdash: '—', ndash: '–', hellip: '…', middot: '·', rarr: '→',
    larr: '←', times: '×', copy: '©', thinsp: ' ', shy: '' };
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') return String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1));
    return e in map ? map[e] : m;
  });
}
const elName = (n) => {
  const o = n.openingElement?.name; if (!o) return '';
  return o.type === 'JSXIdentifier' ? o.name : o.type === 'JSXMemberExpression' ? o.property.name : '';
};
function exprText(e, src) {
  if (!e || e.type === 'JSXEmptyExpression') return '';
  if (e.type === 'StringLiteral') return e.value;
  if (e.type === 'TemplateLiteral') return tmpl(e, src);
  if (e.type === 'BinaryExpression' && e.operator === '+') return exprText(e.left, src) + exprText(e.right, src);
  if (e.type === 'JSXElement' || e.type === 'JSXFragment') return printed(e, src);
  const s = src.slice(e.start, e.end).replace(/\s+/g, ' ');
  return `{${s.length > 60 ? s.slice(0, 57) + '...' : s}}`;
}
function tmpl(t, src) {
  let s = '';
  t.quasis.forEach((q, i) => { s += q.value.cooked ?? q.value.raw; if (t.expressions[i]) s += exprText(t.expressions[i], src); });
  return s;
}
function printed(node, src) {
  let s = '';
  for (const c of node.children || []) {
    if (c.type === 'JSXText') s += cleanJSXText(c.value);
    else if (c.type === 'JSXExpressionContainer') s += exprText(c.expression, src);
    else if (c.type === 'JSXElement' || c.type === 'JSXFragment') {
      const nm = c.type === 'JSXElement' ? elName(c) : '';
      if (nm === 'br') s += ' ';
      else if (c.type === 'JSXFragment' || INLINE.has(nm)) s += printed(c, src);
      else s += ' ' + printed(c, src) + ' ';
    }
  }
  return s;
}
const hasDirectText = (n) => (n.children || []).some((c) => (c.type === 'JSXText' && /\S/.test(c.value)) ||
  (c.type === 'JSXExpressionContainer' && ['StringLiteral', 'TemplateLiteral'].includes(c.expression.type)));

function units(code, file) {
  let ast;
  try {
    ast = parse(code, { sourceType: 'module', plugins: ['jsx', 'classProperties', 'optionalChaining', 'topLevelAwait'], errorRecovery: true });
  } catch (e) { throw new Error(`${file}: ${e.message}`); }
  const out = []; const seenEl = new Set(); const consumed = new Set();
  const line = (n) => n.loc.start.line;
  function visit(n, parents) {
    if (!n || typeof n.type !== 'string') return;
    if (n.type === 'JSXElement' && hasDirectText(n)) {
      let u = n; let i = parents.length - 1;
      while (INLINE.has(elName(u)) && i >= 0) {
        const p = parents[i];
        if (p.type === 'JSXElement') { u = p; i--; continue; }
        if (p.type === 'JSXFragment') { i--; continue; }
        break;
      }
      if (!seenEl.has(u)) {
        seenEl.add(u);
        const t = printed(u, code).replace(/\s+/g, ' ').trim();
        if (/[A-Za-z]/.test(t)) out.push({ kind: `<${elName(u) || 'frag'}>`, text: t, line: line(u), start: u.start, end: u.end });
      }
    }
    if (n.type === 'CallExpression' && n.callee.name === 'supportMailto' && n.arguments[0]?.type === 'StringLiteral') {
      out.push({ kind: '@mail-subject', text: n.arguments[0].value, line: line(n), start: n.start, end: n.end });
    }
    if (n.type === 'JSXAttribute') {
      const nm = n.name.type === 'JSXNamespacedName' ? `${n.name.namespace.name}:${n.name.name.name}` : n.name.name;
      const v = n.value;
      if (v) markConsumed(v);
      if (!NOT_PRINTED_ATTR.test(nm) && v) {
        let t = null;
        if (v.type === 'StringLiteral') t = v.value;
        else if (v.type === 'JSXExpressionContainer' && ['StringLiteral', 'TemplateLiteral', 'BinaryExpression'].includes(v.expression.type)) t = exprText(v.expression, code);
        if (t && /[A-Za-z]{2}/.test(t) && /\s|^[A-Z]/.test(t.trim())) out.push({ kind: `@${nm}`, text: t.replace(/\s+/g, ' ').trim(), line: line(n), start: n.start, end: n.end });
      }
    }
    if ((n.type === 'StringLiteral' || n.type === 'TemplateLiteral' || (n.type === 'BinaryExpression' && n.operator === '+')) && !consumed.has(n)) {
      const p = parents[parents.length - 1];
      const inJSX = parents.some((q) => q.type === 'JSXElement' || q.type === 'JSXAttribute');
      const isKey = p && (p.type === 'ObjectProperty' || p.type === 'ClassProperty') && p.key === n && !p.computed;
      const skip = !p || inJSX || isKey || p.type === 'ImportDeclaration' || p.type === 'ExportNamedDeclaration' || p.type === 'ExportAllDeclaration' ||
        (p.type === 'CallExpression' && p.arguments[0] === n && /^(t|require|import|tr|key|get|has|includes|startsWith|endsWith|split|replace|join|querySelector|getElementById|addEventListener|track|log|warn|error|matchMedia)$/.test(p.callee.property?.name || p.callee.name || ''));
      if (!skip && (n.type !== 'BinaryExpression' || isStrCat(n))) {
        markConsumed(n);
        const t = (n.type === 'StringLiteral' ? n.value : exprText(n, code)).replace(/\s+/g, ' ').trim();
        if (/[A-Za-z]{2}/.test(t) && /\s/.test(t) && !/^[a-z0-9_.\-/:#?=&]+$/i.test(t) && !/^(@|\.|\/|https?:)/.test(t)) {
          const keyName = p && p.type === 'ObjectProperty' ? (p.key.name || p.key.value || '') : '';
          out.push({ kind: keyName ? `.${keyName}` : 'str', text: t, line: line(n), start: n.start, end: n.end });
        }
      }
    }
    for (const k of Object.keys(n)) {
      if (k === 'loc' || k === 'start' || k === 'end' || k === 'extra' || k === 'leadingComments' || k === 'trailingComments' || k === 'innerComments') continue;
      const v = n[k];
      if (Array.isArray(v)) v.forEach((x) => visit(x, [...parents, n]));
      else if (v && typeof v.type === 'string') visit(v, [...parents, n]);
    }
  }
  function markConsumed(v) {
    const st = [v];
    while (st.length) { const x = st.pop(); if (!x || typeof x !== 'object') continue; if (x.type) consumed.add(x); for (const k of Object.keys(x)) if (k !== 'loc') { const y = x[k]; if (Array.isArray(y)) st.push(...y); else if (y && typeof y.type === 'string') st.push(y); } }
  }
  function isStrCat(b) { return b.type === 'StringLiteral' || b.type === 'TemplateLiteral' || (b.type === 'BinaryExpression' && b.operator === '+' && (isStrCat(b.left) || isStrCat(b.right))); }
  visit(ast.program, []);
  // nested block elements: a unit that is a block inside another unit's span is reported on its own; the outer keeps
  // only its own direct text, so strip inner units' text from outer units.
  out.sort((a, b) => a.start - b.start || b.end - a.end);
  for (const u of out) {
    if (!u.kind.startsWith('<')) continue;
    for (const v of out) if (v !== u && v.kind.startsWith('<') && v.start > u.start && v.end <= u.end && u.text.includes(v.text)) u.text = u.text.replace(v.text, '‹›');
    u.text = u.text.replace(/(\s*‹›\s*)+/g, ' ‹› ').trim();
  }
  return out.filter((u) => /[A-Za-z]{2}/.test(u.text.replace(/‹›/g, '')));
}

// ---------- diff ----------
const norm = (s) => s.replace(/[‘’ʼ]/g, "'").replace(/[“”]/g, '"').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();
function lcs(a, b, eq) {
  const n = a.length, m = b.length; const T = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = eq(a[i], b[j]) ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const ops = []; let i = 0, j = 0;
  while (i < n && j < m) { if (eq(a[i], b[j])) { ops.push(['=', i++, j++]); } else if (T[i + 1][j] >= T[i][j + 1]) ops.push(['-', i++, null]); else ops.push(['+', null, j++]); }
  while (i < n) ops.push(['-', i++, null]); while (j < m) ops.push(['+', null, j++]);
  return ops;
}
function sentences(t) {
  return t.split(/(?<=[.?!:;)"”’])\s+(?=[A-Z“"(‹{])|\s*‹›\s*/).map((s) => s.trim()).filter((s) => s && s !== '‹›');
}
function sim(a, b) { // word overlap
  const A = new Set(norm(a).toLowerCase().split(/\W+/).filter(Boolean)), B = new Set(norm(b).toLowerCase().split(/\W+/).filter(Boolean));
  let k = 0; for (const w of A) if (B.has(w)) k++; return k / Math.max(1, Math.max(A.size, B.size));
}

// ---------- the builder's rows ----------
function builderRows() {
  const rows = [];
  // C: the builder's old and new are in STATE-C.md's tables only (ROWS-C.tsv holds no wording: ruling, table, row,
  // verdict, status, file); a table's ruling is the nearest heading above it that names one (RULED-n).
  const files = [`${WB}/STATE-C.md`];
  for (const f of files) {
    let hdr = null; let sec = '';
    for (const l of fs.readFileSync(f, 'utf8').split('\n')) {
      if (/^#/.test(l)) { const m = l.match(/RULED-\d+/); sec = m ? m[0] : ''; }
      if (!l.startsWith('|')) { hdr = null; continue; }
      const cells = l.split(/(?<!\\)\|/).slice(1, -1).map((c) => c.trim());
      if (/^-+$/.test(cells[0])) continue;
      if (!hdr) { hdr = cells.map((c) => c.toLowerCase()); continue; }
      const g = (k) => { const i = hdr.indexOf(k); return i < 0 ? '' : cells[i] || ''; };
      if (!hdr.includes('old') || !hdr.includes('new')) continue;
      rows.push({ src: f.split('/').pop(), ruling: g('ruling') || sec, id: g('row'), page: g('page'), where: g('where'), old: g('old'), new: g('new'), status: g('status') });
    }
  }
  return rows;
}
const frag = (s) => norm(s.replace(/`/g, '')).toLowerCase().replace(/^\(|\)$/g, '').split(/\s*(?:\.\.\.|…|"\s*\/\s*"|\s\/\s)\s*/).map((x) => x.replace(/^["']|["']$/g, '').trim()).filter((x) => x.length >= 12);
function label(sent, side, rows) {
  const s = norm(sent).toLowerCase(); let best = null, bestLen = 0;
  for (const r of rows) {
    const cell = side === '-' ? r.old : r.new;
    for (const q of frag(cell)) {
      if (s.includes(q) || (q.length > 30 && q.includes(s) && s.length > 20)) { const L = Math.min(q.length, s.length); if (L > bestLen) { bestLen = L; best = r; } }
    }
  }
  return best;
}

// ---------- extract ----------
function extract(base, tip, outPath) {
  // A: only files the lane's own (non-merge, first-parent) commits touched; a sentence a merge changed is removed below.
  const own = sh(['log', '--first-parent', '--no-merges', '--format=%H', `${base}..${tip}`]).split('\n').filter(Boolean);
  const merges = sh(['log', '--first-parent', '--merges', '--format=%H', `${base}..${tip}`]).split('\n').filter(Boolean);
  const ownFiles = new Set(own.flatMap((c) => sh(['diff-tree', '--no-commit-id', '--name-only', '-r', c]).split('\n')));
  const files = sh(['diff', '--name-only', `${base}..${tip}`, '--', 'src/']).split('\n').filter((f) => /\.(jsx?|mjs)$/.test(f) && ownFiles.has(f));
  const rows = builderRows();
  const mergeSet = new Set();
  for (const m of merges) for (const f of sh(['diff', '--name-only', `${m}^1`, m, '--', ...files]).split('\n').filter(Boolean)) {
    const a = show(`${m}^1`, f), b = show(m, f); const ua = a ? units(a, f) : [], ub = b ? units(b, f) : [];
    const sa = new Set(ua.flatMap((u) => sentences(u.text).map(norm))), sb = new Set(ub.flatMap((u) => sentences(u.text).map(norm)));
    for (const x of sa) if (!sb.has(x)) mergeSet.add(`${f}|-|${x}`);
    for (const x of sb) if (!sa.has(x)) mergeSet.add(`${f}|+|${x}`);
  }
  let removed = 0;
  const out = [['key', 'file', 'side', 'bline', 'tline', 'kind', 'id', 'idsrc', 'ruling', 'text', 'section', 'where'].join('\t')]; // C: `where`, the builder's place for the row
  for (const f of files) {
    const a = show(base, f), b = show(tip, f);
    const ua = a ? units(a, f) : [], ub = b ? units(b, f) : [];
    const ops = lcs(ua, ub, (x, y) => norm(x.text) === norm(y.text));
    // group runs of -/+ and pair by similarity
    let k = 0;
    while (k < ops.length) {
      if (ops[k][0] === '=') { k++; continue; }
      const del = [], add = [];
      while (k < ops.length && ops[k][0] !== '=') { if (ops[k][0] === '-') del.push(ua[ops[k][1]]); else add.push(ub[ops[k][2]]); k++; }
      const pairs = []; const usedAdd = new Set();
      for (const d of del) {
        let bj = -1, bs = 0.34;
        add.forEach((x, j) => { if (!usedAdd.has(j)) { const s = sim(d.text, x.text); if (s > bs) { bs = s; bj = j; } } });
        if (bj >= 0) { usedAdd.add(bj); pairs.push([d, add[bj]]); } else pairs.push([d, null]);
      }
      add.forEach((x, j) => { if (!usedAdd.has(j)) pairs.push([null, x]); });
      pairs.sort((p, q) => ((p[0] || p[1]).line - (q[0] || q[1]).line));
      for (const [d, x] of pairs) {
        const sd = d ? sentences(d.text) : [], sx = x ? sentences(x.text) : [];
        const so = lcs(sd, sx, (p, q) => norm(p) === norm(q));
        for (const [op, i, j] of so) {
          if (op === '=') continue;
          const t = op === '-' ? sd[i] : sx[j];
          if (mergeSet.has(`${f}|${op}|${norm(t)}`)) { removed++; continue; } // A: a merge brought this change
          const r = label(t, op, rows);
          out.push([`k${out.length}`, f, op, d ? d.line : '', x ? x.line : '', (d || x).kind, r ? r.id : '?', r ? r.src : '', r ? (r.ruling || r.id.split(' ')[0]) : '', t, ((op === '-' ? d : x) || d || x).section || '', r ? r.where.replace(/\t/g, ' ') : ''].join('\t'));
        }
      }
    }
  }
  const R = out.slice(1).map((l) => l.split('\t'));
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < R.length; i++) {
    if (R[i][6] !== '?') continue;
    for (const j of [i - 1, i + 1]) { const o = R[j]; if (o && o[6] !== '?' && o[1] === R[i][1] && (o[3] === R[i][3] && o[3] !== '' || o[4] === R[i][4] && o[4] !== '')) { R[i][6] = o[6]; R[i][7] = '(inherited)'; R[i][8] = o[8]; break; } }
  }
  out.splice(1, R.length, ...R.map((r) => r.join('\t')));
  fs.writeFileSync(outPath, out.join('\n') + '\n');
  console.log(`${out.length - 1} changed sentences in ${files.length} files -> ${outPath}; ${removed} removed as a merge's`);
}

// ---------- render ----------
const PAGES = [ // C: lane C's pages, in the order a visitor meets them (the first match wins; places-c.tsv overrides)
  ['The frame of every page', /campaignEntryReporting|campaignLoadSession|App\.jsx|main\.jsx|AccountMenu|footer|Banner|FeedbackWidget|FeatureErrorBoundary|AvailableAtLaunchDialog|routes\.js|auth\.js/],
  ['The Account page', /Account|account\/|PrivacySettings|emailPreferences|FounderChairBio/],
  ['The Library', /SettlementsPanel|settlements\/|library|LibraryToolbar|campaign|Campaign|tableLedger|tableClerk|surveyor/],
  ['The DM Screen', /screen\/|DmScreen/],
  ['The Surveyor\u2019s workshop', /^$/], // C2: RULED-10's rows that print on none of the pages above (places-c.tsv names them)
  ['Behind a closed door', /^$/],
  ['Changed, and printed nowhere today', /^$/],
];
const KIND = (k) => /^@title|^@heading|^\.heading|^\.title|^<h\d>/.test(k) ? 'the heading' : /eyebrow/.test(k) ? 'the small label above the heading' :
  /subtitle|subhead|thesisSub/.test(k) ? 'the line under the heading' : /^<li>/.test(k) ? 'a list item' : /^<button>|^<Button>/.test(k) ? 'a button' :
  /^<blockquote>/.test(k) ? 'the pull quote' : /claim|mechanism|receipt/.test(k) ? `a card’s ${k.slice(1)}` : /^\.a$/.test(k) ? 'the answer' : /^\.q$/.test(k) ? 'the question' :
  /^<Caption>/.test(k) ? 'the caption' : /^<Tip>/.test(k) ? 'the note box' : /^<Insight>/.test(k) ? 'the card’s text' : 'the text';
function render(diffPath, placesPath, partPath, cutsPath) {
  const tsv = (p) => { const [h, ...ls] = fs.readFileSync(p, 'utf8').replace(/\n+$/, '').split('\n'); const H = h.split('\t'); return ls.filter((l) => l && !l.startsWith('#')).map((l) => Object.fromEntries(l.split('\t').map((v, i) => [H[i], v]))); };
  const diff = tsv(diffPath); const ov = tsv(placesPath);
  // A: `key:<file>:<path>` in a HAND row's old/new is read from keys-a.tsv (keydiff-a.mjs: the copy file imported at
  // each commit), so a whole value is quoted from the product, not retyped. A key unchanged at both commits is an error.
  const keysPath = placesPath.replace(/places-c\.tsv$/, 'keys-c.tsv');
  const KEYS = new Map(fs.existsSync(keysPath) ? fs.readFileSync(keysPath, 'utf8').split('\n').filter(Boolean).map((l) => { const c = l.split('\t'); return [`${c[0]}:${c[1]}`, [c[2], c[3]]]; }) : []);
  for (const o of ov) for (const [col, i] of [['old', 0], ['new', 1]]) {
    if (!/^key:/.test(o[col] || '')) continue;
    const v = KEYS.get(o[col].slice(4)); if (!v) throw new Error(`no changed key ${o[col]}`);
    o[col] = v[i] === '(none)' ? '' : v[i];
  }
  const byKey = new Map(), byId = new Map();
  const SUBST = ov.filter((o) => o.match === 'SUBST').map((o) => [o.place, o.note]);
  for (const o of ov) { if (/^k\d+$/.test(o.match)) byKey.set(o.match, o); else if (!['SUBST', 'PAGE', 'HAND'].includes(o.match)) { if (!byId.has(o.match)) byId.set(o.match, []); byId.get(o.match).push(o); } }
  const idOv = (id, side, fp) => (byId.get(id) || []).find((o) => (!o.side || o.side === side) && (!o.page || o.page === 'SKIP' || o.page === fp));
  const groups = new Map();
  diff.forEach((d, n) => {
    const fp = (PAGES.find(([, re]) => re.test(d.file)) || ['UNPLACED'])[0];
    const o = byKey.get(d.key) || idOv(d.id, d.side, fp) || {};
    const page = o.page || (PAGES.find(([, re]) => re.test(d.file)) || ['UNPLACED'])[0];
    if (page === 'SKIP') return;
    const label = o.group || o.id || d.id;
    const gk = `${page}|${label}`;
    if (!groups.has(gk)) groups.set(gk, { page, label, n, o: (byId.get(label) || []).find((x) => (x.place || x.note || x.mark || x.order) && (!x.page || x.page === page)) || o, d, old: [], neu: [], rulings: new Set() });
    const g = groups.get(gk); let tx = d.text; for (const [a, b] of SUBST) tx = tx.split(a).join(b); (d.side === '-' ? g.old : g.neu).push(tx); if (d.ruling && d.ruling !== '(inherited)') g.rulings.add(d.ruling);
  });
  // HAND rows: a string the extractor cannot collect (a one-word title, a JSX ternary), read by hand at the product's line.
  ov.filter((o) => o.match === 'HAND').forEach((o, i) => groups.set(`${o.page}|${o.id}`, { page: o.page, label: o.id, n: 1e6 + i, o, d: { kind: '', section: '' }, old: [], neu: [], rulings: new Set() }));
  const order = PAGES.map(([p]) => p).concat('UNPLACED');
  const gs = [...groups.values()].sort((a, b) => order.indexOf(a.page) - order.indexOf(b.page) || (+a.o.order || a.n) - (+b.o.order || b.n));
  const q = (s) => `“${s}”`;
  const wc = (s) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  const head = fs.readFileSync(placesPath.replace(/\.tsv$/, '.head.md'), 'utf8');
  const pageNotes = Object.fromEntries(ov.filter((o) => o.match === 'PAGE').map((o) => [o.page, o.note]));
  let body = ''; let cuts = '# OWNER-LIST C: the long cuts, whole\n\nEach passage is quoted whole as the product printed it at the base commit, under its row id in PART-C.md.\n';
  let page = null; const counts = {}; const per = {}; const W = {};
  for (const g of gs) {
    if (g.page !== page) { page = g.page; body += `\n## ${page}\n`; if (pageNotes[page]) body += `\n${pageNotes[page]}\n`; }
    // an `old`/`new` column on the group's row replaces the joined sentences (a label and its line, a split sentence).
    let old = g.o.old || g.old.join(' '), neu = g.o.new || g.neu.join(' ');
    for (const [x, y] of SUBST) { old = old.split(x).join(y); neu = neu.split(x).join(y); } // A: SUBST in HAND rows too
    const mark = g.o.mark || (old && neu ? 'CHANGED' : old ? 'CUT' : 'NEW');
    const wave = g.o.wave || (/legal/.test(page) ? 'legal' : 'wave 1');
    W[page] = W[page] || [0, 0]; W[page][0] += mark === 'NEW' ? 0 : wc(old); W[page][1] += mark === 'CUT' ? 0 : wc(neu); // A: words of the rows
    counts[mark] = (counts[mark] || 0) + 1; per[page] = per[page] || {}; per[page][mark] = (per[page][mark] || 0) + 1;
    const place = g.o.place || `${KIND(g.d.kind)}${g.d.section ? ` under ${q(g.d.section)}` : ''}`;
    body += `\n${place[0].toUpperCase() + place.slice(1)}${g.o.with ? ' (with the row above)' : ''}\n`;
    if (mark !== 'NEW') {
      if (mark === 'CUT' && wc(old) > 60) {
        const w = old.split(/\s+/);
        body += `OLD (${wc(old)} words, whole in the cuts file): ${q(w.slice(0, 10).join(' ') + ' … ' + w.slice(-10).join(' '))}\n`;
        cuts += `\n## ${g.label} (${page})\n\n${q(old)}\n`;
      } else body += `OLD: ${/^\(/.test(old) ? old : q(old)}\n`; // a parenthesis: what printed was not the site's sentence
    }
    if (mark !== 'CUT' && neu) body += `NEW: ${q(neu)}\n`;
    if (g.o.note) body += `${g.o.note}\n`;
    body += `${mark} · ${g.label} · ${wave}\n`;
  }
  const cnt = (o) => Object.entries(o || {}).map(([k, v]) => `${v} ${k.toLowerCase()}`).join(', ');
  const nrows = (o) => Object.values(o || {}).reduce((a, b) => a + b, 0);
  let md = head.replace('{COUNTS}', cnt(counts)).replace(/\{COUNTS:([^}]+)\}/g, (_, p) => `${nrows(per[p])} rows: ${cnt(per[p])}`).replace(/\{WORDS:([^}]+)\}/g, (_, p) => `${(W[p] || [0])[0]} before, ${(W[p] || [0, 0])[1]} after`);
  md += body;
  const tail = placesPath.replace(/\.tsv$/, '.tail.md');
  if (fs.existsSync(tail)) md += '\n' + fs.readFileSync(tail, 'utf8');
  fs.writeFileSync(partPath, md); fs.writeFileSync(cutsPath, cuts);
  console.log(JSON.stringify(per));
}

const [cmd, ...args] = process.argv.slice(2);
if (cmd === 'extract') extract(...args);
else if (cmd === 'render') render(...args);
else console.error('usage: extract <base> <tip> <out.tsv> | render <diff.tsv> <places.tsv> <PART.md> <CUTS.md>');
