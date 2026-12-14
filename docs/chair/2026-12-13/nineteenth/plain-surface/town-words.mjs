#!/usr/bin/env node
/**
 * THE TOWN'S WORDS (PLAIN MEASURE 2, unit 2): THE MACHINERY'S WORDS INSIDE A TOWN'S CONTENT, MEASURED. One command
 * from the repository's root:
 *
 *   TW_TREE=<short sha> node docs/chair/2026-12-13/nineteenth/plain-surface/town-words.mjs [--class-only] [--out <dir>]
 *
 * 1. READ (skipped with --class-only): runs `town-words.measure.jsx` through `town-words.config.mjs` in four shards
 *    at once, over the golden master's 525 towns, each born as the app births a town; every content tab of the
 *    owner's dossier and the Foundry export's pages, line by line, into `<out>/lines-<shard>.jsonl` (default out: the
 *    system's temporary directory, `town-words-lines`; about 100 MB, never committed). About ten minutes.
 * 2. CLASS: needs `census.json` beside this file (written by `census.mjs`). A line equal to a census row of the app's
 *    own surfaces is the app's own word (counted apart, not classed); every other line is the town's content and is
 *    classed by the sorts below, by rule. Writes `town-words.tsv` (one row per sort and printed text: sort, where,
 *    towns, text) and `town-words-counts.md` (per sort: towns, lines, distinct texts, the places it prints, examples).
 *    THE SORT IS BY RULE, a heuristic like the census's kind: the sorts' heads are read by hand in TOWN-WORDS.md.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const REL = 'docs/chair/2026-12-13/nineteenth/plain-surface';
const argv = process.argv.slice(2);
const OUT = argv.includes('--out') ? path.resolve(argv[argv.indexOf('--out') + 1]) : path.join(os.tmpdir(), 'town-words-lines');
const SHARDS = 4;
const TREE = process.env.TW_TREE || '(tree not named)';

async function read() {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  const runs = [];
  for (let i = 0; i < SHARDS; i++) {
    runs.push(new Promise((resolve) => {
      const log = fs.openSync(path.join(OUT, `shard-${i}.log`), 'w');
      const p = spawn('npx', ['vitest', 'run', '--config', `${REL}/town-words.config.mjs`], {
        env: { ...process.env, TW_OUT: OUT, TW_SHARD: `${i}/${SHARDS}` }, stdio: ['ignore', log, log],
      });
      p.on('exit', (code) => resolve(code));
    }));
  }
  const codes = await Promise.all(runs);
  if (codes.some((c) => c !== 0)) { console.error(`town-words: a shard failed (${codes.join(', ')}); see ${OUT}/shard-*.log`); process.exit(1); }
}

if (!argv.includes('--class-only')) await read();
const { classAll } = await import('./town-words-sorts.mjs');
classAll({ OUT, HERE, TREE, SHARDS });
