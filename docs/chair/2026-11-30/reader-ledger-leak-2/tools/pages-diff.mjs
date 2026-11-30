#!/usr/bin/env node
/**
 * READER LEDGER-LEAK 2: read one page walk, or compare two (`pages-walk.test.jsx`).
 *
 *   node pages-diff.mjs <master.json> <cure.json> [grep-pattern …]
 *   node pages-diff.mjs <one.json> [grep-pattern …]
 *
 * Two files: per view, the lines only on the first and only on the second; the sections whose
 * heading has nothing under it on each; the lines that read like a hole on the second and not
 * on the first. One file: the empty sections, the holes, and every line matching a pattern.
 */
import { readFileSync } from 'node:fs';

const args = process.argv.slice(2);
const files = args.filter(a => a.endsWith('.json'));
const patterns = args.filter(a => !a.endsWith('.json')).map(p => new RegExp(p, 'i'));
const A = JSON.parse(readFileSync(files[0], 'utf8'));
const B = files[1] ? JSON.parse(readFileSync(files[1], 'utf8')) : null;
const T = { towns: 0, views: 0, lines: 0, viewsThatDiffer: {}, onlyFirst: 0, onlySecond: 0, emptyFirst: 0, emptySecond: 0, newEmpty: [], newHoles: [], holesFirst: 0, holesSecond: 0, marksO: 0, marksT: 0 };
const say = [];
for (const [town, a] of Object.entries(A.towns)) {
  T.towns += 1;
  const b = B ? B.towns[town] : null;
  for (const [view, va] of Object.entries(a.views)) {
    T.views += 1; T.lines += va.lines.length;
    const subject = b ? (b.views[view] || { lines: [], empty: [], holes: [] }) : va;
    T.marksO += subject.lines.filter(l => /⟦O/.test(l)).length; T.marksT += subject.lines.filter(l => /⟦T/.test(l)).length;
    for (const p of patterns) for (const l of subject.lines) if (p.test(l)) say.push(`   MATCH ${town} ${view}: ${l.slice(0, 200)}`);
    if (!b) { T.emptySecond += va.empty.length; T.holesSecond += va.holes.length; for (const e of va.empty) T.newEmpty.push(`${town} ${view}: "${e}"`); for (const h of va.holes) T.newHoles.push(`${town} ${view}: ${h.slice(0, 120)}`); continue; }
    const vb = subject;
    const sa = new Set(va.lines); const sb = new Set(vb.lines);
    const onlyA = va.lines.filter(l => !sb.has(l)); const onlyB = vb.lines.filter(l => !sa.has(l));
    T.onlyFirst += onlyA.length; T.onlySecond += onlyB.length; T.emptyFirst += va.empty.length; T.emptySecond += vb.empty.length; T.holesFirst += va.holes.length; T.holesSecond += vb.holes.length;
    if (onlyA.length || onlyB.length) { T.viewsThatDiffer[view] = (T.viewsThatDiffer[view] || 0) + 1; say.push(`   ${town} ${view}: only first ${onlyA.length}, only second ${onlyB.length}`); for (const l of onlyA.slice(0, 6)) say.push(`        - ${l.slice(0, 150)}`); for (const l of onlyB.slice(0, 6)) say.push(`        + ${l.slice(0, 150)}`); }
    for (const e of vb.empty) if (!va.empty.includes(e)) T.newEmpty.push(`${town} ${view}: "${e}"`);
    for (const h of vb.holes) if (!va.holes.includes(h)) T.newHoles.push(`${town} ${view}: ${h.slice(0, 120)}`);
  }
}
console.log(JSON.stringify({ first: `${files[0].split('/').pop()} (${A.mode}, ${A.width})`, second: B ? files[1].split('/').pop() : null, towns: T.towns, views: T.views, lines: T.lines, linesOnlyFirst: T.onlyFirst, linesOnlySecond: T.onlySecond, viewsThatDiffer: T.viewsThatDiffer, emptySections: B ? { first: T.emptyFirst, second: T.emptySecond } : T.emptySecond, holes: B ? { first: T.holesFirst, second: T.holesSecond } : T.holesSecond, linesPrintingAnOriginalMark: T.marksO, linesPrintingTypedWords: T.marksT }));
console.log(`${B ? 'NEW ' : ''}sections with nothing under their heading (${T.newEmpty.length}):`); for (const e of [...new Set(T.newEmpty)].slice(0, 30)) console.log('   ', e);
console.log(`${B ? 'NEW ' : ''}lines that read like a hole (${T.newHoles.length}):`); for (const e of [...new Set(T.newHoles)].slice(0, 30)) console.log('   ', e);
for (const l of say.slice(0, 120)) console.log(l);
