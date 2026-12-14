#!/usr/bin/env node
/**
 * ENGINE-CURE 13's plants (E-62 onward; E-61 is taken: plants-ec11.mjs records it as tried): each
 * applies one fault, runs the named test file, records which arms red, restores the file and checks
 * it byte for byte. Same runner as plants-ec11.mjs. Run from the repository root:
 *   node docs/chair/2026-12-05/sixteenth/engine-cure/tools/plants-ec13.mjs [E-62 ...]
 */
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const ACTIONS = 'src/store/settlementPendingEditActions.js';
const MEMORY = 'src/store/evictedSaveMemory.js';
const ARMS = 'tests/ui/evictedSaveCommitHeld.test.jsx';
const GUARD = '  if (evictedSaveHeldFor(get().settlement?.id)) {\n';

const PLANTS = [
  {
    id: 'E-62', what: 'unit 2b: the guard removed (a commit while the memory is held applies and writes as before)', file: ACTIONS,
    from: GUARD, to: '  if (false && evictedSaveHeldFor(get().settlement?.id)) {\n', tests: [ARMS],
  },
  {
    id: 'E-63', what: 'unit 2b: the guard reads any held memory, whatever town is on screen', file: MEMORY,
    from: '  return memory != null && townId != null && String(townId) === memory.townId;\n', to: '  return memory != null;\n', tests: [ARMS],
  },
  {
    id: 'E-64', what: 'unit 2b: the guard applies nothing but drops the staged edits', file: ACTIONS,
    from: GUARD,
    to: GUARD + '    set((d) => { d.pendingEditsQueue = (d.pendingEditsQueue || []).filter((e) => !scope.intentIds.includes(e.id)); });\n',
    tests: [ARMS],
  },
  {
    id: 'E-65', what: 'unit 2b: the guard answers applied (the callers say nothing)', file: ACTIONS,
    from: "      status: 'failed',\n      reason: 'signed_out',\n", to: "      status: 'applied',\n      reason: 'signed_out',\n", tests: [ARMS],
  },
  {
    id: 'E-66', what: 'unit 2b: the give-back ignores the account (another account signing in is given the save)', file: MEMORY,
    from: '  if (userId == null || String(userId) !== m.userId) return null;\n', to: '  if (userId == null) return null;\n', tests: [ARMS],
  },
  {
    id: 'E-67', what: 'unit 2b: a sign-in that gives nothing back drops the staged edits without a word', file: 'src/store/authSlice.js',
    from: '        if (evictedSaveBack) giveBackEvictedSave(set, get, evictedSaveBack);\n',
    to: '        if (!evictedSaveBack) set((s) => { s.pendingEditsQueue = []; });\n        if (evictedSaveBack) giveBackEvictedSave(set, get, evictedSaveBack);\n',
    tests: [ARMS],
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
  const out = `/tmp/ec13-plant-${plant.id}.json`;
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
