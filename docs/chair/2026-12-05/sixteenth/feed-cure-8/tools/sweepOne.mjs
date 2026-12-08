#!/usr/bin/env node
/**
 * ONE SWEEP ENTRY, RUN THROUGH THE SWEEP'S OWN MECHANISM (FEED-CURE 8, part S). Builds a script from
 * `scripts/mutation-sweep.sh` itself: its whole prologue (the dirty-tree guard and the four check functions, byte for
 * byte, the `cd` line pointed at the tree root), the entries whose label is named (each entry is every command line
 * since the previous entry's check call, with that call and its continuation lines), and its whole epilogue (the
 * results, the leftover check, the exit code). Nothing of the sweep is re-implemented.
 *
 *   node docs/chair/2026-12-05/sixteenth/feed-cure-8/tools/sweepOne.mjs "<label>" ["<label>" ...]
 *   node docs/chair/2026-12-05/sixteenth/feed-cure-8/tools/sweepOne.mjs --list   (every entry the tool sees)
 *
 * Run from the tree root, on a tree whose sweep targets are clean (the sweep's own guard refuses otherwise). Exits with
 * the sweep's own code (the count of MISSED and BROKEN), or 2 when a label is not found.
 */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const ROOT = process.cwd();
const src = readFileSync(join(ROOT, 'scripts/mutation-sweep.sh'), 'utf8').split('\n');
const start = src.findIndex((l) => l.startsWith('echo "Running mutation sweep'));
const end = src.findIndex((l, i) => i > start && l.startsWith('echo "── Mutation sweep results'));
if (start < 0 || end < 0) { console.error('the sweep script lost its markers'); process.exit(2); }
const prologue = src.slice(0, start + 1).map((l) => (l.startsWith('cd "$(dirname "$0")/.."') ? `cd ${JSON.stringify(ROOT)} || exit 2` : l));
const epilogue = src.slice(end - 1);

/** The entries: each is the command lines since the last check call, ending with a check call and its continuations. */
const entries = [];
let pending = [];
for (let i = start + 1; i < end - 1; i++) {
  const line = src[i];
  const call = /^\s*check_(?:caught|caught_missing|caught_planted|clear)\s+"([^"]+)"/.exec(line);
  if (!call) { if (line.trim() && !line.trim().startsWith('#')) pending.push(line); continue; }
  const body = [...pending, line];
  while (src[i].trimEnd().endsWith('\\')) body.push(src[++i]);
  entries.push({ label: call[1], body });
  pending = [];
}
const wanted = process.argv.slice(2);
if (wanted[0] === '--list') { for (const e of entries) console.log(e.label); console.log(`${entries.length} entries`); process.exit(0); }
const picked = [];
for (const label of wanted) {
  const e = entries.find((x) => x.label === label);
  if (!e) { console.error(`no entry with the label: ${label}`); process.exit(2); }
  picked.push(e);
}
const script = [...prologue, ...picked.flatMap((e) => ['', ...e.body]), ...epilogue].join('\n');
const dir = mkdtempSync(join(tmpdir(), 'sweep-one-'));
writeFileSync(join(dir, 'sweep-one.sh'), script);
console.log(`sweep-one: ${picked.length} entr${picked.length === 1 ? 'y' : 'ies'} (${join(dir, 'sweep-one.sh')})`);
for (const e of picked) console.log(e.body.map((l) => `  | ${l.slice(0, 160)}`).join('\n'));
const run = spawnSync('bash', [join(dir, 'sweep-one.sh')], { stdio: 'inherit', cwd: ROOT });
process.exit(run.status ?? 1);
