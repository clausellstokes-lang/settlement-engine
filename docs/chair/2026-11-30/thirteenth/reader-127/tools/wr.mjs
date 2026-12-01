// node wr.mjs <tree> : the writer-reach walker's own measure on TREE; every LIT/other identity whose live reach differs from the
// frozen surfaceReach (the walker stops at the first; this lists all), plus identities missing on either side
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const TREE = process.argv[2]; const NAME = process.argv[3];
process.chdir(TREE);
const { measure, BASELINE_PATH } = await import(join(TREE, 'scripts/check-writer-reach.mjs'));
const { formatReach } = await import(join(TREE, 'scripts/lib/writer-reach-scan.mjs'));
const baseline = JSON.parse(readFileSync(join(TREE, BASELINE_PATH), 'utf8'));
const live = await measure({ root: TREE });
const frozen = baseline.surfaceReach; const out = { tree: NAME, verdicts: live.verdicts.size, frozen: Object.keys(frozen).length, differ: [], missingFrozen: [], extraFrozen: [] };
const seen = new Set();
for (const row of live.verdicts.values()) {
  seen.add(row.identity);
  if (row.verdict === 'THIN') continue;
  const f = formatReach(row.reach);
  if (!(row.identity in frozen)) out.missingFrozen.push(`${row.identity} (${row.verdict}) live ${f}`);
  else if (frozen[row.identity] !== f) out.differ.push(`${row.identity} (${row.verdict}): frozen ${frozen[row.identity]} | live ${f}`);
}
for (const k of Object.keys(frozen)) if (!seen.has(k)) out.extraFrozen.push(k);
writeFileSync(`/home/user/scratch/t22/wr-${NAME}.json`, JSON.stringify(out, null, 1));
console.log(JSON.stringify({ ...out, differ: out.differ.length, missingFrozen: out.missingFrozen.length, extraFrozen: out.extraFrozen.length }));
for (const d of out.differ) console.log('  DIFF', d);
for (const d of out.missingFrozen.slice(0, 10)) console.log('  NOT FROZEN', d);
for (const d of out.extraFrozen.slice(0, 10)) console.log('  FROZEN ONLY', d);
process.exit(0);
