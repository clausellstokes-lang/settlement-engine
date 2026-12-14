#!/usr/bin/env node
/**
 * ENGINE-CURE 19's plants (N-58 point 1, bound 1): the reset, and each part of the second reading. Each plant applies one
 * fault, runs the named test files, records which cases red, restores the file and checks it byte for byte. The runner is
 * plants-ec18.mjs's. Run from the repository root:
 *   node docs/chair/2026-12-05/sixteenth/engine-cure/tools/plants-ec19.mjs [E-89] [P-1] [P-2] [P-3] [P-4] [R-1] [R-2]
 * R-1 and R-2 (the chair's ruling of 00:52 UTC on 2026-12-14, point 2 (c)): each re-picked control still reds when what
 * its case guards is broken.
 */
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const LAW = 'src/generators/density/applyDensityLaw.js';
const CLAIMS = 'src/generators/power/claimStanding.js';
const ARM_WORD = 'tests/generators/powerWordBandOfStoredShare.test.js';
const ARM_READ = 'tests/generators/claimsReadAfterConserve.test.js';
const LAW_DESC = 'tests/generators/powerDescClaimLabel.test.js';
const LAW_BAR5 = 'tests/domain/bar5PowersStanding.test.js';

const PLANTS = [
  {
    id: 'E-89', what: 'the reset taken out: the conservation moves the share and sets no word (the base)', file: LAW,
    from: "  for (const seat of powerStructure.factions) if ('powerLabel' in seat) seat.powerLabel = powerLabelOf(seat.power);\n  keepOneDominant(powerStructure.factions);\n",
    to: '',
    tests: [ARM_WORD],
  },
  {
    id: 'P-1', what: 'the second reading not called: the conserved roster stored as the conservation left it (the held patch alone)', file: LAW,
    from: '  claimsReadOnMovedWords(powerStructure.factions || [], copy.factions || [], input);\n',
    to: '',
    tests: [LAW_DESC, LAW_BAR5],
  },
  {
    id: 'P-2', what: 'the rungs not read again', file: CLAIMS,
    from: '  settleRungsToLabel(factions.filter((f) => moved.has(f)), factions, tier, instNames, governing);\n',
    to: '',
    tests: [ARM_READ, LAW_DESC, LAW_BAR5],
  },
  {
    id: 'P-3', what: "the underworld's claim not read again", file: CLAIMS,
    from: '  for (const f of factions) if (moved.has(f) || (!!seat && moved.has(seat))) settleUnderworldToSeat(f, seatRank);\n',
    to: '',
    tests: [ARM_READ],
  },
  {
    id: 'P-4', what: 'every row read, the moved or not (the reading runs where no word moved)', file: CLAIMS,
    from: 'settleRungsToLabel(factions.filter((f) => moved.has(f)), factions,',
    to: 'settleRungsToLabel(factions, factions,',
    tests: [ARM_READ],
  },
  {
    id: 'R-1', what: 'KEEP (houseDescLateReRead, control r2r-city-139): the rival fact faulted, every power a rival of standing, so the late re-read refuses the original', file: 'src/domain/facts/rivalPower.js',
    from: "export const RIVAL_STANDINGS = Object.freeze(['Significant', 'Strong', 'Dominant']);",
    to: "export const RIVAL_STANDINGS = Object.freeze(['Suppressed', 'Minor', 'Significant', 'Strong', 'Dominant']);",
    tests: ['tests/generators/houseDescLateReRead.test.js'],
  },
  {
    id: 'R-2', what: "NEVER (stressLateReRead, control r2s-insurgency-metropolis-3): the strong line printed without a rival of standing", file: 'src/generators/stressNarrative.js',
    from: "    return facts && atomHolds('rival power', facts) === true\n",
    to: '    return true\n',
    tests: ['tests/generators/stressLateReRead.test.js'],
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
  const out = `/tmp/ec19-plant-${plant.id}.json`;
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
