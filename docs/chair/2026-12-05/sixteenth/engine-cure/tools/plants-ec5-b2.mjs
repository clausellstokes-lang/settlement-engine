#!/usr/bin/env node
/**
 * ENGINE-CURE 5's plants for unit B2 (E-34 onward; B1's are in plants-ec5.mjs, kept apart so each
 * unit can be struck alone): each applies one fault to the cured source, runs the named test
 * files, records which arms red, restores the file and checks it byte for byte. Run from the
 * repository root:
 *   node docs/chair/2026-12-05/sixteenth/engine-cure/tools/plants-ec5-b2.mjs [E-34 ...]
 */
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const MAP = 'src/lib/engineRefusal.js';
const B2 = 'tests/lib/engineAccountInactive.test.js';

const PLANTS = [
  {
    id: 'E-34', what: 'B2: the inactive account is not recognised (each road says its general failure again)', file: MAP,
    from: "  return err?.code === 'engine_refused' && err?.serverError === 'Account is not active';",
    to: "  return false && err?.code === 'engine_refused';",
    tests: [B2],
  },
  {
    id: 'E-35', what: 'B2: a re-roll says the forge\'s sentence (no settlement was made)', file: MAP,
    from: '  if (engineAccountInactive(error)) return { reason: REFUSAL_REASONS.ACCOUNT_INACTIVE_REROLL, vars: null };\n',
    to: '',
    tests: [B2],
  },
  {
    id: 'E-36', what: 'B2: the sentence is taken on the status alone, not on the body\'s marker', file: MAP,
    from: "  return err?.code === 'engine_refused' && err?.serverError === 'Account is not active';",
    to: "  return err?.code === 'engine_refused' && /** @type {any} */ (err)?.status === 403;",
    tests: [B2],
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
  const out = `/tmp/ec5b2-plant-${plant.id}.json`;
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
