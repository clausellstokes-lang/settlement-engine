// vsum.mjs: summarise a vitest JSON report: counts per file, and every arm that is not passed.
// node vsum.mjs <report.json> [--all]
import { readFileSync } from 'node:fs';
const [file, flag] = process.argv.slice(2);
const r = JSON.parse(readFileSync(file, 'utf8'));
let tot = { passed: 0, failed: 0, skipped: 0 };
for (const f of r.testResults) {
  const c = { passed: 0, failed: 0, skipped: 0 };
  for (const a of f.assertionResults) { const k = a.status === 'passed' ? 'passed' : a.status === 'failed' ? 'failed' : 'skipped'; c[k] += 1; tot[k] += 1; }
  console.log(`${f.name.replace(/^.*?\/tests\//, 'tests/')}: ${c.passed} passed, ${c.failed} failed, ${c.skipped} skipped${f.status === 'failed' && !f.assertionResults.length ? ' (FILE FAILED: ' + (f.message || '').slice(0, 200) + ')' : ''}`);
  for (const a of f.assertionResults) if (flag === '--all' || a.status === 'failed') console.log(`   ${a.status.toUpperCase()}: ${a.fullName.slice(0, 200)}`);
}
console.log(`TOTAL ${tot.passed} passed, ${tot.failed} failed, ${tot.skipped} skipped`);
