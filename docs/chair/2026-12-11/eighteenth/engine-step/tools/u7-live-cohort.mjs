// ENGINE STEP 10, the register's unit: the live DARK cohort by the walker's own measure and its comparison
// against the frozen register, written to a JSON file. Run: node <this> <repo root> <out.json>. Reads only.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const root = process.argv[2];
const out = process.argv[3];
const m = await import(join(root, 'scripts/check-writer-reach.mjs'));
const { reviewableDark } = await import(join(root, 'scripts/lib/writer-reach-scan.mjs'));
const { WRITER_DARK_REGISTER } = await import(join(root, 'scripts/lib/writer-dark-register.mjs'));
const measured = await m.measure({ root });
const live = m.liveViewOf(measured);
const frozen = JSON.parse(readFileSync(join(root, m.BASELINE_PATH), 'utf8'));
const cmp = m.compareDark(live, frozen);
const registered = new Set(WRITER_DARK_REGISTER.map((r) => r.identity));
writeFileSync(out, JSON.stringify({
  population: live.population,
  reviewableDark: reviewableDark(live.cohort).length,
  cohort: live.cohort,
  registeredAndDark: live.cohort.filter((r) => registered.has(r.identity)).map((r) => r.identity),
  violations: cmp.violations, stale: cmp.stale, struck: cmp.struck, sentinel: cmp.sentinel,
}, null, 1));
console.log('done', live.cohort.length, cmp.violations.length, cmp.stale.length);
