#!/usr/bin/env node
// plant.mjs: one plant, run and restored byte for byte (SITE-GROUND 1).
//   node <this> <file> <test file> <find> <replace>       (find: a literal string that must occur exactly once)
// Writes the plant, runs the test file by name, requires it RED, restores the file and requires the sha256
// equal to the one taken before. Exit 0 = the plant bit and the file is restored; anything else = say why.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
const [file, test, find, replace] = process.argv.slice(2);
if (!file || !test || find === undefined || replace === undefined) { console.error('usage: plant.mjs <file> <test> <find> <replace>'); process.exit(2); }
const sha = (b) => createHash('sha256').update(b).digest('hex');
const before = readFileSync(file); const h0 = sha(before); const text = before.toString('utf8');
const n = text.split(find).length - 1;
if (n !== 1) { console.error(`find occurs ${n} times in ${file}; a plant needs exactly one`); process.exit(2); }
writeFileSync(file, text.replace(find, replace));
let code;
try {
  const r = spawnSync('npx', ['vitest', 'run', test], { encoding: 'utf8', env: { ...process.env, FORCE_COLOR: '0' } });
  code = r.status;
  const fails = (r.stdout + r.stderr).split('\n').filter((l) => /FAIL|AssertionError|expected/.test(l)).slice(0, 4);
  console.log(`plant in ${file}: test exit ${code}${fails.length ? '\n  ' + fails.join('\n  ') : ''}`);
} finally {
  writeFileSync(file, before);
}
const h1 = sha(readFileSync(file));
console.log(`restored: sha256 ${h1 === h0 ? 'EQUAL' : 'DIFFERS'} ${h1}`);
process.exit(code !== 0 && h1 === h0 ? 0 : 1);
