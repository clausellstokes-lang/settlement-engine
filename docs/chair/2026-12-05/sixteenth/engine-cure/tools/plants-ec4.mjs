#!/usr/bin/env node
/**
 * ENGINE-CURE 4's plants (E-28 onward): each applies one fault to the cured source, runs the
 * named test files, records which arms red, restores the file and checks it byte for byte
 * (sha256 before = after). Run from the repository root:
 *   node docs/chair/2026-12-05/sixteenth/engine-cure/tools/plants-ec4.mjs [E-28 ...]
 * With no ids it runs every plant. It refuses to start on a file whose text does not hold the
 * plant's anchor exactly once.
 */
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const MAP = 'src/lib/engineRefusal.js';
const SAID = 'tests/lib/engineRemoteRegenSectionSaid.test.js';
const FN = 'supabase/functions/engine-generate/index.ts';
const BUCKET = 'tests/build/engineGenerateCallerBucket.test.js';

const PLANTS = [
  {
    id: 'E-28', what: 'unit A: a re-roll says the generation\'s unreachable sentence again', file: MAP,
    from: '  if (own && !GENERATION_ONLY_REASONS.has(own.reason)) return own;',
    to: '  if (own) return own;',
    tests: [SAID],
  },
  {
    id: 'E-29', what: 'unit C: a caller with no account is counted by its whole address again', file: FN,
    from: '  const callerIp = countedAddress(edgeClientIp(req));',
    to: '  const callerIp = edgeClientIp(req);',
    tests: [BUCKET],
  },
];

const only = new Set(process.argv.slice(2));
const sha = (text) => createHash('sha256').update(text).digest('hex');
const rows = [];
for (const plant of PLANTS.filter((p) => only.size === 0 || only.has(p.id))) {
  const before = readFileSync(plant.file, 'utf8');
  const count = before.split(plant.from).length - 1;
  if (count !== 1) throw new Error(`${plant.id}: anchor found ${count} times in ${plant.file}`);
  const shaBefore = sha(before);
  const out = `/tmp/ec4-plant-${plant.id}.json`;
  try {
    writeFileSync(plant.file, before.replace(plant.from, plant.to));
    spawnSync('npx', ['vitest', 'run', ...plant.tests, '--reporter=json', `--outputFile=${out}`], { stdio: 'ignore' });
  } finally {
    writeFileSync(plant.file, before);
  }
  const shaAfter = sha(readFileSync(plant.file, 'utf8'));
  let red = [];
  try {
    const report = JSON.parse(readFileSync(out, 'utf8'));
    red = report.testResults.flatMap((f) => f.assertionResults)
      .filter((a) => a.status === 'failed').map((a) => a.title);
    rmSync(out);
  } catch { red = ['(no report)']; }
  rows.push({ id: plant.id, what: plant.what, file: plant.file, red, restored: shaBefore === shaAfter, sha: shaBefore.slice(0, 12) });
}
for (const r of rows) console.log(JSON.stringify(r));
if (rows.some((r) => !r.restored || r.red.length === 0)) process.exitCode = 1;
