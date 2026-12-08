#!/usr/bin/env node
/**
 * scripts/fact-layers-door.mjs — THE DOOR of the layer walker's register (W2-A-LEAVES, 2026-11-12).
 *
 *   node scripts/fact-layers-door.mjs            read the tree; print every arm's rows against the register
 *   node scripts/fact-layers-door.mjs --shrink   write the register ONLY where the tree reads LESS: a row
 *                                                falls or goes; refused (exit 1, nothing written) if any row
 *                                                would rise or any new row would be born
 *   node scripts/fact-layers-door.mjs --move <from> <to>
 *                                                THE READERS ARM ONLY (T-15 (b), 2026-12-08): carry banked rows
 *                                                with their code from file <from> to file <to>. It RAISES NOTHING:
 *                                                it writes only when every rise is a reader line at <to>, every
 *                                                fall a reader line at <from>, the two equal as multisets of
 *                                                (family, line), and no other arm or file rises or falls; each
 *                                                moved row keeps its reason byte for byte, and every arm's total
 *                                                is the same after as before. Otherwise refused (exit 1, nothing
 *                                                written). A file that still reads a banked line keeps its row.
 *
 * The register (`tests/lint/factLayers.register.json`) is shrink-only from its first commit. A cure lowers it
 * through this door in the same commit; nothing ever raises it. The walker
 * (`tests/lint/factLayers.walker.test.js`) holds the tree equal to the register, so a new violation is red in
 * the lane that writes it, and a cure that does not lower the register is red too.
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  REGISTER_REL, POOL_TABLE_REL, ROOT, corpusPools, gridBirths, leafArm, poolArm, readJson, readerArm,
} from '../tests/lint/factLayers.shared.mjs';

const shrink = process.argv.includes('--shrink');
const moveAt = process.argv.indexOf('--move');
const move = moveAt < 0 ? null : { from: process.argv[moveAt + 1], to: process.argv[moveAt + 2] };
if (move && (!move.from || !move.to || move.from.startsWith('--') || move.to.startsWith('--') || move.from === move.to || shrink)) {
  console.log('REFUSED: --move takes two different files, <from> <to>, and never goes with --shrink; nothing written.');
  process.exit(1);
}

/** The three arms, read now, in the register's shape. */
async function now() {
  const leaves = await leafArm(await gridBirths());
  const pools = await poolArm(await corpusPools(), readJson(POOL_TABLE_REL).rows);
  return {
    leaves: Object.fromEntries(Object.entries(leaves).filter(([, v]) => v.violations.length).map(([k, v]) => [k, v.violations])),
    pools: pools.violations,
    readers: readerArm(),
  };
}

const reg = readJson(REGISTER_REL);
const tree = await now();
/** @type {string[]} */ const rises = [];
/** @type {string[]} */ const falls = [];
for (const arm of /** @type {const} */ (['leaves', 'pools'])) {
  for (const [id, list] of Object.entries(tree[arm])) {
    const banked = new Set(reg[arm][id] || []);
    for (const x of list) if (!banked.has(x)) rises.push(`${arm} ${id}: ${x}`);
  }
  for (const [id, list] of Object.entries(reg[arm])) {
    for (const x of list) if (!(tree[arm][id] || []).includes(x)) falls.push(`${arm} ${id}: ${x}`);
  }
}
// readers: BY LINE (REVIEW-W2A F6) — a line the tree reads that the register does not bank is a rise; a banked
// line the tree no longer reads is a fall (its reason goes with it)
/** @type {Record<string, Record<string, Array<{ line: string, reason: string }>>>} */ const keptReaders = {};
/** @type {Array<{ file: string, fam: string, line: string }>} */ const readerRises = [];
/** @type {Array<{ file: string, fam: string, row: { line: string, reason: string } }>} */ const readerFalls = [];
for (const [file, fams] of Object.entries(tree.readers)) {
  for (const [fam, lines] of Object.entries(fams)) {
    const pool = [...(reg.readers[file]?.[fam] || [])];
    for (const line of lines) {
      const at = pool.findIndex((r) => r.line === line);
      if (at < 0) { rises.push(`readers ${file} ${fam}: ${line}`); readerRises.push({ file, fam, line }); continue; }
      ((keptReaders[file] ||= {})[fam] ||= []).push(pool[at]); pool.splice(at, 1);
    }
  }
}
for (const [file, fams] of Object.entries(reg.readers)) {
  for (const [fam, rows] of Object.entries(/** @type {Record<string, Array<{ line: string, reason: string }>>} */ (fams))) {
    const lines = [...(tree.readers[file]?.[fam] || [])];
    for (const r of rows) {
      const at = lines.indexOf(r.line);
      if (at < 0) { falls.push(`readers ${file} ${fam}: ${r.line}`); readerFalls.push({ file, fam, row: r }); } else lines.splice(at, 1);
    }
  }
}
for (const r of rises) console.log(`RISE  ${r}`);
for (const f of falls) console.log(`FALL  ${f}`);
console.log(`fact-layers door: ${rises.length} rise(s), ${falls.length} fall(s)`);
if (move) moveRows(move.from, move.to);
if (rises.length) {
  console.log('REFUSED: the register is shrink-only; cure the rise, never bank it.');
  process.exit(1);
}
if (shrink && falls.length) {
  writeFileSync(join(ROOT, REGISTER_REL), `${JSON.stringify({ ...reg, leaves: tree.leaves, pools: tree.pools, readers: keptReaders }, null, 1)}\n`);
  console.log(`written: ${REGISTER_REL}`);
}

