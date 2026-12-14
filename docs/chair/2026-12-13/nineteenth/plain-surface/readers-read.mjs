#!/usr/bin/env node
/**
 * THE READER'S FACES (PLAIN MEASURE 3, unit 3). One command from the repository's root:
 *
 *   EX_ROOT=<a checkout of the tree read> EX_CENSUS=<census.json of that tree> EX_TREE=<short sha> \
 *     node docs/chair/2026-12-13/nineteenth/plain-surface/readers-read.mjs [--read-only] [--out <dir>]
 *
 * 1. READ (skipped with --read-only): runs `readers-read.measure.jsx` through `readers-read.config.mjs` against
 *    EX_ROOT: twelve towns, five faces each (the owner's page, a free account's, a visitor's with no account, the
 *    players' view, a shared page), every tab pressed, into <out>/faces.jsonl (default: the system's temporary
 *    directory, `readers-read`; never committed). About eight minutes.
 * 2. CLASS: a face's OWN line is a line it prints, in a town, that the owner's page of the same town does not. Each is
 *    THE APP'S (equal to a census row of the app's own surfaces, by text or template: the census's row, kind, file
 *    and line) or THE TOWN'S (classed by PLAIN MEASURE 2's sorts and mapped to TOWN-WORDS.md's twenty). An app line
 *    the census does not hold is found by the same test as unit 2's: the same in ten or more of the twelve towns, then
 *    searched in `src/`. Writes `readers-read-counts.md` beside this file and every face-only line to
 *    <out>/readers-read-all.tsv. THE CLASS BY COMMON POINT 15 IS BY HAND, in READERS-READ.md.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { SORTS } from './town-words-sorts.mjs';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const argv = process.argv.slice(2);
const OUT = argv.includes('--out') ? path.resolve(argv[argv.indexOf('--out') + 1]) : path.join(os.tmpdir(), 'readers-read');
const ROOT = process.env.EX_ROOT && path.resolve(process.env.EX_ROOT);
const TREE = process.env.EX_TREE || '(tree not named)';
if (!ROOT) { console.error('readers-read: EX_ROOT is required'); process.exit(2); }

if (!argv.includes('--read-only')) {
  fs.rmSync(OUT, { recursive: true, force: true });
  const r = spawnSync('npx', ['vitest', 'run', '--config', path.join(HERE, 'readers-read.config.mjs')], {
    cwd: ROOT, env: { ...process.env, EX_ROOT: ROOT, EX_OUT: OUT }, stdio: 'inherit',
  });
  if (r.status !== 0) { console.error(`readers-read: the read step failed (${r.status})`); process.exit(1); }
}

// ── the census's match (the same rule as `town-words-sorts.mjs`) ─────────────────────────────────────────────────
const MIXED = /^(DATA|DOMAIN-DISPLAY|NOT-IN-APP)/;
const norm = (s) => s.replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim().toLowerCase();
const census = JSON.parse(fs.readFileSync(process.env.EX_CENSUS || path.join(HERE, 'census.json'), 'utf8'));
const exact = new Map(); const templates = []; const catalog = new Set();
for (const r of census) {
  if (MIXED.test(r.surface) || r.kind === 'NOT-PRINTED') { if (/^(DATA|DOMAIN-DISPLAY)/.test(r.surface) && r.text) catalog.add(norm(r.text)); continue; }
  const t = norm(String(r.text || '').replace(/\{long-dash\}/g, '\u2014').replace(/\{en-dash\}/g, '\u2013'));
  if (!t) continue;
  if (t.includes('{·}') || /\{\w+\}/.test(t)) {
    const lit = t.split(/\{·\}|\{\w+\}/);
    const letters = lit.join('').replace(/[^a-z]/g, '').length;
    if (letters >= 6) templates.push([new RegExp('^' + lit.map((p) => p.replace(/[.*+?^$()|[\]\\{}]/g, '\\$&')).join('.{1,60}?') + '$'), r, letters]);
  } else if (!exact.has(t)) exact.set(t, r);
}
const labels = new Set([...exact].filter(([k, r]) => r.kind === 'LABEL' && k.length >= 2 && k.split(' ').length <= 4 && /^[a-z]/.test(k)).map(([k]) => k));
const memo = new Map();
const isApp = (line) => {
  if (memo.has(line)) return memo.get(line);
  const t = norm(line); let hit = exact.get(t) || null;
  if (!hit) for (const [re, r, letters] of templates) if (letters >= t.replace(/[^a-z]/g, '').length * 0.5 && re.test(t)) { hit = r; break; }
  memo.set(line, hit); return hit;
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
const ALL = [...SORTS, ['F1', 'an app label run on', F1]];
const TWENTY = [['C1', 1], ['F1', 2], ['L1', 3], ['D1', 4], ['B2', 5], ['N6', 6], ['B1', 7], ['V1', 8], ['S1', 9], ['C2', 10],
  ['N5', 11], ['A1', 12], ['V2', 13], ['G2', 14], ['A2', 15], ['T1', 16], ['V3', 17], ['P1', 18], ['O1', 19], ['N2', 20]];

// ── the source, for a line the census does not hold ──────────────────────────────────────────────────────────────
const SRC = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (/\.(jsx?|mjs)$/.test(e.name)) SRC.push([path.relative(ROOT, f), fs.readFileSync(f, 'utf8')]); } })(path.join(ROOT, 'src'));
const plainRuns = (t) => t.split(/[0-9{}()[\]·→:|"“”]+|\s[-\u2013\u2014]\s/).map((x) => x.trim()).filter((x) => x.replace(/[^\p{L}]/gu, '').length >= 6).sort((a, b) => b.length - a.length);
function locate(t) {
  for (const run of plainRuns(t).slice(0, 2)) {
    const hits = [];
    for (const [f, src] of SRC) { const i = src.indexOf(run); if (i >= 0) hits.push(`${f}:${src.slice(0, i).split('\n').length}`); if (hits.length >= 3) break; }
    if (hits.length) return hits;
  }
  return null;
}

// ── the run ──────────────────────────────────────────────────────────────────────────────────────────────────────
const recs = fs.readFileSync(path.join(OUT, 'faces.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const byTown = new Map();
for (const r of recs) { const m = byTown.get(r.key) || {}; m[r.face] = r; byTown.set(r.key, m); }
const FACES = ['free', 'visitor', 'players', 'shared'];
const tally = new Map(FACES.concat('owner').map((f) => [f, { lines: 0, own: 0, app: 0, town: 0, errors: 0 }]));
const ownTexts = new Map(FACES.map((f) => [f, new Map()]));
const sorts = new Map(FACES.map((f) => [f, new Map()]));
const strip = (t) => t.replace(/^[▲▼▸▾▴▶◀•\s]+|[▲▼▸▾▴▶◀\s]+$/gu, '');
for (const [key, m] of byTown) {
  const ownerSet = new Set((m.owner?.lines || []).map(([, t]) => strip(t)));
  tally.get('owner').lines += (m.owner?.lines || []).length;
  for (const face of FACES) {
    const r = m[face]; if (!r) continue;
    const T = tally.get(face); const seen = new Set();
    for (const [where, text] of r.lines) {
      T.lines++;
      if (text.startsWith('!ERROR')) { T.errors++; continue; }
      const bare = strip(text);
      if (!/[\p{L}\p{N}]/u.test(bare) || ownerSet.has(bare) || seen.has(bare)) continue;
      seen.add(bare); T.own++;
      const hit = isApp(bare);
      const x = ownTexts.get(face).get(bare) || { towns: new Set(), where: new Set(), hit }; x.towns.add(key); x.where.add(where.replace(/#.*/, '')); ownTexts.get(face).set(bare, x);
      if (hit) { T.app++; continue; }
      T.town++;
      for (const [id, , test] of ALL) {
        if (!test(bare)) continue;
        const s = sorts.get(face).get(id) || { lines: 0, towns: new Set(), texts: new Map() };
        s.lines++; s.towns.add(key); const y = s.texts.get(bare) || new Set(); y.add(key); s.texts.set(bare, y); sorts.get(face).set(id, s);
      }
    }
  }
}

