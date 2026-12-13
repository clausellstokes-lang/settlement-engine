#!/usr/bin/env node
// JOIN MEASURE 1, unit 4: one table from the trial runs of tools/trial-run.sh and the base's run of the same files.
//
// HOW TO RUN:
//   node docs/chair/2026-12-13/nineteenth/join-measure/tools/unit4-table.mjs <trials dir> <base tests.json> [--tsv <out.tsv>]
// <trials dir> holds one folder a trial (merge.txt, gates.txt, tests.json, tests-list.txt). <base tests.json> is a
// vitest JSON report of the union of every trial's tests-list.txt run at the base. For each trial: the merge's word,
// the three gates' exits and figures, and the red test files of its named set: ADDED (red at the trial, and green at
// the base or absent from it) and HELD (red at both); and the base reds of its set that the trial clears.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [dir, basePath] = process.argv.slice(2);
const tsvAt = process.argv.indexOf('--tsv');
const norm = (n) => n.replace(/^.*?\/((tests|src)\/)/, '$1');
const redsOf = (p) => {
  const m = new Map();
  const all = new Set();
  if (!existsSync(p)) return { m, all, missing: true };
  const j = JSON.parse(readFileSync(p, 'utf8'));
  for (const f of j.testResults) {
    const n = norm(f.name);
    all.add(n);
    const failed = f.assertionResults.filter((a) => a.status === 'failed').length;
    if (failed > 0 || f.status === 'failed') m.set(n, failed || 'LOAD');
  }
  return { m, all };
};
const base = redsOf(basePath);
const rows = [];
for (const t of readdirSync(dir).sort()) {
  const d = join(dir, t);
  const merge = existsSync(join(d, 'merge.txt')) ? readFileSync(join(d, 'merge.txt'), 'utf8') : '';
  const clean = !/CONFLICT|NOT CLEAN|REFUSED/.test(merge);
  const hook = (merge.match(/HOOK CHANGED/g) || []).length;
  const gates = existsSync(join(d, 'gates.txt')) ? readFileSync(join(d, 'gates.txt'), 'utf8').trim().split('\n') : [];
  const list = existsSync(join(d, 'tests-list.txt')) ? readFileSync(join(d, 'tests-list.txt'), 'utf8').trim().split('\n').filter(Boolean) : [];
  const tr = redsOf(join(d, 'tests.json'));
  const added = [];
  const held = [];
  for (const [n, v] of tr.m) (base.m.has(n) ? held : added).push(`${n} (${v}${base.all.has(n) ? '' : ', not in the base run'})`);
  const cleared = [...base.m.keys()].filter((n) => list.includes(n) && tr.all.has(n) && !tr.m.has(n));
  rows.push({ trial: t, clean, hook, gates, tests: list.length, ran: tr.all.size, testsMissing: !!tr.missing, added, held, cleared });
}
for (const r of rows) {
  console.log(`== ${r.trial}: ${r.clean ? 'CLEAN' : 'NOT CLEAN'}${r.hook ? `, hook changed ${r.hook} file(s)` : ''}`);
  for (const g of r.gates) console.log(`   ${g}`);
  console.log(`   named test files ${r.tests}, ran ${r.ran}${r.testsMissing ? ' (no report)' : ''}; ADDED ${r.added.length}; HELD ${r.held.length}; CLEARED ${r.cleared.length}`);
  for (const a of r.added) console.log(`     ADDED ${a}`);
}
if (tsvAt > 0)
  writeFileSync(
    process.argv[tsvAt + 1],
    ['trial\tmerge\tgates\tnamed_tests\tran\tadded\theld\tcleared', ...rows.map((r) => [r.trial, r.clean ? 'CLEAN' : 'NOT CLEAN', r.gates.map((g) => g.replace(/\t/g, ' ')).join(' | '), r.tests, r.ran, r.added.join('; '), r.held.join('; '), r.cleared.join('; ')].join('\t'))].join('\n') + '\n',
  );
