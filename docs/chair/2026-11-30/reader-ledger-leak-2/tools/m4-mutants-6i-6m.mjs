#!/usr/bin/env node
/**
 * READER LEDGER-LEAK 2, probe m4-mutants-6i-6m: MY MUTANTS OF UNITS 6i AND 6m, AND MY SURVIVORS RE-PLANTED.
 *
 *   node m4-mutants-6i-6m.mjs <a SCRATCH COPY of the tree at 95ec470b3 or later> <out.json> [6i|m1|m2|all]
 *
 * Each mutant alone, against the test files the builder names for that unit; KILLED only by a failed
 * assertion (the machinery is `m1-mutants.mjs`'s). The builder's own lists are in its
 * `tools/mutants-6i.mjs` and `tools/mutants-6m.mjs`; these are not copies of them.
 *   6i: J1 to J5 (mine).   m1: R13 and R14 as I first wrote them, moved to the new line; N04; N05, N06 (new).
 *   m2: R29, R28, R33, R34, R21, R31, word for word as in `m1-mutants.mjs` (the six no test held).
 */
import { readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const [tree, outPath, which = 'all'] = process.argv.slice(2);
if (!tree || !outPath) { console.error('usage: node m4-mutants-6i-6m.mjs <scratch tree> <out.json> [6i|m1|m2|all]'); process.exit(2); }
const CI = 'src/domain/criminalIncome.js';
const GV = 'src/domain/display/galleryVeil.js';
const VW = 'src/domain/display/veilWithheld.js';
const HK = 'src/hooks/useGalleryShareControls.js';
const SC = 'src/components/ShareToGallery.jsx';
const PW = 'src/domain/dossier/powerSupport.js';
const CC = 'src/domain/crisis/crisisCast.js';
const T6I = ['tests/security/ledgerLeakCriminalIncome.test.js', 'tests/security/ledgerLeak.test.js', 'tests/security/ledgerLeakCriminalIncomeRoads.test.jsx'];
const TM1 = ['tests/components/shareToGalleryHeldCopy.test.jsx', 'tests/security/ledgerLeak.test.js'];
const TM2 = ['tests/security/ledgerLeak.test.js', 'tests/security/ledgerLeakCriminalIncome.test.js'];
const SHOWN = "  return criminalIncomeLabel(criminalIncomeFlags(shownInsts), typeof bmc === 'number' ? bmc : 0) !== source;";
const FILTER = "    if (es && Array.isArray(es.incomeSources)) es.incomeSources = es.incomeSources.filter(r => !(isRec(r) && r.isCriminal === true));\n";
const MUTANTS = [
  { unit: '6i', id: 'J1 (a) the shown houses need only give SOME house label, not the row\'s (a guild shown keeps a Syndicate row)', file: CI, from: SHOWN, to: "  return criminalIncomeLabelFlags(criminalIncomeLabel(criminalIncomeFlags(shownInsts), typeof bmc === 'number' ? bmc : 0)).length === 0;", tests: T6I },
  { unit: '6i', id: 'J2 (b) the rows leave only where the record holds a safety profile (the removal hung on the capture field\'s home)', file: GV, from: `    if (sp) delete sp.blackMarketCapture;\n${FILTER}`, to: "    if (sp) { delete sp.blackMarketCapture; if (Array.isArray(es.incomeSources)) es.incomeSources = es.incomeSources.filter(r => !(isRec(r) && r.isCriminal === true)); }\n", tests: T6I },
  { unit: '6i', id: 'J3 the provenance test dropped (a criminal row is judged though the rule over ALL the houses never gave its label)', file: CI, from: "  if (criminalIncomeLabel(criminalIncomeFlags(allInsts), typeof bmc === 'number' ? bmc : 0) !== source) return false;\n", to: '', tests: T6I },
  { unit: '6i', id: 'J4 (b) the block takes the rows only when the record also holds a capture reading on a power (the remover\'s first arm)', file: GV, from: FILTER, to: "    if (ps && es && Array.isArray(es.incomeSources)) es.incomeSources = es.incomeSources.filter(r => !(isRec(r) && r.isCriminal === true));\n", tests: T6I },
  { unit: '6i', id: 'J5 the visible power no longer keeps the row when the block is open (LL-11 (2) dropped from the house rule)', file: VW, from: '    return powers.some(carriesName);', to: '    return false;', tests: T6I },
  { unit: 'm1', id: 'R13 (as first written, on the new line) curate Done does not clamp', file: HK, from: '    persistShare(/** @type {any} */ (clampHeldSnapshot(writeShareVeil(memberOverrides, nextDeltas), savedShareDm)), importable);', to: '    persistShare(writeShareVeil(memberOverrides, nextDeltas), importable);', tests: TM1 },
  { unit: 'm1', id: 'R14 (on the new line) curate Done clamps whatever the switch', file: HK, from: 'clampHeldSnapshot(writeShareVeil(memberOverrides, nextDeltas), savedShareDm)', to: 'clampHeldSnapshot(writeShareVeil(memberOverrides, nextDeltas), false)', tests: TM1 },
  { unit: 'm1', id: 'R13b curate Done clamps by the UNSAVED tick again (m1 undone)', file: HK, from: 'clampHeldSnapshot(writeShareVeil(memberOverrides, nextDeltas), savedShareDm)', to: 'clampHeldSnapshot(writeShareVeil(memberOverrides, nextDeltas), shareDm)', tests: TM1 },
  { unit: 'm1', id: 'N04 the details save no longer tells the saved entry its switch', file: SC, from: '        gallery_share_dm: shareDm,\n        gallery_share_narrated: shareNarrated,', to: '        gallery_share_narrated: shareNarrated,', tests: TM1 },
  { unit: 'm1', id: 'N05 the hook is handed the UNSAVED tick as the saved switch', file: SC, from: 'savedShareDm: Boolean(galleryShareDm)', to: 'savedShareDm: shareDm', tests: TM1 },
  { unit: 'm1', id: 'N06 curate Done clamps as if the row were a DM share (the saved switch read as on)', file: HK, from: 'clampHeldSnapshot(writeShareVeil(memberOverrides, nextDeltas), savedShareDm)', to: 'clampHeldSnapshot(writeShareVeil(memberOverrides, nextDeltas), true)', tests: TM1 },
  { unit: 'm2', id: 'R21 LL-8: the prominent tie\'s `full` not among them', file: VW, from: "  'prominentRelationship.full',\n", to: '', tests: TM2 },
  { unit: 'm2', id: 'R28 LL-11: the `stressors` twin of the levers is not walked', file: VW, from: '  for (const crisis of [...recordsOf(s.stress), ...recordsOf(s.stressors)]) {', to: '  for (const crisis of [...recordsOf(s.stress)]) {', tests: TM2 },
  { unit: 'm2', id: 'R29 LL-11: only the full name (the name less its tier not tried)', file: VW, from: '  const names = namesAnyOf([...houseNames, ...houseNames.map(nameLessTier)]);', to: '  const names = namesAnyOf([...houseNames]);', tests: TM2 },
  { unit: 'm2', id: 'R31 LL-7: a kept chain\'s other keys are not swept', file: VW, from: "      for (const [k, child] of Object.entries(chain)) {\n        if (k === 'processingInstitutions') continue;\n        const next = sweep(child, names, false);\n        if (next === WITHHELD) delete chain[k]; else chain[k] = next;\n      }", to: '', tests: TM2 },
  { unit: 'm2', id: 'R33 houseBacksOf reads the record\'s value only', file: PW, from: 'authoredBacks.set(edit.entityIndex, editedValueOf(edit.entity, edit.path));', to: 'authoredBacks.set(edit.entityIndex, edit.record.value);', tests: TM2 },
  { unit: 'm2', id: 'R34 effectiveCastOf reads the record\'s value only', file: CC, from: "parseCastRoles(editedValueOf(/** @type {import('../userEdits.js').EditableEntity} */ (entry), CAST_EDIT_PATH))", to: 'parseCastRoles(record.value)', tests: TM2 },
];
const list = MUTANTS.filter(m => which === 'all' || m.unit === which);
const report = join(tree, '.reader-mutant-report.json');
const results = existsSync(outPath) ? JSON.parse(readFileSync(outPath, 'utf8')).results : [];
const done = new Set(results.map(r => r.id));
for (const m of list) {
  if (done.has(m.id)) continue;
  const path = join(tree, m.file);
  const original = readFileSync(path, 'utf8');
  const count = original.split(m.from).length - 1;
  if (count !== 1) { results.push({ unit: m.unit, id: m.id, verdict: count === 0 ? 'NOT APPLIED (text not found)' : `NOT APPLIED (text found ${count} times)` }); console.log(results.at(-1).verdict.padEnd(30), m.id); writeFileSync(outPath, JSON.stringify({ tree, results }, null, 1)); continue; }
  writeFileSync(path, original.replace(m.from, m.to));
  let r; let json = null;
  try {
    if (existsSync(report)) rmSync(report);
    r = spawnSync('npx', ['vitest', 'run', ...m.tests, '--maxWorkers=3', '--reporter=json', `--outputFile=${report}`], { cwd: tree, encoding: 'utf8', env: { ...process.env, CI: '1' }, maxBuffer: 64 * 1024 * 1024 });
    try { json = JSON.parse(readFileSync(report, 'utf8')); } catch { json = null; }
  } finally { writeFileSync(path, original); }
  const failedTests = []; const crashed = [];
  for (const f of (json && json.testResults) || []) {
    const failing = (f.assertionResults || []).filter(a => a.status === 'failed');
    for (const a of failing) failedTests.push(`${f.name.split('/tests/')[1]} > ${a.title}`);
    if (f.status === 'failed' && !failing.length) crashed.push(`${f.name.split('/tests/')[1]}: ${String(f.message || '').split('\n')[0].slice(0, 140)}`);
  }
  const verdict = r.status === 0 ? 'SURVIVED' : failedTests.length ? 'KILLED' : crashed.length ? 'CRASHED ONLY (no assertion red)' : 'RED, UNREAD (no report)';
  results.push({ unit: m.unit, id: m.id, verdict, failed: failedTests.length, firstFailed: failedTests.slice(0, 2), crashed });
  console.log(verdict.padEnd(30), m.id, failedTests[0] ? `| ${failedTests[0].slice(0, 110)}` : '');
  writeFileSync(outPath, JSON.stringify({ tree, results }, null, 1));
}
if (existsSync(report)) rmSync(report);
const by = {}; for (const r of results) by[r.verdict.split(' ')[0]] = (by[r.verdict.split(' ')[0]] || 0) + 1;
console.log(JSON.stringify(by));
