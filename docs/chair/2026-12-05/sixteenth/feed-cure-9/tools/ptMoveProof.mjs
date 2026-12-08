#!/usr/bin/env node
/**
 * ptMoveProof.mjs — FEED-CURE 9, part 1 (c): the proof that the presumed-things move is a move, not a rise (T-15 (c)).
 *
 *   node docs/chair/2026-12-05/sixteenth/feed-cure-9/tools/ptMoveProof.mjs <before-root> <after-root>
 *
 * <before-root> is a worktree at c3a911fe3^ (the classifier still in src/generators/priorityHelpers.js), <after-root> a
 * worktree of the lane's tip. Both trees are read by THIS tree's arm-1 scanner (`tests/lint/presumedThings.shared.mjs ::
 * scanTree`), so one instrument reads both. It prints, per (thing, whole-literal hash) found in either file, the hits in
 * the old and the new path before and after, and asserts:
 *   (1) every hit at the new path after has the same whole literal (hash) under the same thing at the old path before;
 *   (2) per thing, the OCCURRENCES across the two files are as many after as before. An occurrence is one literal node of
 *       the source (a string, a template part, a JSX text) whose text is the hit's literal; the scanner itself keeps one
 *       hit per (file, thing, literal), so a literal standing twice in one file is one hit there and, when one of the two
 *       moves, one hit in each file: the hit count rises while the occurrences do not (the ruled rows 11 -> 12).
 * Exit 0 when both hold, 1 otherwise. Reads only; writes nothing.
 */
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import ts from 'typescript';
import { literalHash, scanTree } from '../../../../../../tests/lint/presumedThings.shared.mjs';

const FROM = 'src/generators/priorityHelpers.js';
const TO = 'src/domain/facts/institutionFlags.js';
const [beforeRoot, afterRoot] = process.argv.slice(2).map((p) => resolve(p));
if (!beforeRoot || !afterRoot) { console.error('usage: ptMoveProof.mjs <before-root> <after-root>'); process.exit(2); }

/** @param {string} root */
const read = (root) => scanTree(root).filter((h) => h.file === FROM || h.file === TO);
const before = read(beforeRoot);
const after = read(afterRoot);

/** The literal nodes of one file, by text (folded as the scanner folds a JSX text). @param {string} root @param {string} rel */
const literalsOf = (root, rel) => {
  /** @type {Map<string, number>} */ const out = new Map();
  let src = ''; try { src = readFileSync(join(root, rel), 'utf8'); } catch { return out; }
  const sf = ts.createSourceFile(rel, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.JSX);
  const visit = (/** @type {ts.Node} */ n) => {
    const jsx = ts.isJsxText(n) ? n.text.replace(/\s+/g, ' ').trim() : null;
    if (jsx !== null || ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n)) {
      const t = jsx ?? /** @type {any} */ (n).text; out.set(t, (out.get(t) || 0) + 1);
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return out;
};
const lit = { b: { [FROM]: literalsOf(beforeRoot, FROM), [TO]: literalsOf(beforeRoot, TO) }, a: { [FROM]: literalsOf(afterRoot, FROM), [TO]: literalsOf(afterRoot, TO) } };

/** @type {Map<string, { thing: string, hash: string, text: string, b: Record<string, number>, a: Record<string, number>, ob: number, oa: number }>} */
const rows = new Map();
const add = (/** @type {any[]} */ hits, /** @type {'b'|'a'} */ side) => {
  for (const h of hits) {
    const hash = literalHash(h.text); const k = `${h.thing}\t${hash}`;
    if (!rows.has(k)) {
      const occ = (/** @type {'b'|'a'} */ s) => (lit[s][FROM].get(h.text) || 0) + (lit[s][TO].get(h.text) || 0);
      rows.set(k, { thing: h.thing, hash, text: h.text, b: { [FROM]: 0, [TO]: 0 }, a: { [FROM]: 0, [TO]: 0 }, ob: occ('b'), oa: occ('a') });
    }
    rows.get(k)[side][h.file] += 1;
  }
};
add(before, 'b'); add(after, 'a');

/** @type {string[]} */ const fails = [];
console.log('| thing | hash | literal | hits before (old, new) | hits after (old, new) | occurrences before | after |');
console.log('|---|---|---|---|---|---|---|');
for (const r of [...rows.values()].sort((x, y) => (x.thing + x.hash).localeCompare(y.thing + y.hash))) {
  console.log(`| ${r.thing} | ${r.hash} | ${JSON.stringify(r.text.slice(0, 60))} | ${r.b[FROM]}, ${r.b[TO]} | ${r.a[FROM]}, ${r.a[TO]} | ${r.ob} | ${r.oa} |`);
  if (r.a[TO] && !r.b[FROM]) fails.push(`(1) a hit at the new path whose literal was not at the old path before: ${r.thing} ${r.hash}`);
}
/** @type {Map<string, { b: number, a: number, hb: number, ha: number }>} */ const perThing = new Map();
for (const r of rows.values()) {
  const t = perThing.get(r.thing) || { b: 0, a: 0, hb: 0, ha: 0 };
  t.b += r.ob; t.a += r.oa; t.hb += r.b[FROM] + r.b[TO]; t.ha += r.a[FROM] + r.a[TO]; perThing.set(r.thing, t);
}
console.log('\n| thing | occurrences in the two files before | after | hits before | after |');
console.log('|---|---|---|---|---|');
for (const [thing, t] of [...perThing].sort()) {
  console.log(`| ${thing} | ${t.b} | ${t.a} | ${t.hb} | ${t.ha} |`);
  if (t.a !== t.b) fails.push(`(2) ${thing}: ${t.b} occurrence(s) before, ${t.a} after`);
}
console.log(`\nhits before ${before.length} (old ${before.filter((h) => h.file === FROM).length}, new ${before.filter((h) => h.file === TO).length}); after ${after.length} (old ${after.filter((h) => h.file === FROM).length}, new ${after.filter((h) => h.file === TO).length})`);
for (const f of fails) console.log(`FAIL ${f}`);
console.log(fails.length ? 'NOT A MOVE' : 'A MOVE: (1) and (2) hold');
process.exit(fails.length ? 1 : 0);
