#!/usr/bin/env node
/**
 * ENGINE-CURE 8's plants for unit B3-1 (E-37 onward): each applies one fault to the cured banner,
 * runs the named test files, records which arms red, restores the file and checks it byte for byte.
 * Run from the repository root:
 *   node docs/chair/2026-12-05/sixteenth/engine-cure/tools/plants-ec8.mjs [E-37 ...]
 */
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const BANNER = 'src/components/SessionEvictedBanner.jsx';
const B31 = 'tests/ui/sessionEvictedBannerOneSentence.test.jsx';

const PLANTS = [
  {
    id: 'E-37', what: 'B3-1: the banner chooses its words by the settlement on screen (a draft test)', file: BANNER,
    from: "  const evicted = useStore((s) => s.sessionEvicted);\n",
    to: "  const evicted = useStore((s) => s.sessionEvicted);\n  const draft = useStore((s) => !!s.settlement && !s.activeSaveId);\n  if (evicted && draft) return <div role=\"alert\">Signed out because your account signed in on another device. This settlement is not saved yet.</div>;\n",
    tests: [B31],
  },
  {
    id: 'E-38', what: 'B3-1: the sentence loses its last clause (the roads that lose the page go unsaid)', file: BANNER,
    from: " Any other way of signing in reloads this\n        page and loses it.\n",
    to: "\n",
    tests: [B31],
  },
  {
    id: 'E-39', what: 'B3-1: the banner reads the save id (a test of state with no visible effect)', file: BANNER,
    from: "  const evicted = useStore((s) => s.sessionEvicted);\n",
    to: "  const evicted = useStore((s) => s.sessionEvicted);\n  useStore((s) => s.activeSaveId);\n",
    tests: [B31],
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
  const out = `/tmp/ec8-plant-${plant.id}.json`;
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
