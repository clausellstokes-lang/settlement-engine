#!/usr/bin/env node
/**
 * 6m's mutants (m1: curate Done clamps by the SAVED switch; m2: the arms no test held). Each is ONE
 * small edit, applied alone to a SCRATCH COPY of the tree (`git archive` with node_modules linked;
 * never a committed tree), the client test files below run, and the file restored from its own text.
 * A mutant is KILLED only by a failed ASSERTION. The reader's mutants (READER LEDGER-LEAK 2,
 * `tools/m1-mutants.mjs` and `tools/m2-mutants-units.mjs` on lane/reader-ledger-leak-2026-11-29) are
 * re-typed here by their ids, AS WRITTEN, except R13 and R14, whose line m1 changed (`shareDm` ->
 * `savedShareDm`): they are re-targeted to the new line with the same meaning. The equivalents are
 * run too and expected to SURVIVE.
 *
 *   node mutants-6m.mjs <scratch tree> <out.json>
 */
import { readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const [tree, outPath] = process.argv.slice(2);
if (!tree || !outPath) { console.error('usage: node mutants-6m.mjs <scratch tree> <out.json>'); process.exit(2); }
const PS = 'src/domain/display/publicSafe.js';
const GV = 'src/domain/display/galleryVeil.js';
const VW = 'src/domain/display/veilWithheld.js';
const SC = 'src/components/ShareToGallery.jsx';
const HK = 'src/hooks/useGalleryShareControls.js';
const PW = 'src/domain/dossier/powerSupport.js';
const CC = 'src/domain/crisis/crisisCast.js';
const TESTS = ['tests/security/ledgerLeak.test.js', 'tests/components/shareToGalleryHeldCopy.test.jsx', 'tests/security/ledgerLeakCriminalIncome.test.js', 'tests/security/veilProcessorJoin.test.js'];
const DONE_LINE = '    persistShare(/** @type {any} */ (clampHeldSnapshot(writeShareVeil(memberOverrides, nextDeltas), savedShareDm)), importable);';

const MUTANTS = [
  // m1
  { id: 'M1 m1 undone: curate Done clamps by the dialog\'s unsaved tick', unit: 'm1', file: HK, from: DONE_LINE, to: DONE_LINE.replace('savedShareDm)', 'shareDm)') },
  { id: 'R13 THE HOOK: curate Done does not clamp (re-targeted to the m1 line)', unit: 'm1', file: HK, from: DONE_LINE, to: '    persistShare(writeShareVeil(memberOverrides, nextDeltas), importable);' },
  { id: 'R14 THE HOOK: curate Done clamps whatever the switch (re-targeted to the m1 line)', unit: 'm1', file: HK, from: DONE_LINE, to: DONE_LINE.replace('savedShareDm)', 'false)') },
  { id: 'N04 6e: THE LOAD-BEARING CACHE PATCH: a details save no longer tells the saved entry its switch', unit: 'm1', file: SC, from: '        gallery_share_dm: shareDm,\n        gallery_share_narrated: shareNarrated,', to: '        gallery_share_narrated: shareNarrated,' },
  // m2 (as the reader wrote them)
  { id: 'R29 LL-11: only the full name (the name less its tier not tried)', unit: 'm2', file: VW, from: '  const names = namesAnyOf([...houseNames, ...houseNames.map(nameLessTier)]);', to: '  const names = namesAnyOf([...houseNames]);' },
  { id: 'R28 LL-11: the `stressors` twin of the levers is not walked', unit: 'm2', file: VW, from: '  for (const crisis of [...recordsOf(s.stress), ...recordsOf(s.stressors)]) {', to: '  for (const crisis of [...recordsOf(s.stress)]) {' },
  { id: 'R33 houseBacksOf reads the record\'s value only', unit: 'm2', file: PW, from: 'authoredBacks.set(edit.entityIndex, editedValueOf(edit.entity, edit.path));', to: 'authoredBacks.set(edit.entityIndex, edit.record.value);' },
  { id: 'R34 effectiveCastOf reads the record\'s value only', unit: 'm2', file: CC, from: "parseCastRoles(editedValueOf(/** @type {import('../userEdits.js').EditableEntity} */ (entry), CAST_EDIT_PATH))", to: 'parseCastRoles(record.value)' },
  { id: 'R21 LL-8: the prominent tie\'s `full` not among them', unit: 'm2', file: VW, from: "  'prominentRelationship.full',\n", to: '' },
  { id: 'R31 LL-7: a kept chain\'s other keys are not swept', unit: 'm2', file: VW, from: "      for (const [k, child] of Object.entries(chain)) {\n        if (k === 'processingInstitutions') continue;\n        const next = sweep(child, names, false);\n        if (next === WITHHELD) delete chain[k]; else chain[k] = next;\n      }", to: '' },
  // the equivalents (expected to SURVIVE)
  { id: 'R05 the carry runs AFTER the bare walk (order swapped)', unit: 'equivalent', file: PS, from: '    carryCanonicalWords(/** @type {PlainRecord} */ (result), settlement);\n    pruneUserEdits(result, { bare: true });', to: '    pruneUserEdits(result, { bare: true });\n    carryCanonicalWords(/** @type {PlainRecord} */ (result), settlement);' },
  { id: 'R07 an empty id matches (the `!want` guard gone)', unit: 'equivalent', file: PS, from: "  if (typeof want !== 'string' || !want) return null;", to: "  if (typeof want !== 'string') return null;" },
  { id: 'R12 the stressors copy matched by type is carried even when several crises share the type', unit: 'equivalent', file: PS, from: "      carryKey(copy, onlyMatch(crises, 'type', copy.type), 'castRoles');", to: "      carryKey(copy, crises.find(c => c.type === copy.type) || null, 'castRoles');" },
  { id: 'R15 the clamp acts only on a copy under mode snapshot', unit: 'equivalent', file: GV, from: '  if (!isRec(stored) || !isRec(stored.snapshot)) return memberOverrides;', to: "  if (!isRec(stored) || !isRec(stored.snapshot) || stored.mode !== 'snapshot') return memberOverrides;" },
  { id: 'D07 6d: the early return removed', unit: 'equivalent', file: VW, from: '  if (shownInsts.length === all.length) return;\n', to: '' },
];

const report = join(tree, '.mutant-6m-report.json');
const results = [];
for (const m of MUTANTS) {
  const path = join(tree, m.file);
  const original = readFileSync(path, 'utf8');
  const count = original.split(m.from).length - 1;
  if (count !== 1) { results.push({ id: m.id, unit: m.unit, verdict: count === 0 ? 'NOT APPLIED (text not found)' : `NOT APPLIED (text found ${count} times)` }); console.log(results.at(-1).verdict.padEnd(24), m.id); continue; }
  writeFileSync(path, original.replace(m.from, m.to));
  let r; let jsonOut = null;
  try {
    if (existsSync(report)) rmSync(report);
    r = spawnSync('npx', ['vitest', 'run', ...TESTS, '--maxWorkers=3', '--reporter=json', `--outputFile=${report}`], { cwd: tree, encoding: 'utf8', env: { ...process.env, CI: '1' }, maxBuffer: 64 * 1024 * 1024 });
    try { jsonOut = JSON.parse(readFileSync(report, 'utf8')); } catch { jsonOut = null; }
  } finally { writeFileSync(path, original); }
  const failed = []; const crashed = [];
  for (const f of (jsonOut && jsonOut.testResults) || []) {
    const failing = (f.assertionResults || []).filter(a => a.status === 'failed');
    for (const a of failing) failed.push(`${f.name.split('/tests/')[1]} > ${a.title}`);
    if (f.status === 'failed' && !failing.length) crashed.push(f.name.split('/tests/')[1]);
  }
  const verdict = r.status === 0 ? 'SURVIVED' : failed.length ? 'KILLED' : crashed.length ? 'CRASHED ONLY' : 'RED, UNREAD';
  results.push({ id: m.id, unit: m.unit, verdict, failed: failed.length, firstFailed: failed.slice(0, 3), crashed });
  console.log(verdict.padEnd(24), String(failed.length).padStart(3), m.id);
}
if (existsSync(report)) rmSync(report);
const tally = (unit) => { const rs = results.filter(x => x.unit === unit); return { of: rs.length, killed: rs.filter(x => x.verdict === 'KILLED').length, survived: rs.filter(x => x.verdict === 'SURVIVED').map(x => x.id), other: rs.filter(x => !['KILLED', 'SURVIVED'].includes(x.verdict)).map(x => `${x.verdict}: ${x.id}`) }; };
const summary = { m1: tally('m1'), m2: tally('m2'), equivalent: tally('equivalent') };
writeFileSync(outPath, JSON.stringify({ tree, summary, results }, null, 1));
console.log(JSON.stringify(summary, null, 1));
