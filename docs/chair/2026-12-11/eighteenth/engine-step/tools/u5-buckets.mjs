#!/usr/bin/env node
/**
 * u5-buckets.mjs (ENGINE STEP 5, unit 3: THE GOODS' BUCKETS WITH THE CATALOGUE COLUMN; it changes nothing under src or
 * tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/engine-step/tools/u5-buckets.mjs <old-tree> <new-tree> <out.md> [scratch-dir]
 *
 * The proof the chair's rulings of 21:18 UTC (E-139 point 3 (e)) and 22:06 UTC (E-141 point 5) ask, in one table:
 *   A. the table whole (`src/data/goodBuckets.js` of the new tree): each good, its kind, its bucket, its catalogue id
 *      and that entry's category, the other bucket it stood between, and the houses and grounds that yield it;
 *   B. the 36 old label rows (`data/tradeListDeclarations.js :: LUXURY_CLASS`), each row and its goods (the laws'
 *      `goodsOfListName`), whether it carries the band in the old tree and in the new;
 *   C. every good whose bucket differs from its catalogue entry's category;
 *   D. every new tag and every good placed between two buckets;
 *   E. and F. the luxury band on `r2r-town-0` and over the 720, old beside new: each tree's own births and its own
 *      display reader (`u5-luxury-digest.mjs`, one tree after the other).
 * Exit 0 always; the table says.
 */
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';

const [oldArg, newArg, out, scratchArg] = process.argv.slice(2);
const here = dirname(fileURLToPath(import.meta.url));
const scratch = scratchArg || mkdtempSync(join(tmpdir(), 'u5-buckets-'));
const oldTree = resolve(oldArg); const newTree = resolve(newArg);
const at = (t, p) => pathToFileURL(join(t, p)).href;
const sha = (t) => execFileSync('git', ['-C', t, 'rev-parse', 'HEAD']).toString().trim();
const dirty = (t) => execFileSync('git', ['-C', t, 'status', '--porcelain', '--untracked-files=no']).toString().trim() !== '';

const { GOOD_BUCKETS, GOOD_BUCKET_TAGS } = await import(at(newTree, 'src/data/goodBuckets.js'));
const { SUPPLY_GOODS } = await import(at(newTree, 'src/data/supplyGoods.js'));
const { SUPPLY_RECIPES, SUPPLY_GROUNDS } = await import(at(newTree, 'src/data/supplyRecipes.js'));
const { GOOD_CATALOG } = await import(at(newTree, 'src/domain/region/goodsCatalog.js'));
const { goodsOfListName } = await import(at(newTree, 'src/domain/supply/supplyLaws.js'));
const { LUXURY_CLASS } = await import(at(oldTree, 'src/data/tradeListDeclarations.js'));
const oldDisplay = await import(at(oldTree, 'src/domain/display/tradeListDisplay.js'));
const newDisplay = await import(at(newTree, 'src/domain/display/tradeListDisplay.js'));
const band = (d, e) => d.displayTradeList([e], { tier: 'thorp', institutions: [] }).length === 0 && d.displayTradeList([e], { tier: 'city', institutions: [] }).length === 1;

const L = [`# UNIT 3: THE GOODS' BUCKETS WITH THE CATALOGUE COLUMN (\`tools/u5-buckets.mjs\`)`, '',
  `Old tree \`${sha(oldTree).slice(0, 10)}\`${dirty(oldTree) ? ' (with uncommitted changes)' : ''}; new tree \`${sha(newTree).slice(0, 10)}\`${dirty(newTree) ? ' (with uncommitted changes)' : ''}.`, ''];

// ── A. THE TABLE WHOLE
const yielders = (k) => [
  ...Object.entries(SUPPLY_RECIPES).filter(([, r]) => r.makes.includes(k)).map(([h]) => h),
  ...Object.entries(SUPPLY_GROUNDS).filter(([, g]) => g.gives.includes(k)).map(([g]) => `ground ${g}`),
];
const keys = Object.keys(GOOD_BUCKETS).sort((a, b) => (GOOD_BUCKETS[a].bucket + a < GOOD_BUCKETS[b].bucket + b ? -1 : 1));
const counts = {};
for (const k of keys) counts[GOOD_BUCKETS[k].bucket] = (counts[GOOD_BUCKETS[k].bucket] || 0) + 1;
L.push('## A. THE TABLE WHOLE', '', `${keys.length} goods, every key of the goods' table. By bucket: ${Object.entries(counts).map(([b, n]) => `${b} ${n}`).join(', ')}.`, '',
  '| Good (key) | Printed name | Kind | Bucket | Catalogue id (its category) | Between | Yielded by (houses; grounds) |', '|---|---|---|---|---|---|---|');
