#!/usr/bin/env node
/**
 * field-proof-cached.mjs (STAPLE BUILD 1; THE PROOF BY FIELD of E-115 point 3 (l); it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/staple-build/tools/field-proof-cached.mjs <old.jsonl> <new-tree> <out.md> [new.jsonl]
 *
 * The engine step's field-proof.mjs, with the old tree's births read from a file already written by the engine step's
 * field-digest.mjs (the base is birthed once, not at every unit). Births the 720 from the new tree with that same
 * field-digest.mjs and compares the stored records birth by birth, field by field at the record's top two levels.
 * With a fourth argument, it reads the new births from that file too and births nothing.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const [oldFile, newTree, out, newArg] = process.argv.slice(2);
const here = dirname(fileURLToPath(import.meta.url));
const digest = join(here, '../../engine-step/tools/field-digest.mjs');
const newFile = newArg || join(dirname(resolve(out)), 'new.jsonl');
let secs = 0;
if (!newArg || !existsSync(newFile)) {
  const t0 = Date.now();
  execFileSync(process.execPath, [digest, resolve(newTree), newFile], { stdio: ['ignore', 'inherit', 'inherit'] });
  secs = Math.round((Date.now() - t0) / 1000);
}
const sha = (t) => execFileSync('git', ['-C', t, 'rev-parse', 'HEAD']).toString().trim();
const dirty = (t) => execFileSync('git', ['-C', t, 'status', '--porcelain', '--', 'src', 'tests']).toString().trim() !== '';
const read = (f) => new Map(readFileSync(f, 'utf8').trim().split('\n').map((l) => { const x = JSON.parse(l); return [x.seed, x]; }));
const a = read(oldFile); const b = read(newFile);
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const moved = new Map(); const towns = new Map();
let townsMoved = 0; const unmatched = [];
for (const [seed, x] of a) {
  const y = b.get(seed);
  if (!y) { unmatched.push(seed); continue; }
  const keys = new Set([...Object.keys(x.f), ...Object.keys(y.f)]);
  let any = false;
  for (const k of keys) {
    if (x.f[k] === y.f[k]) continue;
    any = true;
    if (!moved.has(k)) moved.set(k, new Map());
    const m = moved.get(k); m.set(x.tier, (m.get(x.tier) || 0) + 1); m.set('all', (m.get('all') || 0) + 1);
  }
  if (any) { townsMoved += 1; towns.set(seed, x.tier); }
}
for (const seed of b.keys()) if (!a.has(seed)) unmatched.push(seed);
const L = ['# THE PROOF BY FIELD (E-115 point 3 (l))', '',
  `Old births: \`${oldFile.split('/').pop()}\` (the base, by the engine step's field-digest.mjs); new tree \`${sha(newTree)}\`${dirty(newTree) ? ' (with the unit\'s changes uncommitted)' : ''}. Tool: \`staple-build/tools/field-proof-cached.mjs\`${secs ? ` (new births ${secs} s)` : ''}.`, '',
  `Births compared: ${a.size} old, ${b.size} new, ${unmatched.length} unmatched. TOWNS IN WHICH ANY FIELD MOVED: ${townsMoved}. FIELDS THAT MOVED: ${moved.size}.`, ''];
if (moved.size) {
  L.push(`| Field (top two levels) | ${TIERS.join(' | ')} | All |`, `|---|${TIERS.map(() => '---').join('|')}|---|`);
  for (const [k, m] of [...moved].sort((p, q) => (q[1].get('all') - p[1].get('all')) || (p[0] < q[0] ? -1 : 1))) {
    L.push(`| \`${k}\` | ${TIERS.map((t) => m.get(t) || 0).join(' | ')} | ${m.get('all')} |`);
  }
} else L.push('NOTHING MOVED: every field at the top two levels is equal in every birth.');
writeFileSync(out, L.join('\n') + '\n');
console.log(`field-proof-cached: ${townsMoved} towns moved, ${moved.size} fields -> ${out}`);
