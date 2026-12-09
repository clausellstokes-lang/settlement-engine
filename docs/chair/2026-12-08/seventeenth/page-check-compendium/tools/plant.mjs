#!/usr/bin/env node
/**
 * plant.mjs: PAGE CHECK COMPENDIUM's planter (reading 2). One plant: a literal text replaced once in one
 * file of a PLANT WORKTREE (never the reader's checkout), one test file run by name (optionally one arm by
 * -t), the file restored from the bytes read before, and its sha256 compared.
 *
 *   node plant.mjs --tree ../plant --id P1 --file src/x.jsx --find 'old' --replace 'new' \
 *        --test tests/ui/x.test.jsx [--name 'arm title fragment'] --logs <dir> [--expect red|green]
 *
 * --find must occur EXACTLY ONCE in the file (else no plant, exit 2). The test runs as
 * `sh scripts/gate-tail.sh npx vitest run <test> [-t <name>]` in the tree, its whole output in
 * <logs>/<id>.log. Prints one JSON line: id, file, test, exit, the vitest summary, sha256 before and after
 * the restore and whether they are equal. Exit 0 when restored equal, 3 when not.
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const a = {};
for (let i = 2; i < process.argv.length; i += 2) a[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const tree = resolve(a.tree);
const file = join(tree, a.file);
const sha = (b) => createHash('sha256').update(b).digest('hex');
const before = readFileSync(file);
const shaBefore = sha(before);
const text = before.toString('utf8');
const n = text.split(a.find).length - 1;
if (n !== 1) { console.log(JSON.stringify({ id: a.id, error: `find occurs ${n} times` })); process.exit(2); }
writeFileSync(file, text.replace(a.find, () => a.replace));
mkdirSync(a.logs, { recursive: true });
const args = ['scripts/gate-tail.sh', '-n', '150', 'npx', 'vitest', 'run', ...a.test.split(',')]; // files by name, comma-separated
if (a.name) args.push('-t', a.name);
const r = spawnSync('sh', args, { cwd: tree, encoding: 'utf8', maxBuffer: 1 << 28 });
writeFileSync(join(a.logs, `${a.id}.log`), (r.stdout || '') + (r.stderr || '') + `\nEXIT ${r.status}\n`);
writeFileSync(file, before);
const shaAfter = sha(readFileSync(file));
const out = (r.stdout || '') + (r.stderr || '');
const summary = (out.match(/Tests\s+[^\n]*/g) || []).pop() || '';
const firstFail = (out.match(/(?:AssertionError|Error): [^\n]*/) || [''])[0].slice(0, 160);
const verdict = r.status === 0 ? 'green' : 'red';
console.log(JSON.stringify({
  id: a.id, file: a.file, test: a.test, name: a.name || null, exit: r.status, verdict,
  expected: a.expect || 'red', asExpected: verdict === (a.expect || 'red'), summary: summary.replace(/\x1b\[[0-9;]*m/g, ''),
  firstFail, shaBefore: shaBefore.slice(0, 16), shaAfter: shaAfter.slice(0, 16), restored: shaBefore === shaAfter,
}));
process.exit(shaBefore === shaAfter ? 0 : 3);
