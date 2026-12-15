#!/usr/bin/env node
/**
 * ENGINE-CURE 18's plant (E-89), on the strength word set again where the density law moves a share: it applies one
 * fault, runs the named test file, records which arms red, restores the file and checks it byte for byte. Same runner as
 * plants-ec17.mjs. Run from the repository root:
 *   node docs/chair/2026-12-05/sixteenth/engine-cure/tools/plants-ec18.mjs [E-89]
 */
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const LAW = 'src/generators/density/applyDensityLaw.js';
const ARMS = 'tests/generators/powerWordBandOfStoredShare.test.js';

const PLANTS = [
  {
    id: 'E-89', what: 'the reset taken out: the conservation moves the share and sets no word (the base)', file: LAW,
    from: "  for (const seat of powerStructure.factions) if ('powerLabel' in seat) seat.powerLabel = powerLabelOf(seat.power);\n  keepOneDominant(powerStructure.factions);\n",
    to: '',
    tests: [ARMS],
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
  const out = `/tmp/ec18-plant-${plant.id}.json`;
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
    red = report.testResults.flatMap((f) => f.assertionResults).filter((a) => a.status === 'failed').map((a) => a.title);
    rmSync(out);
  } catch { red = ['(no report)']; }
  rows.push({ id: plant.id, what: plant.what, file: plant.file, red, restored: shaBefore === shaAfter, sha256: shaAfter });
}
for (const r of rows) console.log(JSON.stringify(r));
if (rows.some((r) => !r.restored || r.red.length === 0)) process.exitCode = 1;
