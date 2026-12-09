// plantRun.mjs: plant a fault in a worktree, run named test files, restore byte for byte.
// node plantRun.mjs <tree> <spec.json> <out.json>
// spec: { "edits": [{ "file": "<rel>", "old": "<exact text, must occur once>" | null (a new file), "new": "<text>" }], "tests": ["<rel test file>", ...] }
// Exit: 0 when the run finished and every file was restored (sha256 equal, git status clean); 3 on a restore fault.
import { existsSync, mkdirSync, readFileSync, rmSync, rmdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
const [tree, specPath, out] = process.argv.slice(2);
const spec = JSON.parse(readFileSync(specPath, 'utf8'));
const sha = (b) => createHash('sha256').update(b).digest('hex');
const saved = new Map();
const created = []; const createdDirs = [];
for (const e of spec.edits) {
  const abs = join(tree, e.file);
  if (e.old === null) { if (existsSync(abs)) { console.error(`PLANT REFUSED: ${e.file} exists`); process.exit(2); } let d = dirname(abs); const mk = []; while (!existsSync(d)) { mk.unshift(d); d = dirname(d); } for (const m of mk) { mkdirSync(m); createdDirs.unshift(m); } writeFileSync(abs, e.new); created.push(abs); continue; }
  const before = saved.get(abs) ?? readFileSync(abs);
  if (!saved.has(abs)) saved.set(abs, before);
  const text = readFileSync(abs, 'utf8');
  const n = text.split(e.old).length - 1;
  if (n !== 1) { console.error(`PLANT REFUSED: "${e.old.slice(0, 60)}" occurs ${n} times in ${e.file}`); for (const [a, b] of saved) writeFileSync(a, b); process.exit(2); }
  writeFileSync(abs, text.replace(e.old, () => e.new));
}
const r = spawnSync('npx', ['vitest', 'run', ...spec.tests, '--reporter=json', `--outputFile.json=${out}`], { cwd: tree, encoding: 'utf8', maxBuffer: 1 << 28 });
let bad = 0;
for (const abs of created) { rmSync(abs); console.log(`removed planted file ${abs.slice(tree.length + 1)}`); }
for (const d of createdDirs) { rmdirSync(d); console.log(`removed planted folder ${d.slice(tree.length + 1)}`); }
for (const [abs, bytes] of saved) {
  writeFileSync(abs, bytes);
  if (sha(readFileSync(abs)) !== sha(bytes)) { bad += 1; console.error(`RESTORE FAULT ${abs}`); }
  else console.log(`restored ${abs.slice(tree.length + 1)} sha256 ${sha(bytes).slice(0, 16)} equal`);
}
const st = spawnSync('git', ['-C', tree, 'status', '--porcelain'], { encoding: 'utf8' }).stdout.trim();
console.log(`vitest exit ${r.status}; git status after restore: ${st ? 'DIRTY\n' + st : 'clean'}`);
process.exit(bad || st ? 3 : 0);
