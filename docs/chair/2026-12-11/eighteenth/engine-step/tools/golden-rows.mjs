#!/usr/bin/env node
/**
 * golden-rows.mjs (ENGINE STEP 2, unit 2B: WHICH GOLDEN ROWS A UNIT MOVES; it changes nothing under src or tests, and
 * TAKES NO GOLDEN AGAIN: it reads the stored manifest and writes only its own table).
 *
 *   node docs/chair/2026-12-11/eighteenth/engine-step/tools/golden-rows.mjs <old-tree> <new-tree> <out.md> [scratch-dir]
 *
 * Given two trees (each a checkout with node_modules reachable), births the generator golden master's own corpus (its
 * 525 configs) in each, ONE TREE AFTER THE OTHER (golden-digest.mjs against each tree's own src and corpus helper), and
 * compares row by row: the golden's own hash (as `generatorGoldenMaster.test.js` takes it) old beside new, and, where it
 * moved, which fields of the record moved at its top two levels and which roster rows went out or came in. Beside that,
 * each row's hash against the STORED manifest (`tests/fixtures/generator-golden-master.json` of the new tree; the tool
 * stops if the two trees' manifests differ): red at the old tree, red at the new tree. Exit 0 always; the table says.
 */
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';

const [oldTree, newTree, out, scratchArg] = process.argv.slice(2);
const here = dirname(fileURLToPath(import.meta.url));
const scratch = scratchArg || mkdtempSync(join(tmpdir(), 'golden-rows-'));
const sha = (t) => execFileSync('git', ['-C', t, 'rev-parse', 'HEAD']).toString().trim();
const dirty = (t) => execFileSync('git', ['-C', t, 'status', '--porcelain', '--untracked-files=no']).toString().trim() !== '';
const MANIFEST = 'tests/fixtures/generator-golden-master.json';
const mOld = readFileSync(resolve(oldTree, MANIFEST), 'utf8');
const mNew = readFileSync(resolve(newTree, MANIFEST), 'utf8');
if (mOld !== mNew) { console.error('golden-rows: the two trees hold different manifests; STOP'); process.exit(2); }
const manifest = JSON.parse(mNew);
const run = (tree, name) => {
  const file = join(scratch, `${name}.jsonl`);
  const t0 = Date.now();
  execFileSync(process.execPath, [join(here, 'golden-digest.mjs'), resolve(tree), file], { stdio: ['ignore', 'inherit', 'inherit'], maxBuffer: 1 << 26 });
  return { file, secs: Math.round((Date.now() - t0) / 1000) };
};
const A = run(oldTree, 'golden-old');
const B = run(newTree, 'golden-new');
const read = (f) => new Map(readFileSync(f, 'utf8').trim().split('\n').map((l) => { const x = JSON.parse(l); return [x.key, x]; }));
const a = read(A.file); const b = read(B.file);
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const bump = (m, k, t) => { if (!m.has(k)) m.set(k, new Map()); const x = m.get(k); x.set(t, (x.get(t) || 0) + 1); x.set('all', (x.get('all') || 0) + 1); };
const count = (arr) => { const m = new Map(); for (const v of arr) m.set(v, (m.get(v) || 0) + 1); return m; };
const minus = (p, q) => { const out = []; for (const [v, n] of count(p)) { const k = n - (count(q).get(v) || 0); for (let i = 0; i < k; i += 1) out.push(v); } return out; };

