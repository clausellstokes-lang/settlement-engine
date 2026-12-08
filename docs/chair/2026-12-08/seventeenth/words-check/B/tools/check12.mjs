// WORDS CHECK B, parts 1 and 2 (one script).
// Part 1: every string a person can read that the lane added, removed or changed maps to ONE row.
// Part 2: every row so built prints its ruled new words character for character at the tip.
//
// Run from the repository root (needs `npm ci` for @babel/parser):
//   node docs/chair/2026-12-08/seventeenth/words-check/B/tools/check12.mjs \
//     1aeee92d6a <tip> ../chair/docs/chair/2026-12-05/sixteenth/site-look-research/words <frame-dir> \
//     ../chair/docs/chair/2026-12-08/seventeenth/CHAIR-HANDOFF-SEVENTEENTH.md <out-dir>
// <frame-dir> holds PAGE-frame.md and PAGE-early-access.md as `git show 4b75e67c13:<words>/<file>` gives them.
//
// HOW THE JOIN'S MERGED CHANGES ARE LEFT OUT: the base is the merge base of the tip and lane/fourth-join-2026-12-06,
// which is the join tip the lane merged (1aeee92d6a). Every commit the merge brought in is an ancestor of the base,
// so `git diff <base> <tip>` holds only what the lane's own commits (and the merge's resolution) changed.
//
// HOW A STRING A PERSON READS IS TOLD FROM CODE: each changed file is parsed at base and at tip (@babel/parser, jsx).
// A string is a JSXText node, a string literal, or a template literal's fixed part, whose lines touch a changed line.
// It is CODE when its place says so (import source, className/href/to/key/id/role/type/... attribute, object key,
// comparison operand, console call, a copy-key lookup) or its content does (no letters; one token shaped like a path,
// an identifier, a key or a class list). It is WORDS when its place prints (JSXText; aria-label, title, placeholder,
// alt, label attributes; a value in src/copy/*) or it has two words or more. The rest is UNSURE and listed for reading.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { parse } from '@babel/parser';

const [base, tip, wordsDir, frameDir, handoff, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 28 });
const show = (sha, p) => { try { return git('show', `${sha}:${p}`); } catch { return null; } };

