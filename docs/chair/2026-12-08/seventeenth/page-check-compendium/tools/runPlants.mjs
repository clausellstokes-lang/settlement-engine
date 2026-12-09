#!/usr/bin/env node
/**
 * runPlants.mjs: runs a list of plants through plant.mjs, one at a time (one heavy run at a time), each
 * result appended as one JSON line to <out>. The list is a JSON array of
 * { id, file, find, replace, test, name?, expect? } (kept in the reader's scratch: a plant a walker does
 * not see is never pushed, rule 13).
 *
 *   node runPlants.mjs --tree ../plant --plants <plants.json> --out <results.jsonl> --logs <dir> [--only P1,P2]
 */
import { spawnSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const a = {};
for (let i = 2; i < process.argv.length; i += 2) a[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const only = a.only ? new Set(a.only.split(',')) : null;
const plants = JSON.parse(readFileSync(a.plants, 'utf8')).filter((p) => !only || only.has(p.id));
const tool = join(dirname(fileURLToPath(import.meta.url)), 'plant.mjs');
for (const p of plants) {
  const args = [tool, '--tree', a.tree, '--id', p.id, '--file', p.file, '--find', p.find, '--replace', p.replace,
    '--test', p.test, '--logs', a.logs, '--expect', p.expect || 'red'];
  if (p.name) args.push('--name', p.name);
  const r = spawnSync('node', args, { encoding: 'utf8', maxBuffer: 1 << 26 });
  const line = (r.stdout || '').trim() || JSON.stringify({ id: p.id, error: (r.stderr || '').slice(0, 300) });
  appendFileSync(a.out, line + '\n');
  console.log(line);
  if (r.status === 3) { console.log('STOP: a file was not restored'); process.exit(3); }
}
