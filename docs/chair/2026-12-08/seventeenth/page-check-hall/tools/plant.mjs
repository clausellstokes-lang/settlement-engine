#!/usr/bin/env node
// plant.mjs (PAGE CHECK READING, copied by PAGE CHECK HALL with the red arm's failing line added; the seventeenth chair): plant each fault of a list in a PLANT WORKTREE outside the
// reader's checkout, run the one test file that guards it BY NAME through scripts/gate-tail.sh, then restore the file
// byte for byte (sha256 before == sha256 after, else the run stops). One JSON line a plant.
//
//   node plant.mjs --tree <plant worktree> --list <plants.json> [--only id,id]
//
// plants.json: [{ "id", "arm", "file", "old", "new", "test" }]; `old` must occur exactly once in `file`.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
const a = Object.fromEntries(process.argv.slice(2).reduce((m, v, i, arr) => (v.startsWith('--') ? [...m, [v.slice(2), arr[i + 1]]] : m), []));
const list = JSON.parse(readFileSync(a.list, 'utf8')).filter((p) => !a.only || a.only.split(',').includes(p.id));
const sha = (b) => createHash('sha256').update(b).digest('hex');
let bad = 0;
for (const p of list) {
  const f = join(a.tree, p.file);
  const orig = readFileSync(f);
  const before = sha(orig);
  const text = orig.toString('utf8');
  const n = text.split(p.old).length - 1;
  if (n !== 1) { console.log(JSON.stringify({ id: p.id, error: `old occurs ${n} times` })); bad++; continue; }
  writeFileSync(f, text.replace(p.old, p.new));
  const jf = join(tmpdir(), `plant-${p.id}-${process.pid}.json`);
  const r = spawnSync('sh', ['scripts/gate-tail.sh', 'npx', 'vitest', 'run', p.test, '--reporter=default', '--reporter=json', `--outputFile.json=${jf}`], { cwd: a.tree, encoding: 'utf8', maxBuffer: 1 << 26 });
  let redArms = null;
  try { redArms = JSON.parse(readFileSync(jf, 'utf8')).testResults.flatMap((t) => t.assertionResults).filter((x) => x.status === 'failed').map((x) => `${x.title.slice(0, 70)} @${(String(x.failureMessages?.[0] || '').match(/\.test\.jsx?:(\d+)/) || [])[1] || '?'}`); } catch { /* no json */ }
  writeFileSync(f, orig);
  const after = sha(readFileSync(f));
  const out = (r.stdout || '') + (r.stderr || '');
  const failed = [...out.matchAll(/(?:×|FAIL)\s+([^\n]{0,140})/g)].map((m) => m[1].trim()).filter((s) => !/^\s*$/.test(s)).slice(0, 6);
  const tests = (out.match(/Tests\s+[^\n]+/) || [''])[0].replace(/\x1b\[[0-9;]*m/g, '');
  console.log(JSON.stringify({ id: p.id, arm: p.arm, test: p.test, exit: r.status, red: r.status !== 0, tests, redArms: redArms ?? failed, restored: before === after, sha256: before.slice(0, 16) }));
  if (before !== after) { console.log('RESTORE FAILED: stop'); process.exit(3); }
}
process.exit(bad ? 2 : 0);
