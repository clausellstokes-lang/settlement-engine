// merge the slice's four JSON reports into one (testResults concatenated; counts summed)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const [OUT, ...IN] = process.argv.slice(2);
const out = { numTotalTestSuites: 0, numFailedTestSuites: 0, numTotalTests: 0, numFailedTests: 0, numPassedTests: 0, testResults: [], parts: [] };
for (const f of IN) { if (!existsSync(f)) { out.parts.push(`${f}: MISSING`); continue; } const j = JSON.parse(readFileSync(f, 'utf8'));
  for (const k of ['numTotalTestSuites', 'numFailedTestSuites', 'numTotalTests', 'numFailedTests', 'numPassedTests']) out[k] += j[k] || 0;
  out.testResults.push(...(j.testResults || [])); out.parts.push(`${f}: suites ${j.numTotalTestSuites} tests ${j.numTotalTests} failed ${j.numFailedTests}`); }
writeFileSync(OUT, JSON.stringify(out)); console.log(out.parts.join('\n')); console.log(JSON.stringify({ suites: out.numTotalTestSuites, files: out.testResults.length, tests: out.numTotalTests, failed: out.numFailedTests, failedSuites: out.numFailedTestSuites }));
