#!/usr/bin/env node
/**
 * ENGINE-CURE 11's plants (E-60 onward): each applies one fault, runs the named test file, records
 * which arms red, restores the file and checks it byte for byte. Same runner as plants-ec10.mjs.
 * Run from the repository root:
 *   node docs/chair/2026-12-05/sixteenth/engine-cure/tools/plants-ec11.mjs [E-60 ...]
 */
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const OUTBOX = 'src/store/outbox.js';
const ARMS3 = 'tests/store/evictedSaveOutboxOwner.test.js';

// E-61 (the attempt's owner check removed) was tried and reds nothing: a stale op is not in the
// signed-in account's queue, and attemptOps then treats it as covered and sends nothing (a second wall).
const PLANTS = [
  {
    id: 'E-60', what: 'unit 3: the next account to sign in adopts the queue a previous account left detached', file: OUTBOX,
    from: '  const remembered = nextOwnerId ? _memoryByOwner.get(nextOwnerId) : null;\n',
    to: '  const remembered = nextOwnerId ? (_memoryByOwner.get(nextOwnerId) ?? [..._memoryByOwner.values()][0]) : null;\n',
    tests: [ARMS3],
  },
];

const only = new Set(process.argv.slice(2));
const sha = (text) => createHash('sha256').update(text).digest('hex');
const rows = [];
for (const plant of PLANTS.filter((p) => only.size === 0 || only.has(p.id))) {
  const edits = plant.edits || [{ file: plant.file, from: plant.from, to: plant.to }];
  const befores = edits.map((e) => {
    const text = readFileSync(e.file, 'utf8');
    const count = text.split(e.from).length - 1;
    if (count !== 1) throw new Error(`${plant.id}: anchor found ${count} times in ${e.file}`);
    return text;
  });
  const shaBefore = befores.map(sha).join(',');
  const out = `/tmp/ec11-plant-${plant.id}.json`;
  try {
    edits.forEach((e, i) => writeFileSync(e.file, befores[i].replace(e.from, e.to)));
    spawnSync('npx', ['vitest', 'run', ...plant.tests, '--reporter=json', `--outputFile=${out}`], { stdio: 'ignore' });
  } finally {
    edits.forEach((e, i) => writeFileSync(e.file, befores[i]));
  }
  const shaAfter = edits.map((e) => sha(readFileSync(e.file, 'utf8'))).join(',');
  let red = [];
  try {
    const report = JSON.parse(readFileSync(out, 'utf8'));
    red = report.testResults.flatMap((f) => f.assertionResults)
      .filter((a) => a.status === 'failed').map((a) => a.title);
    rmSync(out);
  } catch { red = ['(no report)']; }
  rows.push({ id: plant.id, what: plant.what, files: edits.map((e) => e.file), red, restored: shaBefore === shaAfter });
}
for (const r of rows) console.log(JSON.stringify(r));
if (rows.some((r) => !r.restored || r.red.length === 0)) process.exitCode = 1;