const cut = (t, n = 160) => (t.length > n ? t.slice(0, n) + '…' : t);
const dash = (t) => String(t).replace(/\u2014/g, '{long-dash}').replace(/\u2013/g, '{en-dash}');
const md = ['# The reader\'s faces: counts (by rule)', '', `Tree: ${TREE}. Towns: ${byTown.size}. A face\'s OWN line: printed on that face and not on the owner\'s page of the same town.`, ''];
md.push('| face | lines read | own lines (distinct per town) | the app\'s | the town\'s | tabs that failed |', '|---|---|---|---|---|---|');
for (const [f, T] of tally) md.push(`| ${f} | ${T.lines} | ${f === 'owner' ? '(the baseline)' : T.own} | ${f === 'owner' ? '' : T.app} | ${f === 'owner' ? '' : T.town} | ${T.errors} |`);
md.push('', '## The app\'s own words that only a face shows (distinct; towns of twelve; census row)', '');
for (const face of FACES) {
  md.push(`### ${face}`, '');
  const rows = [...ownTexts.get(face)].filter(([, x]) => x.hit).sort((a, b) => b[1].towns.size - a[1].towns.size || a[0].localeCompare(b[0]));
  for (const [t, x] of rows) md.push(`- "${cut(t, 240).replace(/\|/g, '\\|')}" (${x.towns.size}; ${[...x.where].slice(0, 2).join(', ')}; ${x.hit.kind} ${x.hit.file}:${x.hit.line})`);
  md.push('');
}
md.push('## Lines the census may not hold: a face\'s own line of the town\'s content, the same in ten or more towns', '');
for (const face of FACES) {
  const rows = [...ownTexts.get(face)].filter(([, x]) => !x.hit && x.towns.size >= 10).sort((a, b) => a[0].localeCompare(b[0]));
  if (!rows.length) continue;
  md.push(`### ${face}`, '');
  for (const [t, x] of rows) md.push(`- "${cut(t, 240).replace(/\|/g, '\\|')}" (${x.towns.size}; ${[...x.where].slice(0, 2).join(', ')}; ${(locate(t) || ['not found']).join(' ')})`);
  md.push('');
}
md.push('## The twenty sorts in a face\'s own lines of the town\'s content (lines; towns)', '', `| # | sort | ${FACES.join(' | ')} |`, `|---|---|${FACES.map(() => '---').join('|')}|`);
for (const [id, n] of TWENTY) md.push(`| ${n} | ${id} | ${FACES.map((f) => { const s = sorts.get(f).get(id); return s ? `${s.lines} (${s.towns.size})` : '0'; }).join(' | ')} |`);
md.push('', '### Three examples each, as printed (met in most towns)', '');
for (const face of FACES) for (const [id, n] of TWENTY) {
  const s = sorts.get(face).get(id); if (!s) continue;
  const ex = [...s.texts].sort((a, b) => b[1].size - a[1].size || a[0].localeCompare(b[0])).slice(0, 3);
  md.push(`- ${face}, sort ${n} (${id}): ${ex.map(([t, y]) => `"${cut(t).replace(/\|/g, '\\|')}" (${y.size})`).join('; ')}`);
}
fs.writeFileSync(path.join(HERE, 'readers-read-counts.md'), dash(md.join('\n')) + '\n');
const all = ['face\tclass\ttowns\twhere\ttext'];
for (const face of FACES) for (const [t, x] of ownTexts.get(face)) all.push([face, x.hit ? `APP ${x.hit.kind} ${x.hit.file}:${x.hit.line}` : 'TOWN', x.towns.size, [...x.where].slice(0, 3).join(' '), t.replace(/\t/g, ' ')].join('\t'));
fs.writeFileSync(path.join(OUT, 'readers-read-all.tsv'), all.join('\n') + '\n');
console.log(`readers-read: ${byTown.size} towns; ${FACES.map((f) => `${f} own ${tally.get(f).own} (app ${tally.get(f).app})`).join('; ')}`);
