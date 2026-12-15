#!/usr/bin/env node
/**
 * ENGINE-CURE 17's plants (E-85 onward), on the read at the return off the Library: each applies one
 * fault, runs the named test file, records which arms red, restores the file and checks it byte for
 * byte. Same runner as plants-ec16.mjs. Run from the repository root:
 *   node docs/chair/2026-12-05/sixteenth/engine-cure/tools/plants-ec17.mjs [E-85 ...]
 */
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const AUTH = 'src/store/authSlice.js';
const READ = 'src/store/evictedSaveReturnRead.js';
const ARMS = 'tests/ui/evictedSaveReturnRead.test.jsx';

const PLANTS = [
  {
    id: 'E-85', what: 'the read taken out: the give-back makes no read at the return (the base)', file: AUTH,
    from: "  readSaveAtReturn(get, { userId: back.userId, saveId: back.saveId, townId: back.townId });\n",
    to: "",
    tests: [ARMS],
  },
  {
    id: 'E-86', what: 'the refusal made blind: every answered read counts as unread, so a commit after the return is refused where nothing changed', file: READ,
    from: "      if (owed === o) owed = null;\n      return true;\n",
    to: "      return false;\n",
    tests: [ARMS],
  },
  {
    id: 'E-87', what: 'the read made at a commit with no return before it', file: READ,
    from: "  const o = owed;\n  if (!o) return true;\n",
    to: "  const o = owed;\n  if (!o) { await savesService.list(); return true; }\n",
    tests: [ARMS],
  },
  {
    id: 'E-88', what: 'the read answers but the stored row is never put on screen (the change unseen by the review)', file: READ,
    from: "        if (row && isSaveActive(row) && basis && stored !== basis.revision) {\n",
    to: "        if (false) {\n",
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
  const out = `/tmp/ec17-plant-${plant.id}.json`;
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
