#!/usr/bin/env node
/**
 * presumedHandBankC.mjs (WORDS-BUILD C2): bank BY HAND, under one reason, the fresh arm-1 hits of the presumed-things
 * walker that a list names, and nothing else. The seventeenth chair's ruling T-31 (cases (i) and (ii)).
 *
 *   node docs/chair/2026-12-08/seventeenth/words-build/tools/presumedHandBankC.mjs <reason> <list.tsv> [--dry]
 *
 * <list.tsv>: one line a hit, `file<TAB>thing<TAB>the literal's first characters`. Each line must match EXACTLY ONE
 * fresh hit (not banked), or nothing is written and the tool exits 1. <reason> must already be a key of `reasons`.
 * Stale rows are not touched here: they leave by `node scripts/presumed-things-door.mjs --shrink`.
 * Run from the tree root.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { WIDENED_REGISTER_REL, bankRow, bankedKeys, hitKey, scanTree } from '../../../../../../tests/lint/presumedThings.shared.mjs';

const ROOT = process.cwd();
const [reason, listPath, dry] = process.argv.slice(2);
const reg = JSON.parse(readFileSync(join(ROOT, WIDENED_REGISTER_REL), 'utf8'));
const main = JSON.parse(readFileSync(join(ROOT, 'tests/lint/presumedThings.register.json'), 'utf8'));
if (!reg.reasons[reason]) { console.error(`no reason ${reason}`); process.exit(1); }
const want = readFileSync(listPath, 'utf8').split('\n').filter(Boolean).map((l) => l.split('\t'));
const banked = new Set([...bankedKeys(main), ...bankedKeys(reg)]);
const fresh = scanTree(ROOT).filter((h) => !banked.has(hitKey(h.file, h.thing, h.text)));
const rows = [];
let bad = 0;
for (const [file, thing, start] of want) {
  const m = fresh.filter((h) => h.file === file && h.thing === thing && String(h.text).startsWith(start));
  const keys = new Set(m.map((h) => hitKey(h.file, h.thing, h.text)));
  if (keys.size !== 1) { console.error(`${keys.size} fresh hits for: ${file} :: ${thing} :: ${start}`); bad += 1; continue; }
  rows.push([file, bankRow(m[0], reason)]);
}
if (bad) process.exit(1);
for (const [file, row] of rows) console.log(`${file}\t${row.join('\t')}`);
if (dry === '--dry') process.exit(0);
for (const [file, row] of rows) (reg.arm1[file] ||= []).push(row);
const arm1 = {};
for (const f of Object.keys(reg.arm1).sort()) if (reg.arm1[f].length) arm1[f] = reg.arm1[f];
reg.arm1 = arm1;
writeFileSync(join(ROOT, WIDENED_REGISTER_REL), `${JSON.stringify(reg, null, 1)}\n`);
