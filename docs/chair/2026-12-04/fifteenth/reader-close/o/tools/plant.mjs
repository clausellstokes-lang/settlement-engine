// READER CLOSE 18: plant a fault, run the arm through scripts/gate-tail.sh, restore byte for byte (sha256 equal).
// Usage: node plant.mjs <tree> <plants.json> <label> [<label>...]   (labels select entries of plants.json; "all" runs each)
// plants.json: [{ label, edits: [{ file, old, new } | { file, append } | { file, create }], test, t?, expect }]
import { readFileSync, writeFileSync, existsSync, unlinkSync, appendFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const [tree, plantsFile, ...labels] = process.argv.slice(2);
const plants = JSON.parse(readFileSync(plantsFile, 'utf8'));
const LOG = process.env.PLANT_LOG || '/tmp/plants.ndjson';
const sha = (p) => (existsSync(p) ? createHash('sha256').update(readFileSync(p)).digest('hex') : 'absent');
for (const p of plants.filter((x) => labels.includes('all') || labels.includes(x.label))) {
  const saved = [];
  let ok = true;
  for (const e of p.edits) {
    const f = join(tree, e.file);
    const before = existsSync(f) ? readFileSync(f) : null;
    saved.push({ f, before, sha: sha(f) });
    if (e.create !== undefined) { writeFileSync(f, e.create); continue; }
    const text = before.toString();
    if (e.append !== undefined) { writeFileSync(f, text + e.append); continue; }
    const n = text.split(e.old).length - 1;
    if (n !== 1) { ok = false; console.log(`${p.label}: "${e.old.slice(0, 60)}" occurs ${n} times in ${e.file}; not planted`); break; }
    writeFileSync(f, text.replace(e.old, () => e.new));
  }
  let exit = null;
  let tail = '';
  if (ok) {
    const args = ['scripts/gate-tail.sh', '-n', '40', 'npx', 'vitest', 'run', p.test, ...(p.t ? ['-t', p.t] : [])];
    const r = spawnSync('sh', args, { cwd: tree, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    exit = r.status;
    tail = `${r.stdout || ''}${r.stderr || ''}`;
  }
  const restored = saved.reverse().map(({ f, before, sha: s0 }) => {
    if (before === null) { if (existsSync(f)) unlinkSync(f); } else writeFileSync(f, before);
    return { file: f.slice(tree.length + 1), equal: sha(f) === s0 };
  });
  const rec = { label: p.label, expect: p.expect, exit, planted: ok, restored, at: new Date().toISOString() };
  appendFileSync(LOG, `${JSON.stringify(rec)}\n`);
  writeFileSync(`${LOG}.${p.label}.txt`, tail);
  console.log(JSON.stringify(rec));
}