const tally = { rows: 0, redOld: new Map(), redNew: new Map(), moved: new Map(), newlyRed: new Map(), healed: new Map(), movedRedBoth: new Map() };
const inc = (m, t) => { m.set(t, (m.get(t) || 0) + 1); m.set('all', (m.get('all') || 0) + 1); };
const fields = new Map(); const rows = []; const unmatched = [];
for (const [key, x] of a) {
  const y = b.get(key);
  if (!y) { unmatched.push(key); continue; }
  tally.rows += 1;
  const rOld = manifest[key] !== x.golden; const rNew = manifest[key] !== y.golden;
  if (rOld) inc(tally.redOld, x.tier);
  if (rNew) inc(tally.redNew, x.tier);
  if (x.golden === y.golden) continue;
  inc(tally.moved, x.tier);
  if (!rOld && rNew) inc(tally.newlyRed, x.tier);
  if (rOld && !rNew) inc(tally.healed, x.tier);
  if (rOld && rNew) inc(tally.movedRedBoth, x.tier);
  const keys = [...new Set([...Object.keys(x.f), ...Object.keys(y.f)])].filter((k) => x.f[k] !== y.f[k]).sort();
  for (const k of keys) bump(fields, k, x.tier);
  rows.push({ key, tier: x.tier, rOld, rNew, keys, out: minus(x.roster, y.roster), in: minus(y.roster, x.roster), oldHash: x.golden, newHash: y.golden });
}
for (const key of b.keys()) if (!a.has(key)) unmatched.push(key);
const byTier = (m) => `${TIERS.map((t) => m.get(t) || 0).join(' | ')} | ${m.get('all') || 0}`;
const L = ['# THE GOLDEN ROWS A UNIT MOVES (unit 2B; the generator golden master\'s own corpus, old beside new)', '',
  `Old tree \`${sha(oldTree)}\`${dirty(oldTree) ? ' (with uncommitted changes)' : ''}; new tree \`${sha(newTree)}\`${dirty(newTree) ? ' (with uncommitted changes)' : ''}. Tool: \`tools/golden-rows.mjs\` (births by \`tools/golden-digest.mjs\`, ${A.secs} s and ${B.secs} s). The stored manifest \`${MANIFEST}\` is the same file in both trees and is READ, NEVER TAKEN AGAIN.`, '',
  `Rows compared: ${a.size} old, ${b.size} new, ${unmatched.length} unmatched${unmatched.length ? ` (${unmatched.join(', ')})` : ''}.`, '',
  `| Rows | ${TIERS.join(' | ')} | All |`, `|---|${TIERS.map(() => '---').join('|')}|---|`,
  `| red against the stored manifest at the old tree | ${byTier(tally.redOld)} |`,
  `| red against the stored manifest at the new tree | ${byTier(tally.redNew)} |`,
  `| MOVED BY THE UNIT (old hash differs from new) | ${byTier(tally.moved)} |`,
  `| of them, green at the old tree and red at the new (newly red) | ${byTier(tally.newlyRed)} |`,
  `| of them, red at both trees (moved again) | ${byTier(tally.movedRedBoth)} |`,
  `| of them, red at the old tree and green at the new | ${byTier(tally.healed)} |`, ''];
if (fields.size) {
  L.push('## THE FIELDS THAT MOVED, in the moved rows (top two levels)', '', `| Field | ${TIERS.join(' | ')} | All |`, `|---|${TIERS.map(() => '---').join('|')}|---|`);
  for (const [k, m] of [...fields].sort((p, q) => (q[1].get('all') - p[1].get('all')) || (p[0] < q[0] ? -1 : 1))) L.push(`| \`${k}\` | ${byTier(m)} |`);
  L.push('', '## THE ROWS, EACH WITH ITS TOWN AND ITS FIELDS', '',
    'The town is the golden\'s own key, `tier|culture|terrain|trade|threat|seed`. Roster rows are `<catalogue id or name>|<source>`, out (in the old tree only) and in (in the new tree only).', '',
    '| # | Row (town) | Red at old / new | Hash old, new (first 12) | Roster out | Roster in | Fields moved |', '|---|---|---|---|---|---|---|');
  rows.forEach((r, i) => L.push(`| ${i + 1} | \`${r.key}\` | ${r.rOld ? 'red' : 'green'} / ${r.rNew ? 'red' : 'green'} | \`${r.oldHash.slice(0, 12)}\`, \`${r.newHash.slice(0, 12)}\` | ${r.out.join(', ') || 'none'} | ${r.in.join(', ') || 'none'} | ${r.keys.map((k) => `\`${k}\``).join(', ')} |`));
} else L.push('NO ROW MOVED: every row\'s golden hash is equal in the two trees.');
writeFileSync(out, L.join('\n') + '\n');
console.log(`golden-rows: ${tally.moved.get('all') || 0} rows moved, ${fields.size} fields -> ${out}`);
