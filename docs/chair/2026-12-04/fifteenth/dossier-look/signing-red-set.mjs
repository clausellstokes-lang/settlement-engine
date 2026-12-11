#!/usr/bin/env node
// signing-red-set.mjs: prints TODAY'S red set of the two stored records the look's merge left red (the words hold and the
// device counter), in the order of SIGNING-LIST-AFTER-THE-JOIN.md beside this file, and says whether it equals the list.
// Until the owner signs the list, every commit of the lane shows this tool's verdict: EQUAL.
//
// Usage (from the repository's root):
//   node docs/chair/2026-12-04/fifteenth/dossier-look/signing-red-set.mjs            runs the two tests by name
//   node docs/chair/2026-12-04/fifteenth/dossier-look/signing-red-set.mjs <log>      reads a log of a run of them
// Exit 0 when the red set equals the list (row for row, ignoring order), 1 when it does not, 2 when it could not read.
// It reads each test's own failure lines (vitest prints every item of an array it compares), so it re-derives nothing.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const LIST = join(HERE, 'SIGNING-LIST-AFTER-THE-JOIN.md');
const TESTS = ['tests/ui/dossierWordsHold.test.jsx', 'tests/design/dossierDeviceCeilings.test.jsx'];

/** A counter line loses its long parenthesis ("ROSE (a defect ...): x" -> "ROSE: x"); a words line stands as printed. */
const norm = (line) => line.replace(/^(ROSE|FELL) \([^)]*\)(?:\))?: /, '$1: ').trim();

function redSetOf(log) {
  const rows = [];
  for (const raw of log.split('\n')) {
    const m = raw.match(/^\+\s+"(.*)",?\s*$/);
    if (!m) continue;
    const line = norm(m[1].replace(/\\"/g, '"'));
    if (/^look-words-[a-z]+-\d+ /.test(line) || /^(ROSE|FELL): look-(city|thorp) \//.test(line)) rows.push(line);
  }
  return [...new Set(rows)];
}

function listRows() {
  const rows = [];
  for (const raw of readFileSync(LIST, 'utf8').split('\n')) {
    const m = raw.match(/^\| `([^`]+)` \|/);
    if (m) rows.push(m[1]);
  }
  return rows;
}

let log;
if (process.argv[2]) log = readFileSync(process.argv[2], 'utf8');
else {
  const run = spawnSync('npx', ['vitest', 'run', '--maxWorkers=1', ...TESTS], { encoding: 'utf8', maxBuffer: 1 << 28 });
  log = `${run.stdout || ''}\n${run.stderr || ''}`;
}
const list = listRows();
const red = redSetOf(log);
if (!list.length || (!red.length && !/Tests\s+\d+ passed/.test(log))) {
  console.log(`could not read: ${list.length} list rows, ${red.length} red rows`);
  process.exit(2);
}
const redSet = new Set(red);
const listSet = new Set(list);
const order = new Map(list.map((r, i) => [r, i]));
const inOrder = [...red].sort((a, b) => (order.get(a) ?? 1e9) - (order.get(b) ?? 1e9));
for (const r of inOrder) console.log(r);
const notListed = red.filter((r) => !listSet.has(r));
const notRed = list.filter((r) => !redSet.has(r));
console.log(`\nRED ${red.length} rows; LIST ${list.length} rows.`);
for (const r of notListed) console.log(`RED, NOT ON THE LIST: ${r}`);
for (const r of notRed) console.log(`ON THE LIST, NOT RED: ${r}`);
console.log(notListed.length || notRed.length ? 'NOT EQUAL' : 'EQUAL');
process.exit(notListed.length || notRed.length ? 1 : 0);
