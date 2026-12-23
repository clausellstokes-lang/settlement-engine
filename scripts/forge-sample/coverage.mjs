/**
 * forge-sample/coverage.mjs: whether every value has come up by row 1,000 and every pair of values of two settings by row 10,000, from the
 * plan alone (nothing is forged).  node scripts/forge-sample/coverage.mjs
 */
import { openSite } from './site.mjs';
import { pairsMissing, planOf, settingsOf, valueOf } from './plan.mjs';

export function coverage() {
  planOf(9998); // the mended rows are laid first
  const first = new Map();
  for (let row = 0; row < 1000; row += 2) { const plan = planOf(row); for (const n of Object.keys(settingsOf())) if (plan[n] !== undefined) first.set(`${n}=${valueOf(plan, n)}`, true); }
  const values = Object.entries(settingsOf()).flatMap(([n, list]) => [...new Set(/** @type {any[]} */ (list).map(String))].map((v) => `${n}=${v}`));
  const { wanted, apart, missing } = pairsMissing();
  return { values: values.length, late: values.filter((v) => !first.has(v)), pairs: wanted, missing: missing.length, keptApartByThePage: apart };
}

if (process.argv[1]?.endsWith('coverage.mjs')) { await openSite(); const c = coverage(); console.log(JSON.stringify(c, null, 1)); process.exit(c.missing || c.late.length ? 1 : 0); }
