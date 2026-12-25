#!/usr/bin/env node
/**
 * scripts/presumed-things-door.mjs — THE DOOR of the presumed-things walker's WIDENED register
 * (`tests/lint/presumedThings.widened.register.json`; W2-B-DECLARE, 2026-11-12). The register holds the
 * habitat a widening of the walker newly sees (a carrier no door enforces, a new root, a new word) and is
 * SHRINK-ONLY: no line is ever banked to absorb a NEW line.
 *
 *   --check                    print the fresh hits (not banked) and the stale rows, of arm 1 and of the strip
 *                              ban; exit 1 if any exists
 *   --bank-strip <reason> <file> --base <rev>
 *                              bank the fresh strip sites of one file under <reason> (`strip-before-draw`,
 *                              `not-a-draw`) — only a site whose receiver already stood in the file at <rev>
 *   --shrink                   remove every stale row (a row nothing matches) of the widened register AND of the
 *                              first register's arm 1 (both registers are shrink-only); never adds
 *   --bank <reason> --base <rev>
 *                              bank the fresh hits under <reason> — ONLY hits whose literal already stood in
 *                              its file at <rev> (the widening's base). A fresh hit whose text is not at <rev>
 *                              is a NEW line: nothing is written and the door exits 1, naming it.
 *   --shrink-arm2              remove every first-register arm-2 row that covers no printed line of the corpus (the
 *                              360 births the walker's arm 2 reads, born here the same way); never adds
 *   --rekey-whole              F4 of REVIEW-W2B's second read: give every row of both registers that has no hash the
 *                              hash of the WHOLE literal it banks (the hits its old key, the first 120 characters,
 *                              matched). Rows before equal rows after: it refuses if a row matches no hit; never adds
 *                              or drops a row (a row whose prefix covered several literals keeps them all, as a list)
 *   --bank <reason> --base <rev> --thing <id>
 *                              the same, for the fresh hits of ONE registered word only (a re-key by identity
 *                              and a narrowed implication are banked under their two reasons, W2-B-DECLARE F4)
 *   --follow <folder>          THE ROWS FOLLOW THE WORDS (the chair's ruling of 2026-12-25; `lib/registerFollow.mjs`):
 *                              each row of <folder>/CARRIED.tsv is banked again under its new words, in its place, in its
 *                              own register and under its own reason, and each line of <folder>/NAMED.tsv is banked under
 *                              `words-6: pass` or `words-6: before`, its own reason beside it (`named`). Every row is
 *                              proved over the sources first; one fault, or one row more than before, and nothing is written
 *
 * Run from the tree root. Writes nothing in --check.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { checkFollow, readFollow } from './lib/registerFollow.mjs';
import { REGISTER_REL, WIDENED_REGISTER_REL, bankRow, bankedKeys, corpusConfig, corpusSeeds, literalHash, printedAbsent, rowCovers, rowKeys, hitKey, scanTree, stripKey, stripTree } from '../tests/lint/presumedThings.shared.mjs';

const ROOT = process.cwd();
const args = process.argv.slice(2);
const mode = args.find((a) => a.startsWith('--') && a !== '--base');
const reg = JSON.parse(readFileSync(join(ROOT, WIDENED_REGISTER_REL), 'utf8'));
const main = JSON.parse(readFileSync(join(ROOT, 'tests/lint/presumedThings.register.json'), 'utf8'));

// arm 1's walk is the slow half: --bank-strip reads only the strip ban, so it skips it
const hits = mode === '--bank-strip' ? [] : scanTree(ROOT);
const banked = new Set([...bankedKeys(main), ...bankedKeys(reg)]);
const found = new Set(hits.map((h) => hitKey(h.file, h.thing, h.text)));
const fresh = hits.filter((h) => !banked.has(hitKey(h.file, h.thing, h.text)));
const stale = [...bankedKeys(reg)].filter((k) => !found.has(k));
// the first register's arm-1 rows nothing matches (a re-key by identity leaves them; the walker reds them as stale)
const mainStale = [...bankedKeys(main)].filter((k) => !found.has(k));
reg.strips ||= [];
const strips = stripTree(ROOT);
const stripFound = new Set(strips.map((x) => stripKey(x.file, x.receiver)));
const stripBanked = new Set(reg.strips.map((r) => stripKey(r[0], r[1])));
const stripFresh = strips.filter((x) => !stripBanked.has(stripKey(x.file, x.receiver)));
const stripStale = [...stripBanked].filter((k) => !stripFound.has(k));

const write = () => {
  const arm1 = {};
  for (const f of Object.keys(reg.arm1).sort()) if (reg.arm1[f].length) arm1[f] = reg.arm1[f];
  reg.arm1 = arm1;
  if (reg.named) { const kept = bankedKeys(reg); reg.named = Object.fromEntries(Object.entries(reg.named).filter(([k]) => kept.has(k)).sort(([a], [b]) => (a < b ? -1 : 1))); }
  writeFileSync(join(ROOT, WIDENED_REGISTER_REL), `${JSON.stringify(reg, null, 1)}\n`);
};
// the first register keeps its own layout (one row per line): only its arm-1 section is re-written, byte-identical
// where nothing changes
const writeMain = () => {
  for (const f of Object.keys(main.arm1)) if (!main.arm1[f].length) delete main.arm1[f];
  const text = readFileSync(join(ROOT, REGISTER_REL), 'utf8');
  const start = text.indexOf('\n "arm1": {\n'); const end = text.indexOf('\n }', start + 1);
  const body = Object.keys(main.arm1).map((f) => `  ${JSON.stringify(f)}: [\n${main.arm1[f].map((r) => `   [${r.map((x) => JSON.stringify(x)).join(', ')}]`).join(',\n')}\n  ]`).join(',\n');
  writeFileSync(join(ROOT, REGISTER_REL), `${text.slice(0, start)}\n "arm1": {\n${body}${text.slice(end)}`);
};
/** a row's hashes after a shrink: those still found; null when none is (the row leaves) */
const keepFound = (f, r, staleSet) => {
  const left = rowKeys(f, r).filter((k) => !staleSet.has(k)).map((k) => k.split('\t')[2]);
  if (!left.length) return null;
  return [r[0], r[1], r[2], left.length === 1 ? left[0] : left];
};

