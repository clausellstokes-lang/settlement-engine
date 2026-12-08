// WORDS CHECK B2: the mixed-file check (T-38's ruling on the kind of apostrophe and of quotation mark).
// THE FIND: a changed product file whose printed strings used ONE kind of a mark at the base and use TWO at the tip.
// Also listed (no find): a file that used none at the base and two at the tip; a file mixed at the base already, with the
// kinds its ADDED strings use. Marks: the apostrophe (a ' or ’ inside a word, or after a plural s: "tier's", "Founders’"),
// the double quotation mark (" against “ ”), the single quotation mark (' or ‘ ’ that is not an apostrophe).
// Printed strings: the same reading as check12.mjs (its classifier copied below, unchanged): JSXText, string literals and
// template parts; class 'words' or 'unsure' (code left out); HTML entities decoded. Comments are never strings.
//
// Run from the repository root (needs `npm ci` for @babel/parser):
//   node docs/chair/2026-12-08/seventeenth/words-check/B/tools/mixed.mjs 1aeee92d6a <tip> <out-dir>
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { parse } from '@babel/parser';

const [base, tip, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 28 });
const show = (sha, p) => { try { return git('show', `${sha}:${p}`); } catch { return null; } };
const ENT = { rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', apos: "'", quot: '"', amp: '&', mdash: '—', ndash: '–', nbsp: ' ', hellip: '…', middot: '·', rarr: '→', larr: '←', copy: '©', times: '×', lt: '<', gt: '>' };
const decode = (s) => s.replace(/&([a-z]+);/g, (m, n) => (n in ENT ? ENT[n] : m)).replace(/&#(\d+);/g, (m, d) => String.fromCodePoint(+d)).replace(/&#x([0-9a-f]+);/gi, (m, h) => String.fromCodePoint(parseInt(h, 16)));
const ws = (s) => s.replace(/\s+/g, ' ').trim();
// JSX whitespace rule: lines are trimmed, blank lines dropped, the rest joined by one space.
const jsxPrint = (raw) => { const ls = raw.split(/\r?\n/); const keep = ls.map((l, i) => { let t = l; if (i > 0) t = t.replace(/^\s+/, ''); if (i < ls.length - 1) t = t.replace(/\s+$/, ''); return t; }).filter((t, i) => !(t === '' && ls.length > 1)); return decode(keep.join(' ')); };
// ---------- strings out of a source ----------
const WORD_ATTR = /^(aria-label|aria-description|aria-roledescription|title|placeholder|alt|label|description|heading|subtitle|eyebrow|caption|summary|tooltip|message|cta|text|body|lead|kicker|note)$/;
const CODE_ATTR = /^(className|class|style|href|to|key|id|role|type|rel|target|name|htmlFor|src|srcSet|variant|size|tone|as|tabIndex|viewBox|d|fill|stroke|path|route|view|icon|testId|data-[\w-]+|aria-(hidden|controls|labelledby|describedby|current|expanded|live|haspopup|selected|pressed|modal|atomic|busy|level|orientation|owns)|loading|decoding|method|autoComplete|inputMode|mode|align|width|height|xmlns|fetchPriority|sizes|lang|dir|accept|form|pattern|min|max|step)$/;
const COPY_CALL = /^(t|tr|copy|useCopy|getCopy|translate|copyFor|tCopy|i18n)$/;
function walk(node, parents, visit) {
  if (!node || typeof node.type !== 'string') return;
  visit(node, parents);
  for (const k of Object.keys(node)) {
    if (k === 'loc' || k === 'start' || k === 'end' || k === 'extra' || k === 'leadingComments' || k === 'trailingComments' || k === 'innerComments') continue;
    const v = node[k];
    if (Array.isArray(v)) v.forEach((x) => walk(x, [...parents, node], visit));
    else if (v && typeof v.type === 'string') walk(v, [...parents, node], visit);
  }
}
const contentClass = (s) => {
  const t = s.trim();
  if (!/[A-Za-z]/.test(t)) return t ? 'unsure' : 'code';
  const CSS = /^(-?\d*\.?\d+(px|rem|em|%|vh|vw|s|ms|deg|fr)?|solid|dashed|dotted|none|auto|inherit|avoid|bold|normal|italic|center|left|right|uppercase|lowercase|nowrap|block|flex|grid|inline|hidden|pointer|transparent|#[0-9a-f]{3,8}|var\(--[\w-]+\)|rgba?\([^)]*\))$/i;
  if (t.split(/\s+/).every((w) => CSS.test(w))) return 'code';
  if (/\s/.test(t)) {
    const toks = t.split(/\s+/);
    const cls = toks.filter((w) => /^[a-z0-9:!\-\[\]\/.#%()_]+$/.test(w) && /[-:\/\[]/.test(w)).length;
    if (cls >= Math.ceil(toks.length * 0.6)) return 'code';
    return 'words';
  }
  if (/^[\/#.]|[\/_]|^[a-z]+([A-Z][a-z0-9]*)+$|^[a-z0-9]+(\.[a-zA-Z0-9]+)+$|^[a-z]+(-[a-z0-9]+)+$|^[A-Z0-9_]+$/.test(t)) return 'code';
  return 'unsure';
};
function stringsOf(src, file) {
  const outS = [];
  if (!/\.(jsx?|mjs|tsx?)$/.test(file)) {
    src.split('\n').forEach((l, i) => { const t = l.replace(/<[^>]*>/g, ' ').trim(); if (t) outS.push({ line: i + 1, end: i + 1, kind: 'line', text: t, cls: /^https?:/.test(t) || !/[a-z]/i.test(t) ? 'code' : contentClass(t), ctx: 'non-js line' }); });
    return { list: outS, ast: null };
  }
  let ast;
  try { ast = parse(src, { sourceType: 'module', plugins: ['jsx', 'typescript'], errorRecovery: true }); } catch (e) { return { list: [{ line: 0, end: 0, kind: 'error', text: String(e), cls: 'unsure', ctx: 'parse error' }], ast: null }; }
  const isCopy = /^src\/copy\//.test(file);
  walk(ast.program, [], (n, ps) => {
    const p = ps[ps.length - 1]; const gp = ps[ps.length - 2];
    const ctxOf = () => {
      if (!p) return ['code', 'root'];
      if (p.type === 'ImportDeclaration' || p.type === 'ExportNamedDeclaration' || p.type === 'ExportAllDeclaration') return ['code', 'import'];
      if (p.type === 'JSXAttribute') { const nm = p.name.name && (p.name.name.name || p.name.name); return WORD_ATTR.test(nm) ? ['words', `attr ${nm}`] : CODE_ATTR.test(nm) ? ['code', `attr ${nm}`] : [null, `attr ${nm}`]; }
      if (p.type === 'JSXExpressionContainer' && gp && gp.type === 'JSXAttribute') { const nm = gp.name.name && (gp.name.name.name || gp.name.name); return WORD_ATTR.test(nm) ? ['words', `attr ${nm}`] : CODE_ATTR.test(nm) ? ['code', `attr ${nm}`] : [null, `attr ${nm}`]; }
      if ((p.type === 'ObjectProperty' || p.type === 'ObjectMethod') && p.key === n) return ['code', 'object key'];
      if (p.type === 'ObjectProperty') { const k = p.key.name || p.key.value; return [isCopy ? 'words' : null, `value of ${k}`]; }
      if (p.type === 'BinaryExpression' && /^(===|!==|==|!=|in|instanceof)$/.test(p.operator)) return ['code', 'comparison'];
      if (p.type === 'SwitchCase') return ['code', 'switch case'];
      if (p.type === 'MemberExpression') return ['code', 'member'];
      if (p.type === 'CallExpression' || p.type === 'NewExpression') {
        const c = p.callee; const nm = c.type === 'Identifier' ? c.name : c.type === 'MemberExpression' ? `${c.object.name || ''}.${c.property.name || ''}` : '';
        if (/^console\.|^require$|^import$|^(document|window)\.|querySelector|getElementById|addEventListener|startsWith|endsWith|includes|replace|split|match|test|lazy|import\(/.test(nm) || COPY_CALL.test(nm)) return ['code', `call ${nm}`];
        return [null, `call ${nm}`];
      }
      if (p.type === 'JSXExpressionContainer') return ['words', 'jsx child expression'];
      return [isCopy ? 'words' : null, p.type];
    };
    if (n.type === 'JSXText') {
      const t = jsxPrint(n.value);
      if (!t.trim()) return;
      outS.push({ line: n.loc.start.line, end: n.loc.end.line, kind: 'jsxtext', text: n.value, printed: t.trim(), cls: 'words', ctx: 'JSXText', node: n, parents: ps });
    } else if (n.type === 'StringLiteral') {
      const [c, ctx] = ctxOf();
      outS.push({ line: n.loc.start.line, end: n.loc.end.line, kind: 'str', text: n.value, printed: n.value, cls: c || contentClass(n.value), ctx, node: n, parents: ps });
    } else if (n.type === 'TemplateLiteral') {
      const fake = { type: 'X' }; const [c, ctx] = (() => { const save = n; return ctxOf.call(null, save); })();
      n.quasis.forEach((q) => { const v = q.value.cooked ?? q.value.raw; if (!v.trim()) return; outS.push({ line: q.loc.start.line, end: q.loc.end.line, kind: 'tpl', text: v, printed: v, cls: c || contentClass(v), ctx: `template; ${ctx}`, node: q, parents: [...ps, n] }); });
      void fake;
    }
  });
  return { list: outS, ast };
}

// The printed text of the block a string sits in: the nearest JSX element whose children carry text, flattened as it

// ---------- the marks ----------
const APOS = /(?<=\p{L})['’](?=\p{L})|(?<=s)['’](?=[\s.,;:!?)]|$)/gu;
const kindsOf = (s) => {
  const t = decode(s);
  const k = { 'apostrophe straight': 0, 'apostrophe curly': 0, 'double straight': 0, 'double curly': 0, 'single straight': 0, 'single curly': 0 };
  const rest = t.replace(APOS, (m) => { k[m === "'" ? 'apostrophe straight' : 'apostrophe curly']++; return '\u0000'; });
  for (const ch of rest) {
    if (ch === '"') k['double straight']++;
    else if (ch === '“' || ch === '”') k['double curly']++;
    else if (ch === "'") k['single straight']++;
    else if (ch === '‘' || ch === '’') k['single curly']++;
  }
  return k;
};

// ---------- the changed files and their added lines ----------
const names = git('diff', '--name-only', '--no-renames', base, tip, '--', 'src', 'public', 'index.html').trim().split('\n').filter(Boolean).sort();
const added = new Map();
let cur = null;
for (const l of git('diff', '-U0', '--no-color', '--no-renames', base, tip, '--', 'src', 'public', 'index.html').split('\n')) {
  const f = l.match(/^\+\+\+ b\/(.*)$/); if (f) { cur = f[1]; added.set(cur, new Set()); continue; }
  if (/^\+\+\+ \/dev\/null/.test(l)) { cur = null; continue; }
  const h = l.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/);
  if (h && cur) { const s = +h[1]; const n = h[2] === undefined ? 1 : +h[2]; for (let i = s; i < s + n; i++) added.get(cur).add(i); }
}

const MARKS = ['apostrophe', 'double', 'single'];
const rows = ['file\tmark\tbase straight\tbase curly\ttip straight\ttip curly\tadded straight\tadded curly\tverdict\ttip lines of the kind the base did not print'];
const tally = {};
for (const file of names) {
  const side = (sha) => {
    const src = show(sha, file); if (src === null) return null;
    const { list } = stringsOf(src, file);
    return list.filter((x) => x.cls !== 'code').map((x) => ({ line: x.line, end: x.end, text: x.printed ?? x.text, k: kindsOf(x.printed ?? x.text) }));
  };
  const b = side(base); const t = side(tip);
  for (const m of MARKS) {
    const sum = (list, kind, pick = () => true) => (list ? list.filter(pick).reduce((a, x) => a + x.k[`${m} ${kind}`], 0) : 0);
    const isAdded = (x) => { const a = added.get(file); if (!a) return false; for (let i = x.line; i <= x.end; i++) if (a.has(i)) return true; return false; };
    const bs = sum(b, 'straight'), bc = sum(b, 'curly'), ts = sum(t, 'straight'), tc = sum(t, 'curly');
    const as = sum(t, 'straight', isAdded), ac = sum(t, 'curly', isAdded);
    const bk = (bs > 0) + (bc > 0), tk = (ts > 0) + (tc > 0);
    let verdict;
    if (t === null) verdict = 'file deleted';
    else if (bk === 1 && tk === 2) verdict = 'FIND: one kind at base, two at tip';
    else if (bk === 0 && tk === 2) verdict = 'LISTED: none at base, two at tip';
    else if (bk === 2) verdict = 'mixed at base already';
    else if (bk === 1 && tk === 1 && ((bs > 0) !== (ts > 0))) verdict = 'LISTED: the kind changed';
    else verdict = tk ? 'one kind' : 'none';
    let lines = '';
    if (/^(FIND|LISTED)/.test(verdict) && t) {
      const newKind = bk === 1 ? (bs > 0 ? 'curly' : 'straight') : null;
      lines = t.filter((x) => (newKind ? x.k[`${m} ${newKind}`] : x.k[`${m} straight`] && x.k[`${m} curly`]) > 0)
        .map((x) => `${x.line}: ${x.text.replace(/\s+/g, ' ').trim().slice(0, 90)}`).join(' | ');
    }
    if (bs + bc + ts + tc === 0) continue;
    rows.push([file, m, bs, bc, ts, tc, as, ac, verdict, lines].join('\t'));
    tally[verdict] = (tally[verdict] || 0) + 1;
  }
}
fs.writeFileSync(`${out}/P2-mixed-files.tsv`, rows.join('\n') + '\n');
console.log(JSON.stringify({ files: names.length, rows: rows.length - 1, tally }));
