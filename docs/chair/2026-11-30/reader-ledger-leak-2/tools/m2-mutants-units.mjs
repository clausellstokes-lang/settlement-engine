#!/usr/bin/env node
/**
 * READER LEDGER-LEAK 2, probe m2-mutants-units: THE MUTANTS OF UNITS 6d, 6e AND 6g.
 *
 *   node m2-mutants-units.mjs <a SCRATCH COPY of the tree at bff347e11 or later> <out.json> [builder|mine|all]
 *
 * The builder's 6d list is read OUT OF ITS OWN FILE (`tools/mutants-6d.mjs` in the tree). Mine
 * follow. Each mutant alone, in a scratch copy, against the test files of the three units; a
 * mutant is KILLED only by a failed assertion (the machinery is `m1-mutants.mjs`'s).
 */
import { readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const [tree, outPath, which = 'all'] = process.argv.slice(2);
if (!tree || !outPath) { console.error('usage: node m2-mutants-units.mjs <scratch tree> <out.json> [builder|mine|all]'); process.exit(2); }
const CI = 'src/domain/criminalIncome.js';
const VW = 'src/domain/display/veilWithheld.js';
const GV = 'src/domain/display/galleryVeil.js';
const SC = 'src/components/ShareToGallery.jsx';
const HK = 'src/hooks/useGalleryShareControls.js';
const TESTS = ['tests/security/ledgerLeakCriminalIncome.test.js', 'tests/security/ledgerLeak.test.js', 'tests/components/shareToGalleryHeldCopy.test.jsx', 'tests/domain/treasury.test.js'];

function builderMutants() {
  const text = readFileSync(join(tree, 'docs/chair/2026-11-30/ledger-leak-rebuild/tools/mutants-6d.mjs'), 'utf8');
  const list = text.slice(text.indexOf('const MUTANTS = ['), text.indexOf('const run = (files)'));
  return new Function('CI', 'VW', `${list}\nreturn MUTANTS;`)(CI, VW).map(m => ({ ...m, by: 'builder' }));
}

const MINE = [
  // 6e: a write that does not save the switch freezes by the switch the ROW holds
  { id: 'N01 6e: a refresh freezes by the dialog\'s tick again', file: HK, from: '  function modeRecord(nextMode, dm = savedShareDm) {', to: '  function modeRecord(nextMode, dm = shareDm) {' },
  { id: 'N02 6e: the saved switch is the dialog\'s tick (the prop not read)', file: SC, from: 'savedShareDm: Boolean(galleryShareDm), ', to: 'savedShareDm: shareDm, ' },
  { id: 'N03 6e: the first export freezes by the saved switch (a new DM share exports a public copy)', file: SC, from: 'modeRecord(mode, shareDm));', to: 'modeRecord(mode));' },
  { id: 'N04 6e: THE LOAD-BEARING CACHE PATCH: a details save no longer tells the saved entry its switch', file: SC, from: '        gallery_share_dm: shareDm,\n        gallery_share_narrated: shareNarrated,', to: '        gallery_share_narrated: shareNarrated,' },
  // 6g: the houses that go whole are decided once
  { id: 'N05 6g: the removal asks the class again after the eyes', file: GV, from: '    const gone = (i) => isRec(i) && goneRecs.has(i);', to: '    const gone = (i) => isRec(i) && goneIds.has(instKind.idOf(i)) && isHideableHouse(i);' },
  { id: 'N06 6g: LL-7 and LL-11 are fed by the class asked again (a facet house hidden but still named)', file: GV, from: '  const hiddenHouses = recs(s.institutions).filter(i => goneRecs.has(i));', to: '  const hiddenHouses = recs(s.institutions).filter(i => goneIds.has(instKind.idOf(i)) && isHideableHouse(i));' },
  { id: 'N07 6g: a house on the hide list is taken whole whatever its class', file: GV, from: '      if (isHideableHouse(inst)) {\n        goneIds.add(id);\n        goneRecs.add(inst);', to: '      if (true) {\n        goneIds.add(id);\n        goneRecs.add(inst);' },
  // 6d: the two things the chair must rule
  { id: 'N08 6d: THE MIXED CASE BY THE RULING\'s OWN WORDS (the label of the shown houses is not the row\'s)', file: CI, from: '  return !needs.some(f => shown[f]);', to: "  return criminalIncomeLabel(shown, typeof bmc === 'number' ? bmc : 0) !== source;" },
  { id: 'N09 6d: the judgement reads the list AFTER the default block removed it (nothing judged at rest)', file: VW, from: '  const all = Array.isArray(sp.criminalInstitutions) ? sp.criminalInstitutions : [];', to: '  const all = [];' },
].map(m => ({ ...m, by: 'reader 2' }));

const list = [...(which === 'mine' ? [] : builderMutants()), ...(which === 'builder' ? [] : MINE)];
const report = join(tree, '.reader-mutant-report.json');
const results = existsSync(outPath) ? JSON.parse(readFileSync(outPath, 'utf8')).results : [];
const done = new Set(results.map(r => r.id));
for (const m of list) {
  if (done.has(m.id)) continue;
  const path = join(tree, m.file);
  const original = readFileSync(path, 'utf8');
  const count = original.split(m.from).length - 1;
  if (count !== 1) { results.push({ id: m.id, by: m.by, verdict: count === 0 ? 'NOT APPLIED (text not found)' : `NOT APPLIED (text found ${count} times)` }); console.log(results.at(-1).verdict.padEnd(22), m.id); continue; }
  writeFileSync(path, original.replace(m.from, m.to));
  let r; let json = null;
  try {
    if (existsSync(report)) rmSync(report);
    r = spawnSync('npx', ['vitest', 'run', ...TESTS, '--reporter=json', `--outputFile=${report}`], { cwd: tree, encoding: 'utf8', env: { ...process.env, CI: '1' }, maxBuffer: 64 * 1024 * 1024 });
    try { json = JSON.parse(readFileSync(report, 'utf8')); } catch { json = null; }
  } finally { writeFileSync(path, original); }
  const failedTests = []; const crashed = [];
  for (const f of (json && json.testResults) || []) {
    const failing = (f.assertionResults || []).filter(a => a.status === 'failed');
    for (const a of failing) failedTests.push(`${f.name.split('/tests/')[1]} > ${a.fullName || a.title}`);
    if (f.status === 'failed' && !failing.length) crashed.push(`${f.name.split('/tests/')[1]}: ${String(f.message || '').split('\n')[0].slice(0, 140)}`);
  }
  const verdict = r.status === 0 ? 'SURVIVED' : failedTests.length ? 'KILLED' : crashed.length ? 'CRASHED ONLY (no assertion red)' : 'RED, UNREAD (no report)';
  results.push({ id: m.id, by: m.by, reader: m.reader || null, file: m.file, verdict, failed: failedTests.length, crashedFiles: crashed, firstFailed: failedTests.slice(0, 3) });
  console.log(verdict.padEnd(22), String(failedTests.length).padStart(3), m.id);
  writeFileSync(outPath, JSON.stringify({ tree, results }, null, 1));
}
const tally = (by) => { const rs = results.filter(r => r.by === by); return { of: rs.length, killed: rs.filter(r => r.verdict === 'KILLED').length, survived: rs.filter(r => r.verdict === 'SURVIVED').map(r => r.id), crashedOnly: rs.filter(r => /CRASHED|UNREAD/.test(r.verdict)).map(r => r.id), notApplied: rs.filter(r => /NOT APPLIED/.test(r.verdict)).map(r => r.id) }; };
const summary = { builder: tally('builder'), mine: tally('reader 2') };
writeFileSync(outPath, JSON.stringify({ tree, summary, results }, null, 1));
console.log(JSON.stringify(summary, null, 1));
