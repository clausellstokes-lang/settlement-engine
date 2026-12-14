#!/usr/bin/env node
/**
 * ENGINE-CURE 21's plants (N-110 point 7; the chair's ruling of 04:19 UTC): one fault for each half of the unit. Each plant applies its fault, runs the
 * named test files, records which cases red, restores the file and checks it byte for byte. The runner is plants-ec20.mjs's.
 * Run from the repository root:
 *   node docs/chair/2026-12-05/sixteenth/engine-cure/tools/plants-ec21.mjs [S1] [S1c]
 */
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const RULING = 'src/domain/rulingPower.js';
const CLERGY = 'src/domain/factions/clergyLines.js';
const ARM_EVENT = 'tests/domain/events/rulingPowerWordFollowsShare.test.js';

const PLANTS = [
  {
    id: 'S1', what: 'the shares not taken to a hundred (the base)', file: RULING,
    from: "const shares = sharesOfPrinted(transferred, 'power');",
    to: 'const shares = null;',
    tests: [ARM_EVENT],
  },
  {
    id: 'S1c', what: "the shares taken to a hundred, the clergy's way back not read (the held patch)", file: CLERGY,
    from: '    if (!weighty) f.desc = f.desc.replace(CLERGY_WITH_WEIGHT, CLERGY_AT_MARGINS);\n',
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
  const out = `/tmp/ec21-plant-${plant.id}.json`;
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
