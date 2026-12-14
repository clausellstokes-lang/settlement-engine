#!/usr/bin/env node
/**
 * ENGINE-CURE 3's plants (E-20 onward): each applies one fault to the cured source, runs the arms'
 * file, records which arms red, restores the file and checks it byte for byte (sha256 before =
 * after). Run from the repository root:
 *   node docs/chair/2026-12-05/sixteenth/engine-cure/tools/plants-ec3.mjs
 * It refuses to start on a file whose text does not hold the plant's anchor exactly once.
 */
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const TEST = 'tests/lib/engineRemoteRegenSectionSaid.test.js';
const LANE = 'src/store/settlementRegenAction.js';
const MAP = 'src/lib/engineRefusal.js';
const TRANSPORT = 'src/lib/engineRemote.js';

const PLANTS = [
  {
    id: 'E-20', what: 'the size refusal says the general sentence (the 413 branch dropped)', file: MAP,
    from: "if (err?.code === 'engine_refused' && err?.status === 413) {",
    to: "if (false && err?.code === 'engine_refused' && err?.status === 413) {",
  },
  {
    id: 'E-21', what: 'a failure is said, then thrown on (the rejection goes on)', file: LANE,
    from: '    const err = /** @type {{ code?: unknown }|null|undefined} */ (error);\n',
    to: '    const err = /** @type {{ code?: unknown }|null|undefined} */ (error);\n    if (err) throw error;\n',
  },
  {
    id: 'E-22', what: 'a failure is settled unsaid (no record)', file: LANE,
    from: '    set((s) => { s.lastRefusal = refusalOf(said.reason, said.vars); });\n',
    to: '    void refusalOf;\n',
  },
  {
    id: 'E-23', what: 'a failure writes to the town and the save before it settles', file: LANE,
    from: "    if (served && 'refused' in served) return served.refused;\n    /** @type {Record<string, unknown>} */\n    const result = eng ? eng.regenHistoryPipeline",
    to: "    if (served && 'refused' in served) { set((s) => { /** @type {any} */ (s.settlement)._regenSeed = 'planted'; }); get().updateSavedSettlement?.(get().activeSaveId ?? 'x', {}); return served.refused; }\n    /** @type {Record<string, unknown>} */\n    const result = eng ? eng.regenHistoryPipeline",
  },
  {
    id: 'E-24', what: 'a success clears only the four old reasons (the new two outlive it)', file: LANE,
    from: 'const ENGINE_REASONS = new Set(SECTION_REROLL_REFUSAL_REASONS);',
    to: "const ENGINE_REASONS = new Set(SECTION_REROLL_REFUSAL_REASONS.filter((r) => !r.startsWith('reroll')));",
  },
  {
    id: 'E-25', what: 'only a typed failure is said; one with no code goes on thrown', file: LANE,
    from: '    const said = sectionRerollRefusalOf(error);\n',
    to: "    if (typeof (/** @type {any} */ (error))?.code !== 'string') throw error;\n    const said = sectionRerollRefusalOf(error);\n",
  },
  {
    id: 'E-26', what: 'part 4: the section check dropped (a reply without the section is written)', file: TRANSPORT,
    from: "  if (section === 'npcs' ? !Array.isArray(carried) : (!carried || typeof carried !== 'object' || Array.isArray(carried))) {",
    to: '  if (false && carried === carried) {',
  },
  {
    id: 'E-27', what: 'part 4: only presence checked, the section\'s type ignored', file: TRANSPORT,
    from: "  if (section === 'npcs' ? !Array.isArray(carried) : (!carried || typeof carried !== 'object' || Array.isArray(carried))) {",
    to: '  if (carried == null) {',
  },
];

const sha = (text) => createHash('sha256').update(text).digest('hex');
const rows = [];
for (const plant of PLANTS) {
  const before = readFileSync(plant.file, 'utf8');
  const count = before.split(plant.from).length - 1;
  if (count !== 1) throw new Error(`${plant.id}: anchor found ${count} times in ${plant.file}`);
  const shaBefore = sha(before);
  const out = `/tmp/ec3-plant-${plant.id}.json`;
  try {
    writeFileSync(plant.file, before.replace(plant.from, plant.to));
    spawnSync('npx', ['vitest', 'run', TEST, '--reporter=json', `--outputFile=${out}`], { stdio: 'ignore' });
  } finally {
    writeFileSync(plant.file, before);
  }
  const shaAfter = sha(readFileSync(plant.file, 'utf8'));
  let red = [];
  try {
    const report = JSON.parse(readFileSync(out, 'utf8'));
    red = report.testResults.flatMap((f) => f.assertionResults)
      .filter((a) => a.status === 'failed').map((a) => a.title.slice(0, 3));
    rmSync(out);
  } catch { red = ['(no report)']; }
  rows.push({ id: plant.id, what: plant.what, file: plant.file, red, restored: shaBefore === shaAfter, sha: shaBefore.slice(0, 12) });
}
for (const r of rows) console.log(JSON.stringify(r));
if (rows.some((r) => !r.restored || r.red.length === 0)) process.exitCode = 1;
