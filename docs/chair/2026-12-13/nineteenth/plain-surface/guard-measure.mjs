#!/usr/bin/env node
/**
 * THE GUARD, MEASURED, NOT BUILT (PLAIN MEASURE 2, unit 5). The figures of the two walkers GUARD.md designs, on
 * today's tree, by this lane's tables. One command from the repository's root, after `census.mjs`,
 * `town-words.mjs` and `unsure-marks.mjs`:
 *
 *   GM_TREE=<short sha> node docs/chair/2026-12-13/nineteenth/plain-surface/guard-measure.mjs
 *
 * W1 (the app's own words): the rows it would red AT BIRTH are the census's rows of the app's own surfaces whose kind is
 *    MACHINERY, plus the UNSURE rows marked APP that carry one of the machinery's sorts; AFTER THE PROPOSALS, less
 *    every such row whose file and line `FIRST-SCREENS.md` (as ruled) and `ONE-WORD.md` move. The register is keyed
 *    by file and text, so its size is the count of distinct (file, text).
 * W2 (the town's content): the sorts of TOWN-WORDS.md held at zero (no register) and the twenty sorts' print sites in
 *    a shrink-only register (one row per sort and site).
 * Prints the figures; writes nothing.
 */
import fs from 'node:fs';
import path from 'node:path';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const rows = JSON.parse(fs.readFileSync(path.join(HERE, 'census.json'), 'utf8'));
const marks = new Map(fs.readFileSync(path.join(HERE, 'unsure-marks.tsv'), 'utf8').trim().split('\n').slice(1).map((l) => { const c = l.split('\t'); return [Number(c[0]), c[2]]; }));
const APPSURF = (r) => !/^(DATA|DOMAIN-DISPLAY|NOT-IN-APP|DEV)/.test(r.surface) && !['DEV', 'NOT-PRINTED', 'SCREEN-READER'].includes(r.kind);
const machinery = rows.filter((r) => APPSURF(r) && (r.kind === 'MACHINERY' || (r.kind === 'UNSURE' && marks.get(r.id) === 'APP' && /M-/.test(r.sorts))));
const inHome = rows.filter((r) => APPSURF(r) && ['HELP-HOME', 'SELLING-HOME'].includes(r.kind) && /M-/.test(r.sorts));

// the file:line pairs the proposals move
const moved = new Set();
for (const f of ['FIRST-SCREENS.md', 'ONE-WORD.md', 'one-word.tsv']) {
  const t = fs.readFileSync(path.join(HERE, f), 'utf8');
  for (const m of t.matchAll(/((?:src|supabase|index)[\w./-]*\.(?:jsx?|ts|html|json)):(\d+)/g)) moved.add(`${m[1]}:${m[2]}`);
  for (const m of t.matchAll(/^[^\t]*\t[^\t]*\t\d+\t[^\t]*\t([^\t]+)\t(\d+)\t/gm)) moved.add(`${m[1]}:${m[2]}`);
}
const after = machinery.filter((r) => !moved.has(`${r.file}:${r.line}`));
const key = (r) => `${r.file}\u0001${r.text}`;
const bySurface = (list) => { const o = {}; for (const r of list) { const s = r.surface.split('(')[0]; o[s] = (o[s] || 0) + 1; } return Object.entries(o).sort((a, b) => b[1] - a[1]).map(([s, n]) => `${s} ${n}`).join(', '); };

console.log(`W1 at birth: ${machinery.length} rows (${new Set(machinery.map(key)).size} register rows), ${new Set(machinery.map((r) => r.file)).size} files`);
console.log(`   by surface: ${bySurface(machinery)}`);
console.log(`W1 after the proposals (FIRST-SCREENS as ruled, ONE-WORD): ${after.length} rows (${new Set(after.map(key)).size} register rows)`);
console.log(`   by surface: ${bySurface(after)}`);
console.log(`W1 inside the homes (the Guide, the pills, landing, pricing), a sort flagged, not red: ${inHome.length} rows`);

const counts = fs.readFileSync(path.join(HERE, 'town-words-counts.md'), 'utf8');
const sorts = [...counts.matchAll(/^\| (\d+) \| (\w+) \| [^|]+ \| (\d+) \| (\d+) \| (\d+) \|/gm)].map((m) => ({ id: m[2], towns: +m[3], lines: +m[4], texts: +m[5] }));
const zero = sorts.filter((s) => s.lines === 0);
console.log(`W2 held at zero, no register: ${zero.length} sorts (${zero.map((s) => s.id).join(' ')})`);
console.log(`W2 sorts met today: ${sorts.length - zero.length}; their lines ${sorts.reduce((a, s) => a + s.lines, 0)}`);