for (const k of keys) {
  const r = GOOD_BUCKETS[k]; const g = SUPPLY_GOODS[k];
  const y = yielders(k);
  L.push(`| ${k} | ${r.bucket === 'people' ? '(named by its id alone, the chair at 23:23 UTC)' : g.name} | ${g.kind}${g.class ? ' (class)' : ''}${g.farRoad ? ' (far road)' : ''} | ${r.bucket} | ${r.catalogueId ? `${r.catalogueId} (${GOOD_CATALOG[r.catalogueId].category})` : 'none'} | ${r.between ?? ''} | ${y.length ? y.join(', ') : 'none (carried or named only)'} |`);
}
L.push('');

// ── B. THE 36 OLD LABEL ROWS
let moved36 = 0;
L.push('## B. THE 36 OLD LABEL ROWS, OLD BESIDE NEW', '', '| Row (label) | Its goods (bucket) | Band, old | Band, new |', '|---|---|---|---|');
for (const row of LUXURY_CLASS) {
  const gs = goodsOfListName(row.text);
  const o = band(oldDisplay, row.text); const n = band(newDisplay, row.text);
  if (o !== n) moved36 += 1;
  L.push(`| ${row.text} | ${gs ? gs.map((k) => `${k} (${GOOD_BUCKETS[k].bucket})`).join(', ') : 'names no good: the label match stands'} | ${o ? 'yes' : 'no'} | ${n ? 'yes' : 'NO'} |`);
}
L.push('', `Rows that move: ${moved36} of ${LUXURY_CLASS.length}.`, '');

// ── C. BUCKET AND CATALOGUE CATEGORY DIFFER
const differ = keys.filter((k) => GOOD_BUCKETS[k].catalogueId && GOOD_CATALOG[GOOD_BUCKETS[k].catalogueId].category !== GOOD_BUCKETS[k].bucket);
L.push('## C. EVERY GOOD WHOSE BUCKET DIFFERS FROM ITS CATALOGUE ENTRY\'S CATEGORY', '', `${differ.length} goods.`, '', '| Good | Bucket | Catalogue id | Its category |', '|---|---|---|---|');
for (const k of differ) L.push(`| ${k} | ${GOOD_BUCKETS[k].bucket} | ${GOOD_BUCKETS[k].catalogueId} | ${GOOD_CATALOG[GOOD_BUCKETS[k].catalogueId].category} |`);
L.push('', `Goods with no catalogue id: ${keys.filter((k) => !GOOD_BUCKETS[k].catalogueId).length}.`, '');

// ── D. NEW TAGS AND GOODS BETWEEN TWO BUCKETS
L.push('## D. THE NEW TAGS AND THE GOODS BETWEEN TWO BUCKETS', '', '| New tag | Goods |', '|---|---|');
for (const t of GOOD_BUCKET_TAGS) L.push(`| ${t} | ${keys.filter((k) => GOOD_BUCKETS[k].bucket === t).join(', ')} |`);
const between = keys.filter((k) => GOOD_BUCKETS[k].between);
L.push('', `${between.length} goods placed between two buckets (placed in the first, the other named):`, '', '| Good | Placed | Between |', '|---|---|---|');
for (const k of between) L.push(`| ${k} | ${GOOD_BUCKETS[k].bucket} | ${GOOD_BUCKETS[k].between} |`);
L.push('');

