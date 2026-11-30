/**
 * CULTURE-TITLES 127b / U12 (2026-11-30): the same named test files run on today's tree and on the scratch-wired tree
 * (vitest --reporter=json each); prints the ASSERTIONS that fail on the wired tree only, by file, and those that fail on
 * both (pre-existing). A READER.   node u12-tests-diff.mjs <today.json> <wired.json>
 */
import { readFileSync } from 'node:fs';
const [, , A, B] = process.argv;
const fails = (f) => { const j = JSON.parse(readFileSync(f, 'utf8')); const m = new Map();
  for (const t of j.testResults) { const name = t.name.replace(/^.*?\/tests\//, 'tests/'); const set = new Set(t.assertionResults.filter((a) => a.status === 'failed').map((a) => a.fullName || a.title));
    if (t.status !== 'passed' && !set.size) set.add(`(file failed to run) ${String(t.message || '').split('\n')[0].slice(0, 120)}`); m.set(name, { set, msgs: new Map(t.assertionResults.filter((a) => a.status === 'failed').map((a) => [a.fullName || a.title, String(a.failureMessages?.[0] || '').split('\n')[0].slice(0, 200)])) }); }
  return { m, files: j.testResults.length, tests: j.numTotalTests, failed: j.numFailedTests }; };
const a = fails(A); const b = fails(B);
const out = [`# U12 TEST ARM: ${a.files} named test files; today's tree ${a.failed} failed of ${a.tests}, wired tree ${b.failed} failed of ${b.tests}`, ''];
const newly = []; const both = []; const fixed = [];
for (const [file, { set, msgs }] of b.m) { const base = a.m.get(file)?.set || new Set(); for (const t of set) (base.has(t) ? both : newly).push([file, t, msgs.get(t) || '']); }
for (const [file, { set }] of a.m) { const w = b.m.get(file)?.set || new Set(); for (const t of set) if (!w.has(t)) fixed.push([file, t]); }
out.push(`## RED ON THE WIRED TREE ONLY: ${newly.length} assertions in ${new Set(newly.map((x) => x[0])).size} files`);
for (const [f, t, m] of newly) out.push(`- ${f} :: ${t.slice(0, 140)}\n    ${m}`);
out.push('', `## RED ON BOTH TREES (pre-existing on today's tree; U12 cannot be read through them): ${both.length} assertions in ${new Set(both.map((x) => x[0])).size} files`);
for (const f of [...new Set(both.map((x) => x[0]))]) out.push(`- ${f} (${both.filter((x) => x[0] === f).length})`);
out.push('', `## red on today's tree only: ${fixed.length}`); for (const [f, t] of fixed) out.push(`- ${f} :: ${t.slice(0, 140)}`);
console.log(out.join('\n'));
