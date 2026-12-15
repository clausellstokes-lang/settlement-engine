#!/usr/bin/env node
/**
 * words.mjs: SITE-PAGE CREATE FIRST, table (f) for the first screen, BY SCRIPT.
 * The accepted fragment is the product's own screen with the chair's record's first-edits.js applied
 * (samples/create/first-edits.js), so its words are the product's printed words with that file's
 * swaps and removals. This script reads a proof-tool run's text (the PAGE part), applies the same
 * swaps line by line, and prints one row per printed line with ONE MARK: SAME (the fragment prints
 * it as the product does), RULED (a ruling governs the difference: the row names it), GONE (the
 * product prints it and the fragment does not).
 * RUN: node docs/chair/2026-12-08/seventeenth/site-pages/create-first/tools/words.mjs <run dir> create create-member
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const [run, ...ids] = process.argv.slice(2);
// first-edits.js, its swaps in order (line numbers of that file).
const SWAPS = [
  [/^(Forge a \w+) →$/, '$1', 'the seventeenth chair, ruling 2 (the arrow after "Forge a town" cut, a visitor); first-edits.js:12'],
  [/^Generate a (thorpe|hamlet|village|town|city|metropolis)$/i, 'Forge a $1', 'RULED-1 (one verb); first-edits.js:13'],
  [/^Basic Generate$/, 'Basic', 'first-edits.js:15'],
  [/^Advanced Generate$/, 'Advanced', 'first-edits.js:16'],
  [/^Pick a size\. Roll a settlement: instant generation, every size from thorp to metropolis\.$/, 'Pick a size. Forge a settlement: every size from thorpe to metropolis.', 'first-edits.js:17'],
  [/Start somewhere already alive\. /, '', 'RULED-1 L10; first-edits.js:19'],
  [/: no two the same, all deterministic/, ', all deterministic', 'RULED-1 L10; first-edits.js:20'],
  [/^(.*Sign in to push further\.) Sign in \.$/, '$1', 'the seventeenth chair, ruling 2 (the trailing "Sign in" cut, a visitor); first-edits.js:22-28'],
];
for (const id of ids) {
  const txt = readFileSync(join(run, `${id}@1440.txt`), 'utf8');
  const page = txt.slice(txt.indexOf('== PAGE ==') + 10).split('\n').map((l) => l.trim()).filter(Boolean);
  const rows = [];
  let words = 0;
  for (const line of page) {
    words += line.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
    let out = line; let why = '';
    for (const [re, to, ruling] of SWAPS) if (re.test(out)) { out = out.replace(re, to); why = ruling; }
    rows.push(out === line ? `| ${line} | ${line} | SAME |` : `| ${line} | ${out || '(nothing)'} | ${out ? 'RULED' : 'GONE'}: ${why} |`);
  }
  console.log(`\n### ${id} (${page.length} lines; ${words} words by this count)\n\n| The product prints | The fragment prints | Mark |\n|---|---|---|`);
  console.log(rows.join('\n'));
}
