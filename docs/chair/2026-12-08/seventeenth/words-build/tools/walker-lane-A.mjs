// WORDS-BUILD A, T-31's sort: the presumed-things walker's arm-1 hits in this lane's changed files, BEFORE (a tree at
// the join tip this lane last merged) beside AFTER (the working tree). Every hit key (file, thing, hash of the whole
// line) that leaves or arrives is printed with the line's first words and whether a register banks it; the lane's
// rows for T-31's four cases are exactly these. Run from the repository root, with a detached worktree of BEFORE:
//   git worktree add --detach ../walker-before <join-sha>
//   node docs/chair/2026-12-08/seventeenth/words-build/tools/walker-lane-A.mjs ../walker-before <join-sha>
// BANK BY HAND (T-31, cases (i) to (iii), each row named by the builder after reading its sentence):
//   ... walker-lane-A.mjs ../walker-before <join-sha> --bank "after-base: site-verb-2026-12" <file>:<hash> ...
// appends [thing, reason, first 120 characters, hash] for each named IN hit to the widened register's arm1[file] and
// writes the file as its door does (files sorted, JSON.stringify(register, null, 1) and a newline). Never shrinks.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { bankedKeys, bankRow, hitKey, literalHash, scanTree, WIDENED_REGISTER_REL } from '../../../../../../tests/lint/presumedThings.shared.mjs';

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

const bi = process.argv.indexOf('--bank');
if (bi > 0) {
  const reason = process.argv[bi + 1];
  const reg = JSON.parse(readFileSync(join(ROOT, WIDENED_REGISTER_REL), 'utf8'));
  if (!Object.hasOwn(reg.reasons, reason)) throw new Error(`no such reason: ${reason}`);
  for (const pick of process.argv.slice(bi + 2)) {
    const [file, hash] = pick.split(':');
    const hits = [...after.entries()].filter(([k, h]) => !before.has(k) && !bankedAfter.has(k) && h.file === file && literalHash(h.text) === hash);
    if (hits.length !== 1) throw new Error(`${pick}: ${hits.length} unbanked IN hits match, not 1`);
    (reg.arm1[file] ||= []).push(bankRow(hits[0][1], reason));
    console.log(`BANKED\t${file}\t${hits[0][1].thing}\t${hash}\t${reason}`);
  }
  const arm1 = {};
  for (const f of Object.keys(reg.arm1).sort()) if (reg.arm1[f].length) arm1[f] = reg.arm1[f];
  reg.arm1 = arm1;
  writeFileSync(join(ROOT, WIDENED_REGISTER_REL), `${JSON.stringify(reg, null, 1)}\n`);
}
