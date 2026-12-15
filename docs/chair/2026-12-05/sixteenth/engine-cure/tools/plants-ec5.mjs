#!/usr/bin/env node
/**
 * ENGINE-CURE 5's plants (E-30 onward): each applies one fault to the cured source, runs the
 * named test files, records which arms red, restores the file and checks it byte for byte
 * (sha256 before = after). Run from the repository root:
 *   node docs/chair/2026-12-05/sixteenth/engine-cure/tools/plants-ec5.mjs [E-30 ...]
 * With no ids it runs every plant. It refuses to start on a file whose text does not hold the
 * plant's anchor exactly once.
 */
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const MAP = 'src/lib/engineRefusal.js';
const GEN = 'src/store/settlementGenerateAction.js';
const REGEN = 'src/store/settlementRegenAction.js';
const HERO = 'src/components/HomeHero.jsx';
const B1 = 'tests/lib/engineSessionSuperseded.test.js';
const HERO_T = 'tests/ui/homeHeroEngineRefusal.test.jsx';

const PLANTS = [
  {
    id: 'E-30', what: 'B1: the forge says its own failure on a superseded session again', file: GEN,
    from: '    if (engineSessionSuperseded(genErr)) {',
    to: '    if (false && engineSessionSuperseded(genErr)) {',
    tests: [B1],
  },
  {
    id: 'E-31', what: 'B1: a re-roll says its own failure on a superseded session again', file: REGEN,
    from: '    if (engineSessionSuperseded(error)) {',
    to: '    if (false && engineSessionSuperseded(error)) {',
    tests: [B1],
  },
  {
    id: 'E-32', what: 'B1: the hero prints its own line on a superseded session again', file: HERO,
    from: '      if (engineSessionSuperseded(e)) return;',
    to: '      if (false && engineSessionSuperseded(e)) return;',
    tests: [HERO_T],
  },
  {
    id: 'E-33', what: 'B1: the eviction is taken on the status alone, not on the body\'s marker', file: MAP,
    from: "  return err?.code === 'engine_refused' && err?.serverError === 'session_superseded';",
    to: "  return err?.code === 'engine_refused' && /** @type {any} */ (err)?.status === 401;",
    tests: [B1, HERO_T],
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
  const out = `/tmp/ec5-plant-${plant.id}.json`;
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
