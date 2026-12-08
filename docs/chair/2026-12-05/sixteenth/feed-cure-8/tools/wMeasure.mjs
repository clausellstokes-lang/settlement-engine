// W, MEASURE FIRST (FEED-CURE 8, part 4): every planted form of tools/wPlants.json, written, the arms (d), (f) and (g) of
// tests/security/playerFilesAtRest.test.js run, the file removed; prints which arms red and whether the file is named.
// Run in a plant worktree OUTSIDE the checkout: node <this> <wPlants.json> <plant worktree root> [ids...]
// node measure.mjs <plants.json> <treeRoot> [ids...]: for each plant, write it, run arms (d)(f)(g), remove it; print which arms red.
import { readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
const [plantsFile, root, ...only] = process.argv.slice(2);
const plants = JSON.parse(readFileSync(plantsFile, 'utf8')).filter((p) => !only.length || only.includes(p.id));
for (const p of plants) {
  const abs = join(root, p.path);
  if (existsSync(abs)) { console.log(`${p.id}: REFUSED, the path exists`); continue; }
  writeFileSync(abs, p.body + '\n');
  const r = spawnSync('npx', ['vitest', 'run', 'tests/security/playerFilesAtRest.test.js', '-t', '\\((d|f|g)\\) every', '--no-file-parallelism'], { cwd: root, encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' } });
  rmSync(abs);
  const out = (r.stdout || '') + (r.stderr || '');
  const red = ['d', 'f', 'g'].filter((a) => new RegExp(`FAIL .*> \\(${a}\\) every`).test(out));
  const named = out.includes(p.path);
  const git = spawnSync('git', ['status', '--porcelain', '--untracked-files=all'], { cwd: root, encoding: 'utf8' }).stdout.split('\n').filter((l) => l && !l.endsWith('node_modules')).join(';');
  console.log(`${p.id}: red [${red.join(',') || 'none'}] exit=${r.status} file-named=${named} tree=${git || 'clean'}`);
}
