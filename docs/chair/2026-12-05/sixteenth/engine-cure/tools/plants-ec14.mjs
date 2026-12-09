#!/usr/bin/env node
/**
 * ENGINE-CURE 14's plants (E-68 onward): each
 * applies one fault, runs the named test file, records which arms red, restores the file and checks
 * it byte for byte. Same runner as plants-ec13.mjs. Run from the repository root:
 *   node docs/chair/2026-12-05/sixteenth/engine-cure/tools/plants-ec14.mjs [E-68 ...]
 */
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const MEMORY = 'src/store/evictedSaveMemory.js';
const OUTBOX_ARMS = 'tests/ui/evictedSaveOutboxReopen.test.jsx';

const PLANTS = [
  {
    id: 'E-68', what: 'unit 1: a waiting write of the save is not seen (the Library reopens the save from the older stored row)', file: MEMORY,
    from: "  return peekOps().some((op) => op.kind !== OP_KIND_BARRIER && String(op.saveId) === String(saveId));\n",
    to: "  return false && peekOps().some((op) => op.kind !== OP_KIND_BARRIER && String(op.saveId) === String(saveId));\n",
    tests: [OUTBOX_ARMS],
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
  const out = `/tmp/ec14-plant-${plant.id}.json`;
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
