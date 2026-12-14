#!/usr/bin/env node
/**
 * THE EXPORTS, READ AS A PERSON READS THEM (PLAIN MEASURE 3, unit 2). One command from the repository's root:
 *
 *   EX_ROOT=<a checkout of the tree read> EX_PDFJS=<a directory holding node_modules/pdfjs-dist> EX_TREE=<short sha> \
 *     node docs/chair/2026-12-13/nineteenth/plain-surface/exports-read.mjs [--read-only] [--out <dir>]
 *
 * 1. MAKE (skipped with --read-only): runs `exports-read.measure.jsx` through `exports-read.config.mjs` against
 *    EX_ROOT: twelve towns, thirteen files each (six PDFs, five Foundry modules, the plain file, the share card), by
 *    the product's own functions, into <out> (default: the system's temporary directory, `exports-read`; never
 *    committed). About three minutes.
 * 2. READ: each file's text, as a person meets it.
 *    - A PDF: the text of each page by pdf.js (EX_PDFJS: pdf.js is not a dependency of the product, so it is installed
 *      outside the repository); items on one baseline are one line, a gap wider than three spaces between them a
 *      new cell; a line that runs to its block's right edge and is followed, in the same font and at the same left
 *      edge, by the next is joined to it (a paragraph wrapped by the page is one line, as on the screen).
 *    - A Foundry module (a stored zip): `module.json`'s title and description; the strings `scripts/init.js` shows in
 *      Foundry (a dialog's words, a notice); the journal pages' markdown line by line, a table's cells each a line,
 *      the markdown's own escapes and marks taken off (as Foundry renders them); `README.md` line by line.
 *    - The plain file: every string value of the JSON (a key is the file's form, counted apart).
 *    - The share card: every <text> of the SVG.
 * 3. CLASS: needs the census of the tree read: `census.json` beside this file, or EX_CENSUS (written by `census.mjs` run
 *    from EX_ROOT). A line equal to a census row of the app's
 *    own surfaces (exactly, or by a row's template) is THE APP'S OWN; every other line is THE TOWN'S CONTENT, classed
 *    by PLAIN MEASURE 2's sorts (`town-words-sorts.mjs`'s SORTS, imported, and its F1 and app-matching rules, the same
 *    here) and mapped to TOWN-WORDS.md's twenty. A line of the town's content that is THE SAME IN TEN OR MORE OF THE
 *    TWELVE TOWNS, or whose words stand in an export's own source, is a CANDIDATE: a line of the app's own the census
 *    may not hold. Each candidate is searched in `src/` and listed with its file and line, for the hand reading.
 *    Writes `exports-read-counts.md` and `exports-read.tsv` beside this file.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { SORTS } from './town-words-sorts.mjs';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const argv = process.argv.slice(2);
const OUT = argv.includes('--out') ? path.resolve(argv[argv.indexOf('--out') + 1]) : path.join(os.tmpdir(), 'exports-read');
const ROOT = process.env.EX_ROOT && path.resolve(process.env.EX_ROOT);
const TREE = process.env.EX_TREE || '(tree not named)';
if (!ROOT || !process.env.EX_PDFJS) { console.error('exports-read: EX_ROOT and EX_PDFJS are required'); process.exit(2); }

if (!argv.includes('--read-only')) {
  fs.rmSync(OUT, { recursive: true, force: true });
  const r = spawnSync('npx', ['vitest', 'run', '--config', path.join(HERE, 'exports-read.config.mjs')], {
    cwd: ROOT, env: { ...process.env, EX_ROOT: ROOT, EX_OUT: OUT, EX_SHARD: '0/1' }, stdio: 'inherit',
  });
  if (r.status !== 0) { console.error(`exports-read: the make step failed (${r.status})`); process.exit(1); }
}

const pdfjs = await import(path.join(path.resolve(process.env.EX_PDFJS), 'node_modules/pdfjs-dist/legacy/build/pdf.mjs'));

// ── reading ──────────────────────────────────────────────────────────────────────────────────────────────────────
async function pdfLines(file) {
  const doc = await pdfjs.getDocument({ data: new Uint8Array(fs.readFileSync(file)), disableFontFace: true, useSystemFonts: false, verbosity: 0 }).promise;
  const out = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const tc = await page.getTextContent();
    // baseline rows
    const rows = [];
    for (const it of tc.items) {
      if (!('str' in it) || !it.str) continue;
      const x = it.transform[4]; const y = it.transform[5]; const h = Math.round(Math.hypot(it.transform[2], it.transform[3]) * 10) / 10;
      let row = rows.find((r) => Math.abs(r.y - y) < 1.5);
      if (!row) { row = { y, items: [] }; rows.push(row); }
      row.items.push({ x, w: it.width, s: it.str, h, f: it.fontName });
    }
    rows.sort((a, b) => b.y - a.y);
    // cells
    const cells = [];
    for (const r of rows) {
      r.items.sort((a, b) => a.x - b.x);
      let cur = null;
      for (const it of r.items) {
        const space = it.h * 0.28;
        if (cur && it.x - (cur.x + cur.w) <= space * 3) {
          const gap = it.x - (cur.x + cur.w);
          cur.s += (gap > space * 0.5 && !/\s$/.test(cur.s) && !/^\s/.test(it.s) ? ' ' : '') + it.s;
          cur.w = it.x + it.w - cur.x;
        } else {
          if (cur) cells.push(cur);
          cur = { x: it.x, y: r.y, w: it.w, s: it.s, h: it.h, f: it.f };
        }
      }
      if (cur) cells.push(cur);
    }
    // the right edge of each left edge's block
    const right = new Map();
    for (const c of cells) { const k = `${Math.round(c.x)}|${c.f}|${c.h}`; right.set(k, Math.max(right.get(k) || 0, c.x + c.w)); }
    // join a wrapped line to the next of its block
    const used = new Set();
    for (let i = 0; i < cells.length; i++) {
      if (used.has(i)) continue;
      let c = cells[i]; let s = c.s.trim();
      for (;;) {
        const k = `${Math.round(c.x)}|${c.f}|${c.h}`;
        if (c.x + c.w < (right.get(k) || 0) - c.h * 3) break;
        const j = cells.findIndex((d, n) => n > i && !used.has(n) && Math.abs(d.x - c.x) < 2 && d.f === c.f && d.h === c.h && c.y - d.y > 0 && c.y - d.y < c.h * 1.9);
        if (j < 0) break;
        used.add(j);
        s = s.endsWith('-') && /\p{Ll}$/u.test(s.slice(0, -1)) ? s.slice(0, -1) + cells[j].s.trim() : `${s} ${cells[j].s.trim()}`;
        c = cells[j];
      }
      const t = s.replace(/\s+/g, ' ').trim();
      if (t) out.push([p, t]);
    }
  }
  return out;
}

function unzipStored(buf) {
  const files = {};
  let o = 0;
  while (o + 30 <= buf.length && buf.readUInt32LE(o) === 0x04034b50) {
    const size = buf.readUInt32LE(o + 18); const nlen = buf.readUInt16LE(o + 26); const xlen = buf.readUInt16LE(o + 28);
    const name = buf.slice(o + 30, o + 30 + nlen).toString('utf8');
    const start = o + 30 + nlen + xlen;
    files[name] = buf.slice(start, start + size).toString('utf8');
    o = start + size;
  }
  return files;
}

const unmd = (t) => t.replace(/\\([\\`*_{}[\]()#+\-.!|<>~])/g, '$1').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
function markdownLines(md) {
  const out = [];
  for (const raw of String(md).split('\n')) {
    if (/^\s*\|?\s*:?-{3,}/.test(raw)) continue;
    const cells = raw.includes('|') && raw.trim().startsWith('|') ? raw.split(/(?<!\\)\|/).map((c) => c.trim()).filter(Boolean) : [raw];
    for (const c of cells) {
      const t = unmd(c.replace(/^\s*(#{1,6}\s+|[-*+]\s+|>\s*|\d+\.\s+)/, '').replace(/(?<!\\)\*\*|(?<!\\)__/g, '').replace(/(?<![\\*])\*(?!\*)/g, '')).replace(/\s+/g, ' ').trim();
      if (t) out.push(t);
    }
  }
  return out;
}

function moduleLines(buf) {
  const files = unzipStored(buf);
  const out = [];
  for (const [name, data] of Object.entries(files)) {
    if (name.endsWith('/module.json')) {
      const m = JSON.parse(data);
      for (const k of ['title', 'description']) if (m[k]) out.push(['module.json', String(m[k])]);
    } else if (name.endsWith('/scripts/init.js')) {
      // a string a person reads in Foundry: a literal of two words or more with a letter
      for (const mm of data.matchAll(/(['"`])((?:(?!\1)[^\\\n]|\\.)*)\1/g)) {
        const s = mm[2].replace(/\$\{[^}]*\}/g, '{x}').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        if (/\p{L}{2,}\s+\p{L}/u.test(s) && !/^[\w.]+$/.test(s)) out.push(['init.js', s]);
      }
    } else if (name.endsWith('README.md')) {
      for (const l of markdownLines(data)) out.push(['README.md', l]);
    } else if (/\/data\/.*-journal\.json$/.test(name)) {
      const j = JSON.parse(data);
      if (j.name) out.push(['journal name', j.name]);
      for (const p of j.pages || []) {
        const where = String(p.name).startsWith('NPC ') ? 'page: NPC' : `page: ${p.name}`;
        out.push([`${where} (title)`, p.name]);
        for (const l of markdownLines(p.text?.markdown ?? p.text?.content ?? '')) out.push([where, l]);
      }
    }
  }
  return out;
}

function jsonLines(text) {
  const out = []; const keys = new Set();
  const walk = (v, k) => {
    if (typeof v === 'string') { if (/\p{L}/u.test(v)) out.push([`value of ${k}`, v.replace(/\s+/g, ' ').trim()]); return; }
    if (Array.isArray(v)) { for (const x of v) walk(x, k); return; }
    if (v && typeof v === 'object') for (const [kk, x] of Object.entries(v)) { keys.add(kk); walk(x, kk); }
  };
  walk(JSON.parse(text), '(root)');
  return { lines: out, keys };
}

const svgLines = (t) => [...t.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/g)].map((m) => ['card', unmd(m[1].replace(/<[^>]+>/g, '')).replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim()]).filter(([, s]) => s);

// ── classing (PLAIN MEASURE 2's rules) ───────────────────────────────────────────────────────────────────────────
/** An export's own source: a census row there is preferred, and a candidate's words are searched there first. */
const EXPORT_SRC = /^(src\/pdf\/|src\/foundry\/|src\/utils\/generateSettlementPDF|src\/lib\/shareImage|src\/lib\/exportSeedStrip|foundry-module\/)/;
const MIXED = /^(DATA|DOMAIN-DISPLAY|NOT-IN-APP)/;
const norm = (s) => s.replace(/\{long-dash\}/g, '\u2014').replace(/\{en-dash\}/g, '\u2013').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim().toLowerCase();
const census = JSON.parse(fs.readFileSync(process.env.EX_CENSUS || path.join(HERE, 'census.json'), 'utf8'));
const exact = new Map(); const templates = []; const catalog = new Set();
for (const r of census) {
  if (MIXED.test(r.surface) || r.kind === 'NOT-PRINTED') { if (/^(DATA|DOMAIN-DISPLAY)/.test(r.surface) && r.text) catalog.add(norm(r.text)); continue; }
  const t = norm(r.text || '');
  if (!t) continue;
  if (t.includes('{·}') || /\{\w+\}/.test(t)) {
    const lit = t.split(/\{·\}|\{\w+\}/);
    const letters = lit.join('').replace(/[^a-z]/g, '').length;
    if (letters >= 6) templates.push([new RegExp('^' + lit.map((p) => p.replace(/[.*+?^$()|[\]\\{}]/g, '\\$&')).join('.{1,60}?') + '$'), r, letters]);
  } else if (!exact.has(t) || (!EXPORT_SRC.test(exact.get(t).file || '') && EXPORT_SRC.test(r.file || ''))) exact.set(t, r);
}
const labels = new Set([...exact].filter(([k, r]) => r.kind === 'LABEL' && k.length >= 2 && k.split(' ').length <= 4 && /^[a-z]/.test(k)).map(([k]) => k));
const appMemo = new Map();
const isApp = (line) => {
  if (appMemo.has(line)) return appMemo.get(line);
  const t = norm(line); let hit = null;
  if (exact.has(t)) hit = exact.get(t);
  else for (const [re, r, letters] of templates) if (letters >= t.replace(/[^a-z]/g, '').length * 0.5 && re.test(t)) { hit = r; break; }
  appMemo.set(line, hit); return hit;
};
const F1 = (t) => {
  if (catalog.has(norm(t))) return null;
  const w = t.split(' ');
  for (let k = Math.min(4, w.length - 1); k >= 1; k--) {
    const head = w.slice(0, k).join(' ');
    if (/[:.!?]$/.test(head)) return null;
    if (labels.has(norm(head)) && (/^[\p{Lu}"“‘']/u.test(w[k]) || (w.length - k <= 3 && /^\p{L}/u.test(w[k])))) return head + ' ' + w[k];
  }
  return null;
};
const ALL = [...SORTS, ['F1', 'an app label run into the town\'s line with no stop', F1]];
/** TOWN-WORDS.md's twenty, by its rule-sort. */
const TWENTY = [['C1', 1], ['F1', 2], ['L1', 3], ['D1', 4], ['B2', 5], ['N6', 6], ['B1', 7], ['V1', 8], ['S1', 9], ['C2', 10],
  ['N5', 11], ['A1', 12], ['V2', 13], ['G2', 14], ['A2', 15], ['T1', 16], ['V3', 17], ['P1', 18], ['O1', 19], ['N2', 20]];
const TWENTY_OF = new Map(TWENTY);
/** The app speaking of itself, BY RULE: the census's MACHINERY kind, or the sorts that name the reader, the screen or the
 * machinery (V1, V3, M1, M2). The hand reading in EXPORTS-READ.md decides each. */
const SELF_KINDS = new Set(['MACHINERY']);

// ── the source, for locating a candidate ─────────────────────────────────────────────────────────────────────────
const SRC_FILES = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (/\.(jsx?|mjs|json)$/.test(e.name) && !/\.test\./.test(e.name)) SRC_FILES.push(f); } })(path.join(ROOT, 'src'));
for (const extra of ['foundry-module/scripts']) { const d = path.join(ROOT, extra); if (fs.existsSync(d)) for (const e of fs.readdirSync(d)) SRC_FILES.push(path.join(d, e)); }
const SRC = SRC_FILES.map((f) => [path.relative(ROOT, f), fs.readFileSync(f, 'utf8')]);
/** The longest plain run of a line (letters, spaces, light stops), of eight letters or more. */
const plainRuns = (t) => t.split(/[0-9{}()[\]·→↓↑↳:|"“”]+|\s[-\u2013\u2014]\s/).map((x) => x.trim()).filter((x) => x.replace(/[^\p{L}]/gu, '').length >= 8).sort((a, b) => b.length - a.length);
const SRC_EXPORT = SRC.filter(([f]) => EXPORT_SRC.test(f));
const locMemo = new Map();
function locate(t, only = null) {
  const key = `${only ? 'x' : 'a'}\u0001${t}`;
  if (locMemo.has(key)) return locMemo.get(key);
  const r = locateIn(t, only || SRC);
  locMemo.set(key, r);
  return r;
}
function locateIn(t, files) {
  for (const run of plainRuns(t).slice(0, 2)) {
    const hits = [];
    for (const [f, src] of files) { const i = src.indexOf(run); if (i >= 0) hits.push(`${f}:${src.slice(0, i).split('\n').length}`); if (hits.length >= 3) break; }
    if (hits.length) return { run, hits };
  }
  return null;
}

// ── the run ──────────────────────────────────────────────────────────────────────────────────────────────────────
const made = fs.readFileSync(path.join(OUT, 'made-0.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const KINDS = ['pdf:draft:draft_brief', 'pdf:draft:canon_dossier', 'pdf:canon:canon_dossier', 'pdf:canon:timeline_packet', 'pdf:canon:campaign_state', 'pdf:draft:faith_locked_founder',
  'foundry:draft:draft_brief', 'foundry:draft:canon_dossier', 'foundry:canon:canon_dossier', 'foundry:canon:timeline_packet', 'foundry:canon:campaign_state', 'plain:library', 'card:share'];
const E = new Map(KINDS.map((k) => [k, { lines: 0, app: 0, town: 0, chrome: 0, pages: 0, sorts: new Map(), self: new Map(), appTexts: new Map(), townTexts: new Map() }]));
const jsonKeys = new Set();
const errors = [];
for (const m of made) {
  for (const e of m.errors) errors.push(`${m.slug} ${e}`);
  for (const rel of m.files) {
    const base = path.basename(rel).replace(/\.(pdf|zip|json|svg)$/, '');
    const kind = base.replace(/__/g, ':');
    const X = E.get(kind);
    const buf = fs.readFileSync(path.join(OUT, rel));
    let lines;
    if (rel.endsWith('.pdf')) { const pl = await pdfLines(path.join(OUT, rel)); lines = pl.map(([p, t]) => [`p${p}`, t]); X.pages += pl.length ? pl[pl.length - 1][0] : 0; }
    else if (rel.endsWith('.zip')) lines = moduleLines(buf);
    else if (rel.endsWith('.json')) { const j = jsonLines(buf.toString('utf8')); lines = j.lines; for (const k of j.keys) jsonKeys.add(k); }
    else lines = svgLines(buf.toString('utf8'));
    const seen = new Set();
    for (const [where, text] of lines) {
      const k = `${where}\u0001${text}`; if (seen.has(k)) continue; seen.add(k);
      X.lines++;
      const bare = text.replace(/^[▲▼▸▾▴▶◀•\s]+|[▲▼▸▾▴▶◀\s]+$/gu, '');
      if (!/[\p{L}\p{N}]/u.test(bare) && !/^[-\u2013\u2014]$/.test(bare)) { X.chrome++; continue; }
      const hit = isApp(bare);
      if (hit) {
        X.app++;
        const a = X.appTexts.get(bare) || { towns: new Set(), where: new Set(), row: hit }; a.towns.add(m.slug); a.where.add(where); X.appTexts.set(bare, a);
        const selfSorts = ['V1', 'V3', 'M1', 'M2'].filter((id) => ALL.find(([i]) => i === id)[2](bare));
        if (SELF_KINDS.has(hit.kind) || selfSorts.length) {
          const s = X.self.get(bare) || { towns: new Set(), why: [hit.kind, ...selfSorts].join('+'), row: hit }; s.towns.add(m.slug); X.self.set(bare, s);
        }
        continue;
      }
      X.town++;
      const t = X.townTexts.get(bare) || { towns: new Set(), where: new Set() }; t.towns.add(m.slug); t.where.add(where); X.townTexts.set(bare, t);
      for (const [id, , test] of ALL) {
        const span = test(bare); if (!span) continue;
        const s = X.sorts.get(id) || { lines: 0, towns: new Set(), texts: new Map() };
        s.lines++; s.towns.add(m.slug);
        const tx = s.texts.get(bare) || { towns: new Set(), where: where, span }; tx.towns.add(m.slug); s.texts.set(bare, tx);
        X.sorts.set(id, s);
      }
    }
  }
}

// candidates: a town line the same in ten or more towns, or whose plain run stands in an export's own source
const cand = new Map();
for (const [kind, X] of E) {
  for (const [t, x] of X.townTexts) {
    const lx = locate(t, SRC_EXPORT);
    const letters = (v) => v.replace(/[^\p{L}]/gu, '').length;
    const inExport = !!lx && letters(lx.run) >= letters(t) * 0.6;
    if (x.towns.size >= 10 || inExport) {
      const loc = locate(t);
      const shape = t.replace(/\d[\d,.]*/g, '#');
      const c = cand.get(shape) || { kinds: new Set(), towns: new Set(), loc, inExport, texts: new Set() }; c.kinds.add(kind); c.texts.add(t); for (const s of x.towns) c.towns.add(s); cand.set(shape, c);
    }
  }
}

const dash = (t) => String(t).replace(/\u2014/g, '{long-dash}').replace(/\u2013/g, '{en-dash}');
const cut = (t, n = 150) => (t.length > n ? t.slice(0, n) + '…' : t);
const md = [];
md.push('# The exports, read as a person reads them: counts (by rule)', '');
md.push(`Tree: ${TREE}. Towns: ${made.length} (two of each size). Files made: ${made.reduce((a, m) => a + m.files.length, 0)}; failed: ${errors.length}.`, '');
md.push('## Lines by export', '', '| export | pages | lines | chrome alone | the app\'s own (a census row) | the town\'s content | the app speaking of itself (distinct) |', '|---|---|---|---|---|---|---|');
for (const [k, X] of E) md.push(`| ${k} | ${X.pages || ''} | ${X.lines} | ${X.chrome} | ${X.app} | ${X.town} | ${X.self.size} |`);
md.push('', '## The twenty sorts by export (lines; towns of twelve in brackets)', '', `| # | sort | ${KINDS.map((k) => k.replace(/^(pdf|foundry):/, '$1 ')).join(' | ')} |`, `|---|---|${KINDS.map(() => '---').join('|')}|`);
for (const [id, n] of TWENTY) md.push(`| ${n} | ${id} | ${KINDS.map((k) => { const s = E.get(k).sorts.get(id); return s ? `${s.lines} (${s.towns.size})` : '0'; }).join(' | ')} |`);
const others = ALL.map(([id]) => id).filter((id) => !TWENTY_OF.has(id));
md.push('', 'The rule-sorts outside the twenty, where met:', '');
for (const id of others) { const per = KINDS.map((k) => [k, E.get(k).sorts.get(id)]).filter(([, s]) => s); if (per.length) md.push(`- ${id}: ${per.map(([k, s]) => `${k} ${s.lines}`).join('; ')}`); }
md.push('', '## Three examples of each of the twenty, per export family (as printed; met in most towns)', '');
for (const fam of ['pdf', 'foundry', 'plain', 'card']) {
  md.push(`### ${fam}`, '');
  for (const [id, n] of TWENTY) {
    const texts = new Map();
    for (const k of KINDS.filter((k) => k.startsWith(fam))) { const s = E.get(k).sorts.get(id); if (s) for (const [t, x] of s.texts) { const y = texts.get(t) || { towns: new Set(), where: `${k} ${x.where}` }; for (const v of x.towns) y.towns.add(v); texts.set(t, y); } }
    if (!texts.size) continue;
    const ex = [...texts].sort((a, b) => b[1].towns.size - a[1].towns.size || a[0].localeCompare(b[0])).slice(0, 3);
    md.push(`- sort ${n} (${id}): ${ex.map(([t, x]) => `"${cut(t).replace(/\|/g, '\\|')}" (${x.towns.size}; ${x.where})`).join('; ')}`);
  }
  md.push('');
}
md.push('## The app speaking of itself, by export (distinct lines; the census\'s kind and the sorts met)', '');
for (const [k, X] of E) {
  if (!X.self.size) continue;
  md.push(`### ${k}`, '');
  for (const [t, s] of [...X.self].sort((a, b) => b[1].towns.size - a[1].towns.size)) md.push(`- "${cut(t, 220).replace(/\|/g, '\\|')}" (${s.towns.size} towns; ${s.why}; census ${s.row.id} ${s.row.file}:${s.row.line})`);
  md.push('');
}
md.push('## Candidates: lines of the app\'s own that the census may not hold (for the hand reading)', '', `${cand.size} shapes. A candidate is a line of the town\'s content by the census\'s match that is the same in ten or more of the twelve towns, or whose plain run (most of its letters) stands in an export\'s own source. Located by its longest plain run in \`src/\`.`, '');
md.push('Grouped by SHAPE: a line\'s figures folded to #; "texts" is how many distinct lines the shape holds.', '');
md.push('| towns | texts | exports | in an export\'s source | located | shape |', '|---|---|---|---|---|---|');
for (const [t, c] of [...cand].sort((a, b) => b[1].towns.size - a[1].towns.size || a[0].localeCompare(b[0]))) md.push(`| ${c.towns.size} | ${c.texts.size} | ${[...c.kinds].map((k) => k.replace(/:(draft|canon):/, ':')).filter((v, i, a) => a.indexOf(v) === i).join(', ')} | ${c.inExport ? 'yes' : ''} | ${c.loc ? c.loc.hits.join(' ') : 'not found'} | ${cut(t, 200).replace(/\|/g, '\\|')} |`);
md.push('', `## The plain file's keys`, '', `${jsonKeys.size} distinct keys, each the file's own form (a code's name): ${[...jsonKeys].sort().slice(0, 40).join(', ')}${jsonKeys.size > 40 ? ', ...' : ''}.`);
if (errors.length) md.push('', '## Failed', '', ...errors.map((e) => `- ${e}`));
fs.writeFileSync(path.join(HERE, 'exports-read-counts.md'), dash(md.join('\n')) + '\n');

const tsv = ['export\tsort\ttowns\twhere\ttext'];
for (const [k, X] of E) for (const [id, s] of X.sorts) for (const [t, x] of [...s.texts].sort((a, b) => b[1].towns.size - a[1].towns.size).slice(0, 40)) tsv.push([k, id, x.towns.size, x.where, t.replace(/\t/g, ' ')].join('\t'));
fs.writeFileSync(path.join(HERE, 'exports-read.tsv'), dash(tsv.join('\n')) + '\n');
// every line, for the hand reading (never committed)
const all = ['export\tclass\ttowns\twhere\ttext'];
for (const [k, X] of E) { for (const [t, x] of X.appTexts) all.push([k, `APP ${x.row.kind} ${x.row.id}`, x.towns.size, [...x.where].slice(0, 3).join(' '), t].join('\t')); for (const [t, x] of X.townTexts) all.push([k, 'TOWN', x.towns.size, [...x.where].slice(0, 3).join(' '), t].join('\t')); }
fs.writeFileSync(path.join(OUT, 'exports-read-all.tsv'), all.join('\n') + '\n');
console.log(`exports-read: ${made.length} towns; ${[...E.values()].reduce((a, X) => a + X.lines, 0)} lines; candidates ${cand.size}; failed ${errors.length}`);
