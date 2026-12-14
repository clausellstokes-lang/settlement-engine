#!/usr/bin/env node
/**
 * plant.mjs — make one plant, run the arm that should go red, restore the file byte for byte.
 *
 *   node docs/chair/2026-12-05/sixteenth/doors/tools/plant.mjs <id> <file> <old> <new> -- <command...>
 *
 * <old> must occur exactly once in <file>; it is replaced by <new> (both taken literally; "\n"
 * in either is read as a newline). The command runs from the repository root with the plant in
 * place; its exit code is printed (a plant is caught when the command exits non-zero). The file
 * is then written back from the bytes read first, and its sha256 is checked equal to the one
 * read before the plant. Exit 0 when the plant was caught and the file restored; 1 otherwise.
 */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const [id, file, oldRaw, newRaw, sep, ...command] = process.argv.slice(2);
if (!id || !file || oldRaw === undefined || newRaw === undefined || sep !== '--' || command.length === 0) {
  console.error('usage: plant.mjs <id> <file> <old> <new> -- <command...>');
  process.exit(2);
}
const unescape = (s) => s.replace(/\\n/g, '\n');
const sha = (b) => createHash('sha256').update(b).digest('hex');
const original = readFileSync(file);
const before = sha(original);
const text = original.toString('utf8');
const oldText = unescape(oldRaw);
const count = text.split(oldText).length - 1;
if (count !== 1) {
  console.error(`PLANT ${id}: "${oldRaw}" occurs ${count} times in ${file}; nothing planted`);
  process.exit(1);
}
let code = null;
try {
  writeFileSync(file, text.replace(oldText, unescape(newRaw)));
  const run = spawnSync(command[0], command.slice(1), { stdio: 'inherit' });
  code = run.status;
} finally {
  writeFileSync(file, original);
}
const after = sha(readFileSync(file));
const restored = after === before;
console.log(`PLANT ${id}: ${file} — the arm's exit ${code} (${code ? 'RED, caught' : 'GREEN, NOT caught'}); restored ${restored ? 'byte for byte' : 'NOT EQUAL'} (sha256 ${before.slice(0, 12)}… = ${after.slice(0, 12)}…)`);
process.exit(code && restored ? 0 : 1);