/**
 * --move <from> <to>: the guarded move of the readers arm (T-15 (b)). Every check is made before anything is written;
 * any failure exits 1 with the register's bytes untouched. It raises nothing: the rows written at <to> are the rows that
 * fell at <from>, each with its own reason, so every arm's total is the same after as before.
 * @param {string} from @param {string} to
 */
function moveRows(from, to) {
  /** @type {string[]} */ const why = [];
  const strayRises = rises.length - readerRises.length + readerRises.filter((r) => r.file !== to).length;
  const strayFalls = falls.length - readerFalls.length + readerFalls.filter((f) => f.file !== from).length;
  if (strayRises) why.push(`${strayRises} rise(s) not a reader line at ${to}`);
  if (strayFalls) why.push(`${strayFalls} fall(s) not a reader line at ${from}`);
  if (!readerRises.length && !readerFalls.length) why.push('nothing to move');
  // the two sides equal as multisets of (family, line); the reason each moved row carries is the fallen row's own
  /** @type {Array<{ fam: string, row: { line: string, reason: string } }>} */ const pool = readerFalls.filter((f) => f.file === from).map(({ fam, row }) => ({ fam, row }));
  for (const r of readerRises.filter((x) => x.file === to)) {
    const at = pool.findIndex((p) => p.fam === r.fam && p.row.line === r.line);
    if (at < 0) why.push(`a line rises at ${to} that did not fall at ${from}: ${r.fam}: ${r.line}`); else pool.splice(at, 1);
  }
  for (const p of pool) why.push(`a line falls at ${from} that does not rise at ${to}: ${p.fam}: ${p.row.line}`);
  if (why.length) {
    for (const w of why) console.log(`MOVE REFUSED: ${w}`);
    console.log('REFUSED: a move carries rows, it never banks, drops or reclasses one; nothing written.');
    process.exit(1);
  }
  // the rows that stay at <from> (still read there), in the register's order; the moved rows, in the register's order
  /** @type {Record<string, Array<{ line: string, reason: string }>>} */ const stay = {};
  /** @type {Record<string, Array<{ line: string, reason: string }>>} */ const moved = {};
  const fallen = [...readerFalls.filter((f) => f.file === from)];
  for (const [fam, rows] of Object.entries(/** @type {Record<string, Array<{ line: string, reason: string }>>} */ (reg.readers[from]))) {
    for (const row of rows) {
      const at = fallen.findIndex((f) => f.fam === fam && f.row === row);
      if (at < 0) (stay[fam] ||= []).push(row); else { (moved[fam] ||= []).push(row); fallen.splice(at, 1); }
    }
  }
  /** @type {Record<string, Array<{ line: string, reason: string }>>} */ const atTo = structuredClone(reg.readers[to] || {});
  for (const [fam, rows] of Object.entries(moved)) (atTo[fam] ||= []).push(...rows);
  // the register's files keep their sorted order: <to> takes its own place, <from> goes when it banks nothing more
  const files = { ...reg.readers, [to]: atTo };
  if (Object.keys(stay).length) files[from] = stay; else delete files[from];
  const readers = Object.fromEntries(Object.keys(files).sort().map((f) => [f, files[f]]));
  const total = (/** @type {Record<string, Record<string, unknown[]>>} */ r) => Object.values(r).reduce((s, f) => s + Object.values(f).reduce((a, b) => a + b.length, 0), 0);
  if (total(readers) !== total(reg.readers)) { console.log(`REFUSED: the readers' total would move (${total(reg.readers)} -> ${total(readers)}); nothing written.`); process.exit(1); }
  writeFileSync(join(ROOT, REGISTER_REL), `${JSON.stringify({ ...reg, readers }, null, 1)}\n`);
  console.log(`moved: ${total({ x: moved })} row(s) from ${from} to ${to}, each with its reason; the readers' total ${total(readers)} as before`);
  console.log(`written: ${REGISTER_REL}`);
  process.exit(0);
}
