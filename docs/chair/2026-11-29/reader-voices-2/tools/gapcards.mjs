// node gapcards.mjs <plant bundle> : the builder's 30 gap cards (its V6A table at 67aa65f8d): each card's outcome and line at the bundle's tip
import { readFileSync } from 'node:fs';
const [BUNDLE] = process.argv.slice(2);
const E = await import(BUNDLE); E.__setSaid(null);
const rows = readFileSync('/home/user/rv2/out/V6A.67aa65f8d.md', 'utf8').split('\n').map((l) => l.match(/^\| (C|V) \| (dp-[a-z]+-\d+) \| (\S+:[^|]+?) \| (institution\.inn-ordinary|crisis\.seat) \|/)).filter(Boolean);
const tally = {};
for (const [, corpus, seed, k, pool] of rows) {
  const { plan } = E.planOf(E.loadRecord(corpus, seed));
  const q = plan.quotes.get(k.trim()); const o = plan.outcome.get(k.trim());
  const key = `${corpus} ${pool} ${o}${q ? ` ${q.lineId} "${q.text}"` : ''}`;
  tally[key] = (tally[key] || 0) + 1;
  if (o !== 'quote') console.log(`   ${corpus} ${seed} ${k.trim()}: ${o}`);
}
for (const [k, n] of Object.entries(tally).sort()) console.log(n, k);
process.exit(0);
