#!/usr/bin/env node
/**
 * THE MANIFEST, READ BY SCRIPT (the seventeenth chair's T-8; FEED-CURE 8, part S). `scripts/mutation-coverage-manifest.json`
 * is a register (944 KB): it is never printed whole. This prints its shape, the forms a row takes, and the rows whose key
 * or label matches a pattern, each with its neighbours in file order.
 *
 *   node docs/chair/2026-12-05/sixteenth/feed-cure-8/tools/manifestRead.mjs shape
 *   node docs/chair/2026-12-05/sixteenth/feed-cure-8/tools/manifestRead.mjs rows <regex> [neighbours=1]
 *   node docs/chair/2026-12-05/sixteenth/feed-cure-8/tools/manifestRead.mjs diff <rev>   (rows added, changed, removed
 *        against the manifest at <rev>; top-level scalars compared)
 *
 * Run from the tree root. Writes nothing.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const PATH = 'scripts/mutation-coverage-manifest.json';
const m = JSON.parse(readFileSync(PATH, 'utf8'));
const [mode = 'shape', arg, extra] = process.argv.slice(2);
const sections = ['invariants', 'meta'];
const formOf = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().join(',') : typeof v);
const clip = (v, n = 220) => { const s = JSON.stringify(v); return s.length > n ? `${s.slice(0, n)}…(${s.length} chars)` : s; };

if (mode === 'shape') {
  for (const [k, v] of Object.entries(m)) {
    const kind = Array.isArray(v) ? `array(${v.length})` : v && typeof v === 'object' ? `object(${Object.keys(v).length})` : `${typeof v} = ${clip(v, 120)}`;
    console.log(`top ${k}: ${kind}`);
  }
  for (const sec of sections) {
    const rows = Object.entries(m[sec] ?? {});
    /** @type {Map<string, number>} */ const forms = new Map();
    /** @type {Map<string, number>} */ const kinds = new Map();
    for (const [, e] of rows) { forms.set(`${e.kind} {${formOf(e)}}`, (forms.get(`${e.kind} {${formOf(e)}}`) || 0) + 1); kinds.set(e.kind, (kinds.get(e.kind) || 0) + 1); }
    console.log(`\n${sec}: ${rows.length} rows; kinds ${clip(Object.fromEntries(kinds), 400)}`);
    for (const [f, n] of [...forms].sort((a, b) => b[1] - a[1])) console.log(`  form ${f}: ${n}`);
    const keys = rows.map(([k]) => k);
    const sorted = [...keys].sort();
    console.log(`  keys in sorted order: ${keys.every((k, i) => k === sorted[i])}`);
  }
  if (m.rationales) console.log(`\nrationales: ${Object.keys(m.rationales).length} refs`);
} else if (mode === 'rows') {
  const re = new RegExp(arg);
  const around = Number(extra ?? 1);
  for (const sec of sections) {
    const rows = Object.entries(m[sec] ?? {});
    rows.forEach(([k, e], i) => {
      if (!re.test(k) && !re.test(String(e.label ?? ''))) return;
      console.log(`\n== ${sec}[${i}] ${k}`);
      console.log(`   ${JSON.stringify(e)}`);
      for (let j = Math.max(0, i - around); j <= Math.min(rows.length - 1, i + around); j++) {
        if (j !== i) console.log(`   neighbour [${j}] ${rows[j][0]} :: ${clip(rows[j][1], 300)}`);
      }
    });
  }
} else if (mode === 'diff') {
  const base = JSON.parse(execFileSync('git', ['show', `${arg}:${PATH}`], { maxBuffer: 64 << 20 }).toString());
  for (const k of new Set([...Object.keys(base), ...Object.keys(m)])) {
    if (sections.includes(k) || (m[k] && typeof m[k] === 'object')) continue;
    if (JSON.stringify(base[k]) !== JSON.stringify(m[k])) console.log(`SCALAR ${k}: ${clip(base[k])} -> ${clip(m[k])}`);
  }
  for (const k of Object.keys(m)) {
    if (!(m[k] && typeof m[k] === 'object') || Array.isArray(m[k])) continue;
    const a = base[k] ?? {}, b = m[k];
    for (const r of Object.keys(b)) if (!(r in a)) console.log(`ADDED   ${k}.${r}`); else if (JSON.stringify(a[r]) !== JSON.stringify(b[r])) console.log(`CHANGED ${k}.${r}`);
    for (const r of Object.keys(a)) if (!(r in b)) console.log(`REMOVED ${k}.${r}`);
  }
} else {
  console.error('usage: shape | rows <regex> [neighbours] | diff <rev>'); process.exit(2);
}
