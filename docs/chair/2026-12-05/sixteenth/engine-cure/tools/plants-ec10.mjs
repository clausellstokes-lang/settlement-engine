#!/usr/bin/env node
/**
 * ENGINE-CURE 10's plants (E-49 onward): each applies (one file per edit list entry; never two
 * edits in one file, which the runner would write over each other) one fault to the cure, runs the named test
 * file, records which arms red, restores the file and checks it byte for byte. Same runner as
 * plants-ec9.mjs. Run from the repository root:
 *   node docs/chair/2026-12-05/sixteenth/engine-cure/tools/plants-ec10.mjs [E-49 ...]
 */
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const MEMORY = 'src/store/evictedSaveMemory.js';
const AUTH = 'src/store/authSlice.js';
const HOOK = 'src/hooks/useOwnerScopedSaves.js';
const CACHE = 'src/store/savedSettlementsHydration.js';
const PANEL = 'src/components/SettlementsPanel.jsx';
const DETAIL = 'src/components/SettlementDetail.jsx';
const LIB = 'tests/ui/evictedSaveLibraryAcross.test.jsx';

const PLANTS = [
  {
    id: 'E-49', what: 'unit 1: the Library keeps the given-back id on its MOUNT too (not only on an owner change)', file: HOOK,
    from: "    const keptSaveId = boundarySeenRef.current\n",
    to: "    const keptSaveId = true\n",
    tests: [LIB],
  },
  {
    id: 'E-50', what: 'unit 1: the Library never keeps the given-back id (the measured defect)', file: HOOK,
    from: "    if (keptSaveId == null) clearSavedSettlements(owner);\n",
    to: "    if (true) clearSavedSettlements(owner);\n",
    tests: [LIB],
  },
  {
    id: 'E-51', what: 'unit 1: the Library keeps the id but does not reopen the save', file: PANEL,
    from: "    reopenGivenBackRef.current = boundary?.keptSaveId ?? null;\n",
    to: "    reopenGivenBackRef.current = null;\n",
    tests: [LIB],
  },
  {
    id: 'E-52', what: 'unit 1: the reopen keeps the page\'s older town (the skip the chair ruled out: no re-read while the id is held)', file: DETAIL,
    from: "      if (typeof live.hydrateFromSave === 'function') {\n        live.hydrateFromSave(detail.saveData);\n",
    to: "      if (typeof live.hydrateFromSave === 'function' && String(live.activeSaveId) !== String(detail.saveData.id)) {\n        live.hydrateFromSave(detail.saveData);\n",
    tests: [LIB],
  },
  {
    id: 'E-53', what: 'unit 1: the mark does not ask which account the boundary is for', file: MEMORY,
    from: "  if (ownerId == null || String(ownerId) !== g.userId) return null;\n",
    to: "",
    tests: [LIB],
  },
  {
    id: 'E-54', what: 'unit 1: the mark is not spent at its read', file: MEMORY,
    from: "  const g = givenBack;\n  givenBack = null;\n",
    to: "  const g = givenBack;\n",
    tests: [LIB],
  },
  {
    id: 'E-55', what: 'unit 1: the mark does not ask which save or which town', file: MEMORY,
    from: "  if (activeSaveId == null || String(activeSaveId) !== g.saveId) return null;\n  if (townId == null || String(townId) !== g.townId) return null;\n",
    to: "",
    tests: [LIB],
  },
  {
    id: 'E-56', what: 'unit 1: forgetting the memory leaves the mark', file: MEMORY,
    from: "  memory = null;\n  givenBack = null;\n}", to: "  memory = null;\n}",
    tests: [LIB],
  },
  {
    id: 'E-59', what: 'unit 1: the next sign-in\'s take leaves the mark', file: MEMORY,
    from: "  memory = null;\n  givenBack = null;\n  if (!m) return null;", to: "  memory = null;\n  if (!m) return null;",
    tests: [LIB],
  },
  {
    id: 'E-57', what: 'unit 1: the cache clear keeps whatever id it is handed', file: CACHE,
    from: "    if (keepActiveSaveId == null || state.activeSaveId == null\n      || String(state.activeSaveId) !== String(keepActiveSaveId)) {\n",
    to: "    if (keepActiveSaveId == null) {\n",
    tests: [LIB],
  },
  {
    id: 'E-58', what: 'unit 1: a sign-out the person asked for does not forget (Library mounted)', file: AUTH,
    from: "    forgetEvictedSave();\n    try {\n      await authService.signOut();\n    } catch (e) {\n      console.error('Sign out error:', e);\n    }\n    forgetEvictedSave();\n",
    to: "    try {\n      await authService.signOut();\n    } catch (e) {\n      console.error('Sign out error:', e);\n    }\n",
    tests: [LIB],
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
  const out = `/tmp/ec10-plant-${plant.id}.json`;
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
