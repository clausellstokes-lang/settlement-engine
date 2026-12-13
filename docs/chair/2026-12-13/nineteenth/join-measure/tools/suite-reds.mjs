#!/usr/bin/env node
// JOIN MEASURE 1: a whole vitest run's reds BY FILE, from its JSON report, and (given a second report) the reds the
// second adds and the reds it clears against the first.
//
// HOW TO RUN: the run itself, by the gate's own door and never through a pipe:
//   sh scripts/gate-tail.sh -n 60 npx vitest run --reporter=default --reporter=json --outputFile.json=<run>.json
// then:
//   node docs/chair/2026-12-13/nineteenth/join-measure/tools/suite-reds.mjs <run>.json [<base>.json] [--tsv <out.tsv>]
//
// A file is RED when any of its tests failed or the file itself failed to load (a suite error). For each red file it
// prints the count of failed tests (0 with "LOAD" when the file failed as a whole). With a base report, it prints the
// files red here and not in the base (ADDED), red in the base and not here (CLEARED), and red in both with a different
// count of failed tests (CHANGED), each by name.
import { readFileSync, writeFileSync } from 'node:fs';
import { relative } from 'node:path';

const args = process.argv.slice(2);
const tsvAt = args.indexOf('--tsv');
const tsvOut = tsvAt >= 0 ? args[tsvAt + 1] : '';
const files = args.filter((a, i) => !a.startsWith('--') && (tsvAt < 0 || i !== tsvAt + 1));

function reds(path) {
  const j = JSON.parse(readFileSync(path, 'utf8'));
  const m = new Map();
  for (const f of j.testResults) {
    // vitest writes absolute paths; keep them relative to the tree the run was made in (the part from tests/ or src/ on)
    const name = f.name.replace(/^.*?\/((tests|src|e2e|scripts|supabase)\/)/, '$1');
    const failed = f.assertionResults.filter((a) => a.status === 'failed').length;
    const load = f.status === 'failed' && failed === 0;
    if (failed > 0 || load) m.set(name, { failed, load, message: load ? (f.message || '').split('\n')[0].slice(0, 160) : '' });
  }
  return {
    m,
    totals: {
      files: j.numTotalTestSuites,
      tests: j.numTotalTests,
      passed: j.numPassedTests,
      failed: j.numFailedTests,
      failedFiles: m.size,
    },
  };
}

const run = reds(files[0]);
console.log(`run ${relative(process.cwd(), files[0])}: ${JSON.stringify(run.totals)}`);
const lines = ['file\tfailed_tests\tload_error\tmessage'];
for (const [k, v] of [...run.m].sort()) {
  console.log(`RED ${k} ${v.load ? 'LOAD' : v.failed}`);
  lines.push(`${k}\t${v.failed}\t${v.load ? 'LOAD' : ''}\t${v.message}`);
}
if (tsvOut) writeFileSync(tsvOut, lines.join('\n') + '\n');
if (files[1]) {
  const base = reds(files[1]);
  console.log(`base ${relative(process.cwd(), files[1])}: ${JSON.stringify(base.totals)}`);
  for (const [k, v] of [...run.m].sort()) if (!base.m.has(k)) console.log(`ADDED ${k} ${v.load ? 'LOAD' : v.failed}`);
  for (const [k, v] of [...base.m].sort()) if (!run.m.has(k)) console.log(`CLEARED ${k} ${v.load ? 'LOAD' : v.failed}`);
  for (const [k, v] of [...run.m].sort()) {
    const b = base.m.get(k);
    if (b && b.failed !== v.failed) console.log(`CHANGED ${k} ${b.failed} -> ${v.failed}`);
  }
}
