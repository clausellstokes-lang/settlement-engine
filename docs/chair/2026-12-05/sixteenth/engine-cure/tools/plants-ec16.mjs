#!/usr/bin/env node
/**
 * ENGINE-CURE 16's plants (E-76 onward): each
 * applies one fault, runs the named test file, records which arms red, restores the file and checks
 * it byte for byte. Same runner as plants-ec13.mjs. Run from the repository root:
 *   node docs/chair/2026-12-05/sixteenth/engine-cure/tools/plants-ec16.mjs [E-76 ...]
 */
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const LANE = 'src/store/settlementRederiveAction.js';
const SLICE = 'src/store/editSlice.js';
const REDERIVE_ARMS = 'tests/store/rederiveRefusalSaid.test.js';
const PANEL = 'src/components/surveyor/ConstructionPanel.jsx';
const BUILD_ARMS = 'tests/components/surveyorBuildRefusalSaid.test.jsx';
const AUTH = 'src/store/authSlice.js';
const ORDER_ARMS = 'tests/ui/evictedSaveRenewalOrder.test.jsx';

const PLANTS = [
  {
    id: 'E-76', what: 'unit B, the re-derive: an account that is not active is not said', file: LANE,
    from: "  set((s) => { s.lastRefusal = refusalOf(REFUSAL_REASONS.ACCOUNT_INACTIVE_REROLL); });\n",
    to: "",
    tests: [REDERIVE_ARMS],
  },
  {
    id: 'E-77', what: 'unit B, the re-derive: a superseded session is not handed to the sign-out notice', file: LANE,
    from: "    get().evictSession?.();\n",
    to: "",
    tests: [REDERIVE_ARMS],
  },
  {
    id: 'E-78', what: 'unit B, the re-derive over-broad: every failure is said as the inactive account', file: LANE,
    from: "  if (sectionRerollRefusalOf(error).reason !== REFUSAL_REASONS.ACCOUNT_INACTIVE_REROLL) return;\n",
    to: "",
    tests: [REDERIVE_ARMS],
  },
  {
    id: 'E-79', what: 'unit B, the re-derive: the caller swallows the rejection again (the base)', file: SLICE,
    from: "    /** @type {{sayRederiveRefusal?: Function}} */ (lane).sayRederiveRefusal?.(error, get, set);\n",
    to: "",
    tests: [REDERIVE_ARMS],
  },
  {
    id: 'E-80', what: 'unit B, the Build tab: an account that is not active is printed as any failure (the base)', file: PANEL,
    from: "      const inactive = said?.reason === REFUSAL_REASONS.ACCOUNT_INACTIVE_FORGE\n",
    to: "      const inactive = false\n",
    tests: [BUILD_ARMS],
  },
  {
    id: 'E-81', what: 'unit B, the Build tab: a superseded session is not handed to the sign-out notice', file: PANEL,
    from: "        evictSession?.();\n        return;\n",
    to: "",
    tests: [BUILD_ARMS],
  },
  {
    id: 'E-82', what: 'unit B, the Build tab over-broad: every engine refusal with a sentence of its own is said by it', file: PANEL,
    from: "      const inactive = said?.reason === REFUSAL_REASONS.ACCOUNT_INACTIVE_FORGE\n",
    to: "      const inactive = said\n",
    tests: [BUILD_ARMS],
  },
  {
    id: 'E-83', what: 'unit C: a same-account renewal between the eviction and its sign-out is taken as a return (the base)', file: AUTH,
    from: "        if (atRenewal.sessionEvicted && atRenewal.auth?.user?.id != null && user?.id != null\n",
    to: "        if (false && atRenewal.sessionEvicted && atRenewal.auth?.user?.id != null && user?.id != null\n",
    tests: [ORDER_ARMS],
  },
  {
    id: 'E-84', what: 'unit C over-broad: while the flag is up every sign-in is held back, the return after the sign-out too', file: AUTH,
    from: "        if (atRenewal.sessionEvicted && atRenewal.auth?.user?.id != null && user?.id != null\n          && String(user.id) === String(atRenewal.auth.user.id)) {\n",
    to: "        if (atRenewal.sessionEvicted) {\n",
    tests: [ORDER_ARMS],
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
  const out = `/tmp/ec16-plant-${plant.id}.json`;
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