if (mode === '--check' || mode === undefined) {
  for (const h of fresh) console.log(`fresh\t${hitKey(h.file, h.thing, h.text)}\t${JSON.stringify(h.text.slice(0, 120))}`);
  for (const k of stale) console.log(`stale\t${k}`);
  for (const k of mainStale) console.log(`stale (first register)\t${k}`);
  for (const x of stripFresh) console.log(`strip fresh\t${stripKey(x.file, x.receiver)}`);
  for (const k of stripStale) console.log(`strip stale\t${k}`);
  console.log(`fresh ${fresh.length} · stale ${stale.length} · first-register stale ${mainStale.length} · banked ${bankedKeys(reg).size} · strips fresh ${stripFresh.length} stale ${stripStale.length} banked ${stripBanked.size}`);
  process.exit(fresh.length || stale.length || mainStale.length || stripFresh.length || stripStale.length ? 1 : 0);
} else if (mode === '--shrink') {
  const staleSet = new Set(stale);
  for (const f of Object.keys(reg.arm1)) reg.arm1[f] = reg.arm1[f].map((r) => keepFound(f, r, staleSet)).filter(Boolean);
  const stripStaleSet = new Set(stripStale);
  reg.strips = reg.strips.filter((r) => !stripStaleSet.has(stripKey(r[0], r[1])));
  write();
  const mainSet = new Set(mainStale);
  for (const f of Object.keys(main.arm1)) main.arm1[f] = main.arm1[f].map((r) => keepFound(f, r, mainSet)).filter(Boolean);
  if (mainStale.length) writeMain();
  console.log(`removed ${stale.length} stale rows, ${mainStale.length} stale rows of the first register and ${stripStale.length} stale strip sites`);
} else if (mode === '--shrink-arm2') {
  const { generateSettlementPipeline } = await import('../src/generators/generateSettlementPipeline.js');
  const { factsOf } = await import('../src/domain/facts/factsOf.js');
  const { liveInstitutionNames } = await import('../src/domain/facts/institutions.js');
  /** @type {Array<{ thing: string, path: string, sentence: string }>} */ const listed = [];
  for (const { tier, seed } of corpusSeeds()) {
    const record = generateSettlementPipeline({ ...corpusConfig(tier) }, null, { seed, customContent: {} });
    listed.push(...printedAbsent(record, factsOf(record), liveInstitutionNames(record)));
  }
  const stale2 = main.arm2.filter((r) => !listed.some((h) => rowCovers(r, h)));
  if (stale2.length) {
    // the first register keeps its layout (one arm-2 row per line): only the stale rows' lines are removed
    const text = readFileSync(join(ROOT, REGISTER_REL), 'utf8');
    const drop = new Set(stale2.map((r) => JSON.stringify(r)));
    const lines = text.split('\n').filter((l) => { const t = l.trim().replace(/,$/, ''); if (!t.startsWith('{"thing"')) return true; try { return !drop.has(JSON.stringify(JSON.parse(t))); } catch { return true; } });
    const out = lines.join('\n').replace(/,(\n \],?\n)/g, '$1');
    writeFileSync(join(ROOT, REGISTER_REL), out);
  }
  for (const r of stale2) console.log(`removed arm-2\t${r.thing}\t${r.path}\t${r.text}`);
  console.log(`removed ${stale2.length} stale arm-2 rows`);
} else if (mode === '--bank') {
  const reason = args[args.indexOf('--bank') + 1];
  const base = args[args.indexOf('--base') + 1];
  if (!reason || !reg.reasons[reason]) { console.error(`--bank needs a named reason of the register: ${Object.keys(reg.reasons).join(', ')}`); process.exit(2); }
  if (!base || args.indexOf('--base') < 0) { console.error('--bank needs --base <rev>'); process.exit(2); }
  /** @type {Map<string, string>} */ const atBase = new Map();
  const srcAt = (file) => {
    if (!atBase.has(file)) {
      try { atBase.set(file, execFileSync('git', ['show', `${base}:${file}`], { encoding: 'utf8', maxBuffer: 1 << 28 })); } catch { atBase.set(file, ''); }
    }
    return atBase.get(file);
  };
  // a literal's text against its source at the base: escapes and runs of white space folded on both sides
  const fold = (/** @type {string} */ x) => x.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\[nrt]/g, ' ').replace(/\\(.)/g, '$1').replace(/\s+/g, ' ');
  const only = args.indexOf('--thing') >= 0 ? args[args.indexOf('--thing') + 1] : null;
  if (args.indexOf('--thing') >= 0 && !only) { console.error('--thing needs a registered word id'); process.exit(2); }
  const mine = only ? fresh.filter((h) => h.thing === only) : fresh;
  // a pattern kept as a string escapes its marks twice, so its source is folded once more before it is called new
  const stood = (h) => { const once = fold(srcAt(h.file)); const said = fold(h.text).trim().slice(0, 60); return once.includes(said) || fold(once).includes(said); };
  const novel = mine.filter((h) => !stood(h));
  if (novel.length) {
    for (const h of novel) console.error(`NEW LINE (not at ${base}): ${hitKey(h.file, h.thing, h.text)}\t${JSON.stringify(h.text.slice(0, 120))}`);
    process.exit(1);
  }
  const once = new Set();
  for (const h of mine) {
    const k = hitKey(h.file, h.thing, h.text);
    if (once.has(k)) continue; // one row per whole literal (F4)
    once.add(k);
    (reg.arm1[h.file] ||= []).push(bankRow(h, reason));
  }
  write();
  console.log(`banked ${once.size} rows under '${reason}'${only ? ` for '${only}'` : ''} (each stood at ${base})`);
} else if (mode === '--rekey-whole') {
  // the old key, read only here to find what each row banked: file, thing, the literal's first 120 characters
  const oldKey = (f, t, x) => `${f}\t${t}\t${String(x).slice(0, 120)}`;
  /** @type {Map<string, Set<string>>} */ const byOld = new Map();
  for (const h of hits) { const k = oldKey(h.file, h.thing, h.text); if (!byOld.has(k)) byOld.set(k, new Set()); byOld.get(k).add(h.text); }
  const count = (r) => Object.values(r.arm1).reduce((n, rows) => n + rows.length, 0);
  const before = [count(main), count(reg)];
  const unmatched = []; let several = 0; let rekeyed = 0;
  for (const r of [main, reg]) {
    for (const [f, rows] of Object.entries(r.arm1)) {
      r.arm1[f] = rows.map((row) => {
        if (row.length > 3) return row;
        const texts = byOld.get(oldKey(f, row[0], row[2]));
        if (!texts) { unmatched.push(oldKey(f, row[0], row[2])); return row; }
        const hashes = [...texts].map(literalHash).sort();
        rekeyed += 1; if (hashes.length > 1) several += 1;
        return [row[0], row[1], row[2], hashes.length === 1 ? hashes[0] : hashes];
      });
    }
  }
  if (unmatched.length) { for (const k of unmatched) console.error(`UNMATCHED (a stale row: --shrink first): ${k}`); process.exit(1); }
  const after = [count(main), count(reg)];
  if (before.join() !== after.join()) { console.error(`REFUSED: rows before ${before} != after ${after}`); process.exit(1); }
  write();
  writeMain();
  console.log(`re-keyed ${rekeyed} rows by the whole literal (${several} cover several literals that share their first 120 characters); rows before ${before.join(' + ')} = after ${after.join(' + ')}`);
} else if (mode === '--bank-strip') {
  const at = args.indexOf('--bank-strip'); const reason = args[at + 1]; const file = args[at + 2];
  const base = args[args.indexOf('--base') + 1];
  if (!['strip-before-draw', 'not-a-draw'].includes(reason) || !file || args.indexOf('--base') < 0 || !base) {
    console.error('--bank-strip needs a reason (strip-before-draw | not-a-draw), a file and --base <rev>'); process.exit(2);
  }
  let atBase = ''; try { atBase = execFileSync('git', ['show', `${base}:${file}`], { encoding: 'utf8', maxBuffer: 1 << 28 }); } catch { /* absent */ }
  const fold = (/** @type {string} */ x) => x.replace(/\s+/g, ' ');
  const mine = stripFresh.filter((x) => x.file === file);
  // the receiver stood at the base (its ordinal, ` #n`, counts the sites of one receiver: the count must have stood too)
  const novel = mine.filter((x) => { const r = x.receiver.replace(/ #(\d+)$/, ''); const n = Number(x.receiver.match(/ #(\d+)$/)?.[1] || 1); return fold(atBase).split(r).length - 1 < n; });
  if (novel.length) { for (const x of novel) console.error(`NEW STRIP (not at ${base}): ${stripKey(x.file, x.receiver)}`); process.exit(1); }
  for (const x of mine) reg.strips.push([x.file, x.receiver, reason]);
  reg.strips.sort((p, q) => stripKey(p[0], p[1]).localeCompare(stripKey(q[0], q[1])));
  write();
  console.log(`banked ${mine.length} strip sites of ${file} under '${reason}'`);
} else if (mode === '--follow') {
  const folder = args[args.indexOf('--follow') + 1];
  if (!folder) { console.error('--follow needs the folder of CARRIED.tsv and NAMED.tsv'); process.exit(2); }
  const lists = readFollow(join(ROOT, folder), 'things');
  const byKey = new Map(hits.map((h) => [hitKey(h.file, h.thing, h.text), h]));
  const words = new Map([main, reg].flatMap((r) => Object.entries(r.arm1).flatMap(([f, rows]) => rows.flatMap((row) => rowKeys(f, row).map((k) => [k, row[2]])))));
  const faults = checkFollow(lists, { banked: words, hits: new Map([...byKey].map(([k, h]) => [k, h.text])) });
  if (faults.length) { for (const f of faults) console.error(f); console.error(`${faults.length} faults: nothing is written`); process.exit(1); }
  const toNew = new Map(lists.carried.map((c) => [c.oldKey, c.newKey]));
  const before = bankedKeys(main).size + bankedKeys(reg).size;
  for (const r of [main, reg]) {
    for (const [f, rows] of Object.entries(r.arm1)) {
      r.arm1[f] = rows.flatMap((row) => {
        const keys = rowKeys(f, row); const moved = keys.filter((k) => toNew.has(k));
        if (!moved.length) return [row];
        // a row that banks several literals keeps those that did not move
        const left = keys.filter((k) => !toNew.has(k)).map((k) => k.split('\t')[2]);
        const kept = left.length ? [[row[0], row[1], row[2], left.length === 1 ? left[0] : left]] : [];
        return [...moved.map((k) => bankRow(byKey.get(toNew.get(k)), row[1])), ...kept];
      });
    }
  }
  reg.named ||= {};
  for (const n of lists.named) { (reg.arm1[n.file] ||= []).push(bankRow(byKey.get(n.key), `words-6: ${n.since}`)); reg.named[n.key] = n.why; }
  const staleNow = [...stale, ...mainStale].filter((k) => !toNew.has(k)).length;
  const after = bankedKeys(main).size + bankedKeys(reg).size - staleNow;
  if (after > before) { console.error(`REFUSED: ${after} rows after, ${before} before`); process.exit(1); }
  for (const id of ['words-6: pass', 'words-6: before']) if (!reg.reasons[id]) { console.error(`the register does not name the reason ${id}`); process.exit(1); }
  write(); writeMain();
  console.log(`carried ${lists.carried.length} rows to their new words, named ${lists.named.length} lines; ${staleNow} stale rows are left for --shrink`);
} else {
  console.error('usage: --check | --follow <folder> | --shrink | --shrink-arm2 | --rekey-whole | --bank <reason> --base <rev> [--thing <id>] | --bank-strip <reason> <file> --base <rev>');
  process.exit(2);
}