// ---------- normalising ----------
const ENT = { rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', apos: "'", quot: '"', amp: '&', mdash: '—', ndash: '–', nbsp: ' ', hellip: '…', middot: '·', rarr: '→', larr: '←', copy: '©', times: '×', lt: '<', gt: '>' };
const decode = (s) => s.replace(/&([a-z]+);/g, (m, n) => (n in ENT ? ENT[n] : m)).replace(/&#(\d+);/g, (m, d) => String.fromCodePoint(+d)).replace(/&#x([0-9a-f]+);/gi, (m, h) => String.fromCodePoint(parseInt(h, 16)));
const ws = (s) => s.replace(/\s+/g, ' ').trim();
// JSX whitespace rule: lines are trimmed, blank lines dropped, the rest joined by one space.
const jsxPrint = (raw) => { const ls = raw.split(/\r?\n/); const keep = ls.map((l, i) => { let t = l; if (i > 0) t = t.replace(/^\s+/, ''); if (i < ls.length - 1) t = t.replace(/\s+$/, ''); return t; }).filter((t, i) => !(t === '' && ls.length > 1)); return decode(keep.join(' ')); };
const loose = (s) => ws(s.replace(/[‘’ʼ]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/…/g, '...').replace(/ /g, ' ')).toLowerCase();
const cellClean = (c) => c.replace(/\\\|/g, '|').replace(/<br\s*\/?>/g, ' ').replace(/^\*\*|\*\*$/g, '');
const ph = (s) => s.replace(/\{[^{}]*\}/g, '{}'); // a placeholder prints as {} on both sides

// ---------- the tables ----------
const tableFiles = fs.readdirSync(wordsDir).filter((f) => /\.md$/.test(f) && !/^(RULED-|STATE|WORDS-RULES)/.test(f)).map((f) => path.join(wordsDir, f))
  .concat(fs.readdirSync(frameDir).filter((f) => /\.md$/.test(f)).map((f) => path.join(frameDir, f)));
const cells = (l) => l.replace(/^\|/, '').replace(/\|\s*$/, '').split(/(?<!\\)\|/).map((c) => cellClean(c.trim()));
const rows = [];
for (const f of tableFiles) {
  const lines = fs.readFileSync(f, 'utf8').split('\n');
  let head = null; let section = '';
  lines.forEach((l, i) => {
    if (/^#{1,4} /.test(l)) section = l.replace(/^#+ /, '').slice(0, 50);
    if (!l.startsWith('|')) { head = null; return; }
    if (/^\|[\s\-|:]+\|?$/.test(l)) return;
    const c = cells(l);
    if (!head) { head = c; return; }
    const col = (re) => head.findIndex((h) => re.test(h));
    const iId = col(/^(Row|#|No\.?)$/);
    if (iId < 0) return;
    const iFile = col(/File|Line|Where|Page and line|Attached/);
    const iOld = col(/^(Today|Old|The line today|The line|The sentence|Today \(as|What it prints|The words|The promise|The term|Pair)/);
    const iNew = col(/^(New|Ruled form|Smallest change|One sentence|Proposed|A form that would hold|The form for a new reader|Fact kept)/);
    const iMark = col(/^(Mark|Verdict|Class|Kind|Under rule C)$/);
    rows.push({ table: path.basename(f), section, line: i + 1, id: c[iId], file: iFile >= 0 ? c[iFile] : '', old: iOld >= 0 ? c[iOld] : '', neu: iNew >= 0 ? c[iNew] : '', mark: iMark >= 0 ? c[iMark] : '', all: c.join(' | ') });
  });
}
// The rulings and the handoff: every line, with the row ids it names, for words a ruling gives itself.
const rulingLines = [];
for (const f of fs.readdirSync(wordsDir).filter((x) => /^RULED-\d+\.md$/.test(x))) {
  fs.readFileSync(path.join(wordsDir, f), 'utf8').split('\n').forEach((l, i) => rulingLines.push({ src: `${f}:${i + 1}`, text: l }));
}
let tHead = '';
fs.readFileSync(handoff, 'utf8').split('\n').forEach((l, i) => { const m = l.match(/\*\*(T-\d+)/); if (m) tHead = m[1]; rulingLines.push({ src: `HANDOFF ${tHead}:${i + 1}`, text: l }); });

// ---------- the diff ----------
const diff = git('diff', '-U0', '--no-color', '--no-renames', base, tip, '--', 'src', 'public', 'index.html');
const files = new Map(); let cur = null;
for (const l of diff.split('\n')) {
  let m;
  if ((m = l.match(/^diff --git a\/(\S+) b\/(\S+)/))) { cur = { a: m[1], b: m[2], del: new Set(), add: new Set(), status: 'M' }; files.set(m[2], cur); continue; }
  if (!cur) continue;
  if (/^deleted file/.test(l)) cur.status = 'D';
  if (/^new file/.test(l)) cur.status = 'A';
  if ((m = l.match(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/))) {
    const [o, on, n, nn] = [+m[1], m[2] === undefined ? 1 : +m[2], +m[3], m[4] === undefined ? 1 : +m[4]];
    for (let k = 0; k < on; k += 1) cur.del.add(o + k);
    for (let k = 0; k < nn; k += 1) cur.add.add(n + k);
  }
}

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
// prints (inline elements joined, a variable printed as {}); for a literal, its '+' chain joined.
function flatten(el) {
  let s = '';
  for (const ch of el.children || []) {
    if (ch.type === 'JSXText') s += jsxPrint(ch.value).replace(/^\s+|\s+$/g, (m) => (m ? ' ' : ''));
    else if (ch.type === 'JSXExpressionContainer') {
      const e = ch.expression;
      if (e.type === 'StringLiteral') s += e.value;
      else if (e.type === 'TemplateLiteral' && e.expressions.length === 0) s += e.quasis[0].value.cooked;
      else if (e.type === 'JSXEmptyExpression') s += '';
      else s += '{}';
    } else if (ch.type === 'JSXElement' || ch.type === 'JSXFragment') s += flatten(ch);
  }
  return s;
}
function blockOf(item) {
  if (item.kind === 'jsxtext') {
    const ps = item.parents; let el = null;
    for (let i = ps.length - 1; i >= 0; i -= 1) { if (ps[i].type === 'JSXElement' || ps[i].type === 'JSXFragment') { el = ps[i]; break; } }
    if (!el) return item.printed;
    // climb past inline elements so a sentence split by a link or <strong> is joined
    const INLINE = /^(a|A|Strong|Em|Link|strong|em|b|i|span|code|abbr|NavLink|InlineLink|ExternalLink|TextLink|Term|Kbd|kbd|mark|small|sup|sub|cite|q|time)$/;
    let k = ps.indexOf(el);
    while (el.openingElement && INLINE.test(el.openingElement.name.name || '') ) {
      let j = k - 1; while (j >= 0 && ps[j].type !== 'JSXElement' && ps[j].type !== 'JSXFragment') j -= 1;
      if (j < 0) break; el = ps[j]; k = j;
    }
    return ws(flatten(el));
  }
  const ps = item.parents; let top = item.node; let i = ps.length - 1;
  while (i >= 0 && ps[i].type === 'BinaryExpression' && ps[i].operator === '+') { top = ps[i]; i -= 1; }
  if (top === item.node) return item.printed;
  const join = (e) => (e.type === 'BinaryExpression' && e.operator === '+' ? join(e.left) + join(e.right) : e.type === 'StringLiteral' ? e.value : e.type === 'TemplateLiteral' ? e.quasis.map((q) => q.value.cooked).join('{}') : '{}');
  return join(top);
}

// ---------- mapping a string to a row ----------
const baseName = (f) => path.basename(f).replace(/\.(jsx?|mjs)$/, '');
const fileHit = (row, file) => { const b = baseName(file); return new RegExp(`(^|[\\s\`(/])${b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\.(jsx?|mjs))?\\b`).test(row.file) || (b === 'en' && /\ben[ .`]|en\.js|`en /.test(row.file)); };
const segs = (s) => ph(decode(s)).split(/\s*(?:…|\.\.\.)\s*/).map((x) => ws(x)).filter((x) => x.length > 0);
function findRow(str, side, file) {
  const q = ws(ph(str)); if (!q) return null;
  const ql = loose(q);
  const rsegs = (hay) => loose(ph(decode(hay))).split(/\s*(?:\.\.\.|\{\}|\s\/\s|\([^)]*\)|"|\u201c|\u201d)\s*/).map((x) => x.trim()).filter((x) => x.length >= 20);
  const strict = (hay) => { const H = loose(ph(decode(hay))); return H.includes(ql) || (ql.length >= 20 && rsegs(hay).some((g) => ql.includes(g))); };
  const cand = [];
  for (const r of rows) {
    const hay = side === '-' ? r.old : r.neu;
    const other = side === '-' ? r.neu : r.old;
    if (hay && strict(hay)) cand.push({ r, how: side === '-' ? 'old cell' : 'new cell', same: fileHit(r, file) });
    else if (r.all && strict(r.all)) cand.push({ r, how: `row text (${other && strict(other) ? 'other side' : 'another cell'})`, same: fileHit(r, file) });
  }
  cand.sort((x, y) => (y.same - x.same) || (x.how === 'old cell' || x.how === 'new cell' ? -1 : 1));
  if (cand.length) { const c = cand[0]; return { src: `${c.r.table}:${c.r.line}`, id: c.r.id, how: c.how + (c.same ? '' : '; ROW OF ANOTHER FILE'), n: cand.length, row: c.r }; }
  for (const L of rulingLines) if (strict(L.text)) { const ids = (L.text.match(/\b[A-Z]{1,3}\d+[a-z0-9]*\b|\bT-\d+\b/g) || []).slice(0, 4).join(','); return { src: L.src, id: ids, how: 'ruling or handoff line', n: 1 }; }
  return null;
}

// ---------- run ----------
const P1 = []; const P2 = new Map(); const CODE = [];
let UNCHANGED = 0; const TIPTEXT = new Map();
const unchangedKey = (x) => `${x.cls}|${ws(x.text)}`;
for (const [fp, f] of files) {
  const fileStart = P1.length;
  const sides = [['-', base, f.a, f.del], ['+', tip, f.b, f.add]];
  for (const [side, sha, p, set] of sides) {
    if (side === '-' && f.status === 'A') continue;
    if (side === '+' && f.status === 'D') continue;
    const src = show(sha, p); if (src === null) continue;
    const { list } = stringsOf(src, p);
    if (side === '+') TIPTEXT.set(p, list.filter((x) => x.cls !== 'code').map((x) => ws(x.printed ?? x.text)));
    const touched = list.filter((s) => { for (let k = s.line; k <= s.end; k += 1) if (set.has(k)) return true; return false; });
    const covered = new Set();
    for (const s of touched) {
      for (let k = s.line; k <= s.end; k += 1) covered.add(k);
      if (s.cls === 'code') continue;
      // the changed part of a multi-line string: its changed lines only, as they print
      let piece = s.printed ?? s.text;
      if (s.end > s.line && s.kind !== 'line') {
        const ls = s.text.split('\n'); const ch = [];
        ls.forEach((l, i) => { if (set.has(s.line + i)) ch.push(l.trim()); });
        piece = decode(ch.join(' ')).trim();
      }
      if (!piece.trim()) continue;
      const block = s.kind === 'line' ? piece : blockOf(s);
      let hit = findRow(piece, side, p);
      if (!hit && block && block !== piece) { const h2 = findRow(block, side, p); if (h2) hit = { ...h2, how: `${h2.how}; by its block` }; }
      const dash = side === '+' && /[–—]|&mdash;|&ndash;|\\u201[34]/.test(s.text) ? 'LONG DASH' : '';
      P1.push({ file: p, line: s.line, side, cls: s.cls, ctx: s.ctx, text: ws(piece), block: ws(block), row: hit, dash });
    }
    // changed lines that carry no string at all: listed for reading (part 1's "nothing else changed")
    const srcLines = src.split('\n');
    for (const k of [...set].sort((x, y) => x - y)) if (!covered.has(k) && srcLines[k - 1] !== undefined && srcLines[k - 1].trim()) CODE.push(`${p}\t${side}${k}\t${srcLines[k - 1].trim().slice(0, 160)}`);
  }
  // a string that stands the same at base and tip in this file, on lines that changed for another reason, did not change
  const mine = P1.slice(fileStart); const minus = new Map();
  mine.filter((x) => x.side === '-').forEach((x) => minus.set(unchangedKey(x), (minus.get(unchangedKey(x)) || 0) + 1));
  const drop = new Set();
  mine.filter((x) => x.side === '+').forEach((x) => { const k = unchangedKey(x); if (minus.get(k)) { minus.set(k, minus.get(k) - 1); drop.add(x); const m = mine.find((y) => y.side === '-' && unchangedKey(y) === k && !drop.has(y)); if (m) drop.add(m); } });
  const keep = mine.filter((x) => !drop.has(x)); UNCHANGED += drop.size;
  P1.length = fileStart; P1.push(...keep);
}

for (const x of P1) if (x.side === '+' && x.row && x.row.row) {
  const key = `${x.row.row.table}:${x.row.row.line}`;
  if (!P2.has(key)) P2.set(key, { row: x.row.row, blocks: new Set(), file: x.file, line: x.line });
  P2.get(key).blocks.add(x.block);
}
// part 2: each row built (an added string maps to it) against its new words, segment by segment, in order
const P2out = [];
for (const [key, v] of P2) {
  const r = v.row; const want = segs(r.neu.replace(/\s*\((a|b|c)\)\s*$/, ''));
  const blocks = [...v.blocks];
  const inOrder = (hay, ss, norm) => { let at = 0; const H = norm(ph(hay)); for (const sgm of ss) { const j = H.indexOf(norm(sgm), at); if (j < 0) return false; at = j + norm(sgm).length; } return true; };
  let verdict = 'NOT FOUND';
  if (!want.length) verdict = 'ROW GIVES NO NEW WORDS';
  else if (blocks.some((b) => inOrder(b, want, (x) => x))) verdict = 'EXACT';
  else if (blocks.join(' ') && inOrder(blocks.join(' '), want, (x) => x)) verdict = 'EXACT ACROSS BLOCKS';
  else if (blocks.some((b) => inOrder(b, want, loose))) verdict = 'DIFFERS IN QUOTES, DASHES, SPACES OR CASE';
  else {
    // a heading and its body, or a sentence split over elements: each sentence of the new words, in order, over the
    // file's printed strings joined by a space; a heading's closing full stop is the table's notation
    const all = (TIPTEXT.get(v.file) || []).join(' ');
    const sent = want.flatMap((w) => w.split(/(?<=[.?!:])\s+/)).map((x) => x.trim()).filter(Boolean);
    const strictAll = sent.every((x) => ph(all).includes(x) || ph(all).includes(x.replace(/\.$/, '')));
    if (strictAll) verdict = 'EXACT, SPLIT OVER ELEMENTS';
    else if (sent.every((x) => loose(ph(all)).includes(loose(x)) || loose(ph(all)).includes(loose(x.replace(/\.$/, ''))))) verdict = 'SPLIT, DIFFERS IN QUOTES, DASHES, SPACES OR CASE';
  }
  const mentions = rulingLines.filter((L) => /^RULED/.test(L.src) && new RegExp(`\\b${r.id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(L.text) && /["“‘]/.test(L.text)).map((L) => L.src);
  P2out.push([r.table, r.line, r.id, r.mark.slice(0, 40), verdict, v.file, v.line, mentions.slice(0, 6).join(' '), ws(r.neu).slice(0, 300), blocks.map((b) => b.slice(0, 300)).join(' || ')].join('\t'));
}

const p1tsv = ['file\tline\tside\tclass\tplace\trow source\trow id\thow mapped\tcandidates\tlong dash\tstring\tblock as it prints'];
for (const x of P1) p1tsv.push([x.file, x.line, x.side, x.cls, x.ctx, x.row ? x.row.src : 'NONE', x.row ? x.row.id : '', x.row ? x.row.how : '', x.row ? x.row.n : 0, x.dash, x.text.slice(0, 300), x.block === x.text ? '=' : x.block.slice(0, 300)].join('\t'));
fs.writeFileSync(path.join(out, 'P1-strings.tsv'), p1tsv.join('\n') + '\n');
fs.writeFileSync(path.join(out, 'P1-lines-without-strings.tsv'), 'file\tside+line\tsource line\n' + CODE.join('\n') + '\n');
fs.writeFileSync(path.join(out, 'P2-rows-built.tsv'), 'table\ttable line\trow\tmark\tverdict\tfile\tline\truling lines that quote words and name the row\tthe row\'s new words\tthe tip as it prints\n' + P2out.sort().join('\n') + '\n');
const count = (a, f) => a.filter(f).length;
console.log(JSON.stringify({ files: files.size, sameBothSidesDropped: UNCHANGED, strings: P1.length, words: count(P1, (x) => x.cls === 'words'), unsure: count(P1, (x) => x.cls === 'unsure'), mapped: count(P1, (x) => x.row), unmapped: count(P1, (x) => !x.row), otherFileRow: count(P1, (x) => x.row && /ANOTHER FILE/.test(x.row.how)), dashes: count(P1, (x) => x.dash), linesWithoutStrings: CODE.length, rowsBuilt: P2out.length, verdicts: P2out.reduce((m, l) => { const v = l.split('\t')[4]; m[v] = (m[v] || 0) + 1; return m; }, {}) }));