// ── E. AND F. THE BAND OVER THE 720, EACH TREE'S OWN BIRTHS AND READER
const digest = (tree, name) => {
  const file = join(scratch, `u5-${name}.jsonl`);
  execFileSync(process.execPath, [join(here, 'u5-luxury-digest.mjs'), tree, file], { stdio: ['ignore', 'inherit', 'inherit'], maxBuffer: 1 << 26 });
  return new Map(readFileSync(file, 'utf8').trim().split('\n').map((l) => { const x = JSON.parse(l); return [x.seed, x]; }));
};
const A = digest(oldTree, 'old'); const B = digest(newTree, 'new');
const J = JSON.stringify;
const t0 = A.get('r2r-town-0'); const t1 = B.get('r2r-town-0');
L.push('## E. `r2r-town-0`, OLD BESIDE NEW', '', '| Read | Old | New |', '|---|---|---|',
  `| exports stored | ${t0.ex.join(' · ')} | ${t1.ex.join(' · ')} |`,
  `| imports stored | ${t0.im.join(' · ')} | ${t1.im.join(' · ')} |`,
  `| exports carrying the band | ${t0.luxEx.join(' · ') || 'none'} | ${t1.luxEx.join(' · ') || 'none'} |`,
  `| imports carrying the band | ${t0.luxIm.join(' · ') || 'none'} | ${t1.luxIm.join(' · ') || 'none'} |`,
  `| exports printed (tier ${t1.tier}) | ${t0.printedEx.join(' · ')} | ${t1.printedEx.join(' · ')} |`,
  `| imports printed | ${t0.printedIm.join(' · ')} | ${t1.printedIm.join(' · ')} |`, '');

const tally = (M) => { const m = new Map(); for (const x of M.values()) for (const e of [...x.luxEx, ...x.luxIm]) m.set(e, (m.get(e) || 0) + 1); return m; };
const ta = tally(A); const tb = tally(B);
let listsDiffer = 0; let luxDiffer = 0; const printedDiffer = {}; const printedEx = [];
const entryMoves = new Map();
for (const [seed, x] of A) {
  const y = B.get(seed);
  if (J(x.ex) !== J(y.ex) || J(x.im) !== J(y.im)) listsDiffer += 1;
  if (J(x.luxEx) !== J(y.luxEx) || J(x.luxIm) !== J(y.luxIm)) luxDiffer += 1;
  for (const e of new Set([...x.ex, ...x.im])) {
    const o = x.luxEx.includes(e) || x.luxIm.includes(e); const n = y.luxEx.includes(e) || y.luxIm.includes(e);
    if (o !== n && (y.ex.includes(e) || y.im.includes(e))) { const key = `${e}: ${o ? 'yes' : 'no'} to ${n ? 'yes' : 'no'}`; entryMoves.set(key, (entryMoves.get(key) || 0) + 1); }
  }
  if (J(x.printedEx) !== J(y.printedEx) || J(x.printedIm) !== J(y.printedIm)) {
    printedDiffer[y.tier] = (printedDiffer[y.tier] || 0) + 1;
    if (printedEx.length < 12) printedEx.push(`${seed} (${y.tier}): exports ${J(x.printedEx)} to ${J(y.printedEx)}; imports ${J(x.printedIm)} to ${J(y.printedIm)}`);
  }
}
const labels = [...new Set([...ta.keys(), ...tb.keys()])].sort();
L.push('## F. THE BAND OVER THE 720, OLD BESIDE NEW', '',
  `Towns: ${A.size} and ${B.size}. Towns whose stored lists differ between the two trees: ${listsDiffer}. Towns whose banded entries differ: ${luxDiffer}. Entries carrying the band, summed over the towns: ${[...ta.values()].reduce((s, v) => s + v, 0)} old, ${[...tb.values()].reduce((s, v) => s + v, 0)} new.`, '',
  '| Entry carrying the band | Towns, old | Towns, new |', '|---|---|---|');
for (const l of labels) L.push(`| ${l} | ${ta.get(l) || 0} | ${tb.get(l) || 0} |`);
L.push('', '| Each kind of move (entry: band old to new) | Towns |', '|---|---|');
for (const [k, v] of [...entryMoves].sort()) L.push(`| ${k} | ${v} |`);
if (!entryMoves.size) L.push('| none | 0 |');
L.push('', `Towns whose PRINTED lists differ, by tier: ${Object.entries(printedDiffer).map(([t, n]) => `${t} ${n}`).join(', ') || 'none'}.`, '');
for (const e of printedEx) L.push(`- ${e}`);
writeFileSync(out, `${L.join('\n')}\n`);
console.error(`u5-buckets: written ${out}`);
