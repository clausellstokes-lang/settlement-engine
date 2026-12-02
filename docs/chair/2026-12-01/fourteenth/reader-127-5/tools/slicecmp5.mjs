// READER 127-5 (8): the slice's reds against the line's 60 known reds (LAND129 shards), and (optionally) against the SAME files
// run at the line, test for test. usage: node slicecmp5.mjs <tip.json> <known.tsv> <out.json> [line.json]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const [TIPJ, KNOWN, OUT, LINEJ] = process.argv.slice(2);
const rel = (p) => String(p).replace(/^.*?\/(tests\/)/, '$1');
const reds = (f) => { const j = JSON.parse(readFileSync(f, 'utf8')); const out = new Map(); let files = 0, tests = 0, passed = 0, failedFiles = [];
  for (const r of j.testResults || []) { files++; const file = rel(r.name);
    if (r.status === 'failed' && !(r.assertionResults || []).some((a) => a.status === 'failed')) { out.set(`${file}\t<file>`, String(r.message || '').slice(0, 300)); failedFiles.push(file); }
    for (const a of r.assertionResults || []) { tests++; if (a.status === 'passed') passed++; if (a.status === 'failed') out.set(`${file}\t${[...(a.ancestorTitles || []), a.title].join(' > ')}`, String((a.failureMessages || [])[0] || '').slice(0, 300)); } }
  return { out, files, tests, passed, failedFiles, numFailedTests: j.numFailedTests, numPassedTests: j.numPassedTests, numTotalTests: j.numTotalTests, numFailedTestSuites: j.numFailedTestSuites, numTotalTestSuites: j.numTotalTestSuites }; };
const T = reds(TIPJ);
const known = new Map(readFileSync(KNOWN, 'utf8').trim().split('\n').map((l) => l.split('\t')).map(([f, n, m]) => [`${f}\t${n}`, m]));
const knownFiles = new Set([...known.keys()].map((k) => k.split('\t')[0]));
const res = { tip: { files: T.files, tests: T.tests, passed: T.passed, red: T.out.size, suitesFailed: T.numFailedTestSuites, fileLoadFailures: T.failedFiles }, inKnown: [], notInKnown: [], knownNotRedInSlice: [], knownFileNotInSlice: [] };
const sliced = new Set(JSON.parse(readFileSync(TIPJ, 'utf8')).testResults.map((r) => rel(r.name)));
for (const [k, m] of T.out) (known.has(k) ? res.inKnown : res.notInKnown).push(`${k}  ::  ${m.replace(/\s+/g, ' ').slice(0, 220)}`);
for (const k of known.keys()) { const f = k.split('\t')[0]; if (!sliced.has(f)) res.knownFileNotInSlice.push(k); else if (!T.out.has(k)) res.knownNotRedInSlice.push(k); }
if (LINEJ && existsSync(LINEJ)) { const L = reds(LINEJ); res.line = { files: L.files, tests: L.tests, passed: L.passed, red: L.out.size };
  res.redAtTipNotLine = [...T.out.keys()].filter((k) => !L.out.has(k) && !known.has(k));
  res.redAtLineNotTip = [...L.out.keys()].filter((k) => !T.out.has(k));
  const norm = (m) => String(m).split('\n')[0].replace(/\/home\/user\/(mut|tip|line)\//g, '<tree>/').replace(/\s+/g, ' ').trim();
  res.sameRedMessageDiffers = [...T.out.keys()].filter((k) => L.out.has(k) && norm(T.out.get(k)) !== norm(L.out.get(k))).map((k) => `${k}\n   line: ${norm(L.out.get(k)).slice(0, 240)}\n   tip : ${norm(T.out.get(k)).slice(0, 240)}`); }
writeFileSync(OUT, JSON.stringify(res, null, 1));
console.log(JSON.stringify({ tip: res.tip, inKnown: res.inKnown.length, notInKnown: res.notInKnown.length, knownNotRedInSlice: res.knownNotRedInSlice.length, knownFileNotInSlice: res.knownFileNotInSlice.length, line: res.line, redAtTipNotLine: res.redAtTipNotLine?.length, redAtLineNotTip: res.redAtLineNotTip?.length, sameRedMessageDiffers: res.sameRedMessageDiffers?.length }, null, 1));
