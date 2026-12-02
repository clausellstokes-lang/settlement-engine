#!/usr/bin/env node
/**
 * 6i's mutants (LL-12 completed): each is ONE small edit, applied alone to a SCRATCH COPY of the
 * tree (`git archive` of the 6i commit with node_modules linked; never a committed tree), the
 * test files below run, and the file restored from its own text after every mutant. A mutant is
 * KILLED only by a failed ASSERTION (a file that will not load is reported as a crash, not a kill).
 * 6d's own list (`mutants-6d.mjs`) is read out of its file and re-run here too, since 6i re-pointed
 * 6d's arms to the capture reading opened.
 *
 *   node mutants-6i.mjs <scratch tree> <out.json>
 */
import { readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const [tree, outPath] = process.argv.slice(2);
if (!tree || !outPath) { console.error('usage: node mutants-6i.mjs <scratch tree> <out.json>'); process.exit(2); }
const CI = 'src/domain/criminalIncome.js';
const VW = 'src/domain/display/veilWithheld.js';
const GV = 'src/domain/display/galleryVeil.js';
const TESTS = ['tests/security/ledgerLeakCriminalIncome.test.js', 'tests/security/ledgerLeak.test.js', 'tests/security/ledgerLeakCriminalIncomeRoads.test.jsx', 'tests/domain/treasury.test.js'];

const ROW_FILTER = '    if (es && Array.isArray(es.incomeSources)) es.incomeSources = es.incomeSources.filter(r => !(isRec(r) && r.isCriminal === true));\n';
const SIXI = [
  { id: 'I01 (a) undone: the row stays while a shown house raises ANY flag that gives it (6d as built)', file: CI,
    from: "  return criminalIncomeLabel(criminalIncomeFlags(shownInsts), typeof bmc === 'number' ? bmc : 0) !== source;",
    to: '  const shown = criminalIncomeFlags(shownInsts);\n  return !needs.some(f => shown[f]);' },
  { id: 'I02 (a) the shown label compared with the label over ALL the houses, not the row\'s', file: CI,
    from: "  return criminalIncomeLabel(criminalIncomeFlags(shownInsts), typeof bmc === 'number' ? bmc : 0) !== source;",
    to: "  return criminalIncomeLabel(criminalIncomeFlags(shownInsts), typeof bmc === 'number' ? bmc : 0) === source;" },
  { id: 'I03 (b) the block takes no income row (the generic row quotes the hidden share again)', file: GV, from: ROW_FILTER, to: '' },
  { id: 'I04 (b) the block takes only the generic rows (a row beside a visible power, or with its houses shown, stays)', file: GV, from: ROW_FILTER,
    to: "    if (es && Array.isArray(es.incomeSources)) es.incomeSources = es.incomeSources.filter(r => !(isRec(r) && r.isCriminal === true && !/Guild|Syndicate|Smuggling/.test(str(r.source))));\n" },
  { id: 'I05 (b) the block takes EVERY income row', file: GV, from: ROW_FILTER,
    to: '    if (es && Array.isArray(es.incomeSources)) es.incomeSources = es.incomeSources.filter(r => !isRec(r));\n' },
  { id: 'I06 (b) the rows taken whatever the block (the house rule withholds every criminal row)', file: VW,
    from: '    if (!isRec(row) || !criminalIncomeRowUnlabelled(row, all, shownInsts, sp.blackMarketCapture)) return true;',
    to: '    if (!isRec(row) || row.isCriminal !== true) return true;\n    return false;' },
  { id: 'I07 the block keeps the capture share while taking the rows (one test broken)', file: GV, from: '    if (sp) delete sp.blackMarketCapture;\n', to: '' },
];

function sixdMutants() {
  const text = readFileSync(join(tree, 'docs/chair/2026-11-30/ledger-leak-rebuild/tools/mutants-6d.mjs'), 'utf8');
  const list = text.slice(text.indexOf('const MUTANTS = ['), text.indexOf('const run = (files)'));
  return new Function('CI', 'VW', `${list}\nreturn MUTANTS;`)(CI, VW);
}

const list = [...SIXI.map(m => ({ ...m, by: '6i' })), ...sixdMutants().map(m => ({ ...m, by: '6d' }))];
const report = join(tree, '.mutant-6i-report.json');
const results = [];
for (const m of list) {
  const path = join(tree, m.file);
  const original = readFileSync(path, 'utf8');
  const count = original.split(m.from).length - 1;
  if (count !== 1) { results.push({ id: m.id, by: m.by, verdict: count === 0 ? 'NOT APPLIED (text not found)' : `NOT APPLIED (text found ${count} times)` }); console.log(results.at(-1).verdict.padEnd(24), m.id); continue; }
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
  results.push({ id: m.id, by: m.by, verdict, failed: failed.length, firstFailed: failed.slice(0, 3), crashed });
  console.log(verdict.padEnd(24), String(failed.length).padStart(3), m.id);
}
if (existsSync(report)) rmSync(report);
const tally = (by) => { const rs = results.filter(x => x.by === by); return { of: rs.length, killed: rs.filter(x => x.verdict === 'KILLED').length, other: rs.filter(x => x.verdict !== 'KILLED').map(x => `${x.verdict}: ${x.id}`) }; };
writeFileSync(outPath, JSON.stringify({ tree, summary: { '6i': tally('6i'), '6d': tally('6d') }, results }, null, 1));
console.log(JSON.stringify({ '6i': tally('6i'), '6d': tally('6d') }, null, 1));
