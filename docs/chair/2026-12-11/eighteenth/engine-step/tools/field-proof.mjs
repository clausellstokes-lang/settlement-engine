#!/usr/bin/env node
/**
 * field-proof.mjs (ENGINE STEP 1, unit 1 (e); THE PROOF BY FIELD of E-115 point 3 (l); it changes nothing under src or
 * tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/engine-step/tools/field-proof.mjs <old-tree> <new-tree> <out.md> [scratch-dir]
 *
 * Given two trees (each a checkout with node_modules reachable), births the 720 of the corpus in each, ONE TREE AFTER
 * THE OTHER (field-digest.mjs, run from this tools folder against each tree's own src), and compares the stored records
 * birth by birth, field by field at the record's top two levels: which fields differ, and in how many of the 720 towns,
 * by tier. A field present in one tree and absent in the other counts as differing. Exit 0 always; the table says.
 */
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';

const [oldTree, newTree, out, scratchArg] = process.argv.slice(2);
const here = dirname(fileURLToPath(import.meta.url));
const scratch = scratchArg || mkdtempSync(join(tmpdir(), 'field-proof-'));
const sha = (t) => execFileSync('git', ['-C', t, 'rev-parse', 'HEAD']).toString().trim();
const dirty = (t) => execFileSync('git', ['-C', t, 'status', '--porcelain', '--untracked-files=no']).toString().trim() !== '';
const run = (tree, name) => {
  const file = join(scratch, `${name}.jsonl`);
  const t0 = Date.now();
  execFileSync(process.execPath, [join(here, 'field-digest.mjs'), resolve(tree), file], { stdio: ['ignore', 'inherit', 'inherit'], maxBuffer: 1 << 26 });
  return { file, secs: Math.round((Date.now() - t0) / 1000) };
};
const A = run(oldTree, 'old');
const B = run(newTree, 'new');
const read = (f) => new Map(readFileSync(f, 'utf8').trim().split('\n').map((l) => { const x = JSON.parse(l); return [x.seed, x]; }));
const a = read(A.file); const b = read(B.file);
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** @type {Map<string, Map<string, number>>} */
const moved = new Map();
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
  if (any) townsMoved += 1;
}
for (const seed of b.keys()) if (!a.has(seed)) unmatched.push(seed);
const L = [`# THE PROOF BY FIELD (E-115 point 3 (l))`, '',
  `Old tree \`${sha(oldTree)}\`${dirty(oldTree) ? ' (with uncommitted changes)' : ''}; new tree \`${sha(newTree)}\`${dirty(newTree) ? ' (with uncommitted changes)' : ''}. Tool: \`tools/field-proof.mjs\` (births by \`tools/field-digest.mjs\`, ${A.secs} s and ${B.secs} s).`, '',
  `Births compared: ${a.size} old, ${b.size} new, ${unmatched.length} unmatched. TOWNS IN WHICH ANY FIELD MOVED: ${townsMoved}. FIELDS THAT MOVED: ${moved.size}.`, ''];
if (moved.size) {
  L.push(`| Field (top two levels) | ${TIERS.join(' | ')} | All |`, `|---|${TIERS.map(() => '---').join('|')}|---|`);
  for (const [k, m] of [...moved].sort((p, q) => (q[1].get('all') - p[1].get('all')) || (p[0] < q[0] ? -1 : 1))) {
    L.push(`| \`${k}\` | ${TIERS.map((t) => m.get(t) || 0).join(' | ')} | ${m.get('all')} |`);
  }
} else L.push('NOTHING MOVED: every field at the top two levels is equal in every birth.');
writeFileSync(out, L.join('\n') + '\n');
console.log(`field-proof: ${townsMoved} towns moved, ${moved.size} fields -> ${out}`);
