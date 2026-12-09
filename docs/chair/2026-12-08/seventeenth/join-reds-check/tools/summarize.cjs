// summarize.cjs <vitest json report> [maxChars]: counts, then each failed test with its first message lines.
const fs = require('fs');
const r = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const max = Number(process.argv[3] || 600);
console.log(`tests: ${r.numTotalTests} passed: ${r.numPassedTests} failed: ${r.numFailedTests} pending: ${r.numPendingTests}`);
for (const f of r.testResults || []) {
  if (f.status === 'failed' && (!f.assertionResults || f.assertionResults.every((a) => a.status !== 'failed'))) {
    console.log(`FILE FAILED: ${(f.message || '').slice(0, max)}`);
  }
  for (const a of f.assertionResults || []) {
    if (a.status !== 'failed') continue;
    const msg = (a.failureMessages || []).join('\n').split('\n').filter((l) => !/^\s+at /.test(l)).join('\n');
    console.log(`FAIL: ${a.fullName}\n  ${msg.slice(0, max).replace(/\n/g, '\n  ')}`);
  }
}
