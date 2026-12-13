#!/usr/bin/env node
// JOIN MEASURE 1, unit 4: each lane's trial merge onto a start commit (the fourth join's tip, or a stack's last step),
// by `git merge-tree --write-tree` (no worktree, no ref, nothing written but loose objects; PUSHED NOWHERE): CLEAN, or
// its conflicted files with the count of conflicted hunks in each (the `<<<<<<<` markers in the merged blob).
//
// HOW TO RUN (after the lanes are fetched into refs/jm/heads/*):
//   node docs/chair/2026-12-13/nineteenth/join-measure/tools/conflicts.mjs --names <file, one lane a line> [--start <sha>] [--out <file.tsv>]
// Each lane is merged onto --start by itself. A stack of merges is made by tools/trial-merge.sh, whose scratch commits
// pass the repository's commit hook.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const opt = (n, d) => (args.indexOf(n) >= 0 ? args[args.indexOf(n) + 1] : d);
const start = opt('--start', 'cdd43784ba505aab9a3b9dbe4c02002aa6e83abd');
const OUT = opt('--out', '');
const names = readFileSync(opt('--names', ''), 'utf8').split('\n').map((s) => s.trim()).filter(Boolean);
const run = (a, input) => {
  try {
    return { code: 0, out: execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 30, input, stdio: ['pipe', 'pipe', 'pipe'] }) };
  } catch (e) {
    return { code: e.status, out: e.stdout?.toString() ?? '' };
  }
};
const rows = [];
for (const n of names) {
  const tip = run(['rev-parse', `refs/jm/heads/${n}`]).out.trim();
  const r = run(['merge-tree', '--write-tree', '--name-only', '-z', start, tip]);
  const parts = r.out.split('\0');
  const tree = parts[0].trim();
  // with --name-only -z: tree, then conflicted paths until an empty field, then the messages
  const files = [];
  for (let i = 1; i < parts.length && parts[i] !== ''; i++) files.push(parts[i]);
  const uniq = [...new Set(files)];
  const hunks = uniq.map((f) => {
    const b = run(['cat-file', '-p', `${tree}:${f}`]);
    return b.code === 0 ? (b.out.match(/^<<<<<<< /gm) || []).length : 0;
  });
  const row = { lane: n, tip, start, clean: r.code === 0, files: uniq, hunks };
  rows.push(row);
  console.log(`${n} ${tip.slice(0, 10)} onto ${start.slice(0, 10)}: ${row.clean ? 'CLEAN' : `CONFLICT ${uniq.length} file(s), ${hunks.reduce((a, b) => a + b, 0)} hunk(s)`}`);
  for (let i = 0; i < uniq.length; i++) console.log(`  ${uniq[i]} hunks=${hunks[i]}`);
}
if (OUT)
  writeFileSync(
    OUT,
    ['lane\ttip\tonto\tresult\tconflicted_files\thunks\tfiles', ...rows.map((r) => `${r.lane}\t${r.tip}\t${r.start}\t${r.clean ? 'CLEAN' : 'CONFLICT'}\t${r.files.length}\t${r.hunks.reduce((a, b) => a + b, 0)}\t${r.files.map((f, i) => `${f}(${r.hunks[i]})`).join(' ')}`)].join('\n') + '\n',
  );
