#!/usr/bin/env node
/**
 * ENGINE-CURE 9's plants for unit B3-2 (E-40 onward): each applies one fault to the cure, runs the
 * named test file, records which arms red, restores the file and checks it byte for byte.
 * Run from the repository root:
 *   node docs/chair/2026-12-05/sixteenth/engine-cure/tools/plants-ec9.mjs [E-40 ...]
 */
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const MEMORY = 'src/store/evictedSaveMemory.js';
const AUTH = 'src/store/authSlice.js';
const LIFE = 'src/store/settlementLifecycleHelpers.js';
const EDITS = 'src/store/settlementPendingEdits.js';
const B32 = 'tests/store/evictedSaveGiveBack.test.js';

const PLANTS = [
  {
    id: 'E-40', what: 'B3-2: the give-back does not ask which account signed in', file: MEMORY,
    from: "  if (userId == null || String(userId) !== m.userId) return null;\n",
    to: "",
    tests: [B32],
  },
  {
    id: 'E-41', what: 'B3-2: the give-back does not ask which town is on screen (both walls: at the take and at the give-back)',
    edits: [
      { file: MEMORY, from: "  if (townId == null || String(townId) !== m.townId) return null;\n", to: "" },
      { file: AUTH, from: "  if (String(now.settlement.id) !== back.townId) return;\n", to: "" },
    ],
    tests: [B32],
  },
  {
    id: 'E-42', what: 'B3-2: the give-back does not ask whether the page held a save id', file: MEMORY,
    from: "  if (activeSaveId != null) return null;\n",
    to: "",
    tests: [B32],
  },
  {
    id: 'E-43', what: 'B3-2: the roads that leave the town do not forget', file: LIFE,
    from: "  forgetEvictedSave();\n",
    to: "",
    tests: [B32],
  },
  {
    id: 'E-44', what: 'B3-2: a sign-out the person asked for does not forget', file: AUTH,
    from: "    forgetEvictedSave();\n    try {\n      await authService.signOut();\n    } catch (e) {\n      console.error('Sign out error:', e);\n    }\n    forgetEvictedSave();\n",
    to: "    try {\n      await authService.signOut();\n    } catch (e) {\n      console.error('Sign out error:', e);\n    }\n",
    tests: [B32],
  },
  {
    id: 'E-45', what: 'B3-2: the edits made while signed out are not re-owned at the give-back', file: AUTH,
    from: "  reownEvictedDraftEdits(set, get, { draftKey: `draft:${back.townId}`, saveId: back.saveId, revision: back.revision });\n",
    to: "",
    tests: [B32],
  },
  {
    id: 'E-46', what: 'B3-2: re-owned but not re-stamped (left stale under the save)', file: EDITS,
    from: "    if (intent.sourceFingerprint && intent.sourceFingerprint === draftFingerprint) {\n",
    to: "    if (false) {\n",
    tests: [B32],
  },
  {
    id: 'E-47', what: 'B3-2: the re-owned edits jump ahead of the edits staged before (staging order lost)', file: EDITS,
    from: "  set((draft) => { draft.pendingEditsQueue = next; });\n  return moving.size;\n",
    to: "  const movedFirst = [...next.filter((i) => i?.ownerRef?.id === saveKey && moving.has(queue[next.indexOf(i)])), ...next.filter((i) => !(i?.ownerRef?.id === saveKey && moving.has(queue[next.indexOf(i)])))];\n  set((draft) => { draft.pendingEditsQueue = movedFirst; });\n  return moving.size;\n",
    tests: [B32],
  },
  {
    id: 'E-48', what: 'B3-2: the save id is never given back (the measured defect)', file: AUTH,
    from: "        if (evictedSaveBack) giveBackEvictedSave(set, get, evictedSaveBack);\n",
    to: "",
    tests: [B32],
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
  const out = `/tmp/ec9-plant-${plant.id}.json`;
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
