#!/usr/bin/env node
/**
 * ENGINE-CURE 20's plants (N-107 point 7; N-108 point 6 (a)): one fault for each unit. Each plant applies its fault, runs the
 * named test files, records which cases red, restores the file and checks it byte for byte. The runner is plants-ec19.mjs's.
 * Run from the repository root:
 *   node docs/chair/2026-12-05/sixteenth/engine-cure/tools/plants-ec20.mjs [U1] [U2] [U2c]
 */
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const CLAIMS = 'src/generators/power/claimStanding.js';
const RULING = 'src/domain/rulingPower.js';
const ARM_HALL = 'tests/generators/claimsReadInHallForm.test.js';
const ARM_READ = 'tests/generators/claimsReadAfterConserve.test.js';
const ARM_EVENT = 'tests/domain/events/rulingPowerWordFollowsShare.test.js';

const PLANTS = [
  {
    id: 'U1', what: 'unit 1: the second reading meets a claim in its council form alone (the base)', file: CLAIMS,
    from: 'settleRungsToLabel(factions.filter((f) => moved.has(f)), factions, tier, instNames, governing, formsAsLeft);',
    to: 'settleRungsToLabel(factions.filter((f) => moved.has(f)), factions, tier, instNames, governing);',
    tests: [ARM_HALL, ARM_READ],
  },
  {
    id: 'U2', what: 'unit 2: the transfer sets no word (the base)', file: RULING,
    from: 'const rosterFactions = isOldPowerShape(transferred) ? transferred : (() => {',
    to: 'const rosterFactions = true ? transferred : (() => {',
    tests: [ARM_EVENT],
  },
  {
    id: 'U2c', what: "unit 2: the words set, the clergy's two lines not read again", file: RULING,
    from: '    settleClergyAfterTransfer(settled, new Set(settled.filter((f, i) => f !== rows[i])), settled[factions.indexOf(winner)]);\n',
    to: '',
    tests: [ARM_EVENT],
  },
];

const only = new Set(process.argv.slice(2));
const sha = (text) => createHash('sha256').update(text).digest('hex');
const rows = [];
for (const plant of PLANTS.filter((p) => only.size === 0 || only.has(p.id))) {
  const text = readFileSync(plant.file, 'utf8');
  const count = text.split(plant.from).length - 1;
  if (count !== 1) throw new Error(`${plant.id}: anchor found ${count} times in ${plant.file}`);
  const shaBefore = sha(text);
  const out = `/tmp/ec20-plant-${plant.id}.json`;
  try {
    writeFileSync(plant.file, text.replace(plant.from, plant.to));
    spawnSync('npx', ['vitest', 'run', ...plant.tests, '--reporter=json', `--outputFile=${out}`], { stdio: 'ignore' });
  } finally {
    writeFileSync(plant.file, text);
  }
  const shaAfter = sha(readFileSync(plant.file, 'utf8'));
  let red = [];
  try {
    const report = JSON.parse(readFileSync(out, 'utf8'));
    red = report.testResults.flatMap((f) => f.assertionResults.filter((a) => a.status === 'failed').map((a) => `${f.name.split('/').pop()} :: ${a.title}`));
    rmSync(out);
  } catch { red = ['(no report)']; }
  rows.push({ id: plant.id, what: plant.what, file: plant.file, red, restored: shaBefore === shaAfter, sha256: shaAfter });
}
for (const r of rows) console.log(JSON.stringify(r));
if (rows.some((r) => !r.restored || r.red.length === 0)) process.exitCode = 1;
