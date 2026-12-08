// WORDS-BUILD A, T-31's sort: the presumed-things walker's arm-1 hits in this lane's changed files, BEFORE (a tree at
// the join tip this lane last merged) beside AFTER (the working tree). Every hit key (file, thing, hash of the whole
// line) that leaves or arrives is printed with the line's first words and whether a register banks it; the lane's
// rows for T-31's four cases are exactly these. Run from the repository root, with a detached worktree of BEFORE:
//   git worktree add --detach ../walker-before <join-sha>
//   node docs/chair/2026-12-08/seventeenth/words-build/tools/walker-lane-A.mjs ../walker-before <join-sha>
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { bankedKeys, hitKey, literalHash, scanTree, WIDENED_REGISTER_REL } from '../../../../../../tests/lint/presumedThings.shared.mjs';

const ROOT = process.cwd();
const BEFORE_ROOT = resolve(process.argv[2] || '../walker-before');
const BEFORE_REV = process.argv[3] || '1aeee92d6a';
const changed = new Set(execFileSync('git', ['diff', '--name-only', BEFORE_REV], { encoding: 'utf8' }).split('\n').filter((f) => f.startsWith('src/')));
const reg = (root) => new Set([
  ...bankedKeys(JSON.parse(readFileSync(join(root, 'tests/lint/presumedThings.register.json'), 'utf8'))),
  ...bankedKeys(JSON.parse(readFileSync(join(root, WIDENED_REGISTER_REL), 'utf8'))),
]);
const mine = (root) => new Map(scanTree(root).filter((h) => changed.has(h.file)).map((h) => [hitKey(h.file, h.thing, h.text), h]));
const before = mine(BEFORE_ROOT);
const after = mine(ROOT);
const bankedBefore = reg(BEFORE_ROOT);
const bankedAfter = reg(ROOT);
const words = (t) => JSON.stringify(String(t).slice(0, 80));
console.log(`changed src files: ${changed.size}; hits in them: before ${before.size}, after ${after.size}`);
let out = 0, inn = 0, fresh = 0;
for (const [k, h] of before) if (!after.has(k)) { out++; console.log(`OUT\t${h.file}\t${h.thing}\t${literalHash(h.text)}\tbanked:${bankedBefore.has(k)}\t${words(h.text)}`); }
for (const [k, h] of after) if (!before.has(k)) { inn++; if (!bankedAfter.has(k)) fresh++; console.log(`IN\t${h.file}\t${h.thing}\t${literalHash(h.text)}\tbanked:${bankedAfter.has(k)}\t${words(h.text)}`); }
console.log(`rows out ${out}, rows in ${inn}, of them unbanked ${fresh}`);
