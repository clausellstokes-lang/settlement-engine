// node town.mjs <plant bundle> <C|V> <seed> [kind] : one town's cards of a kind (state, pools, outcome, speaker, quote) at the bundle's source
const [BUNDLE, CORPUS, SEED, KIND = 'power'] = process.argv.slice(2);
const E = await import(BUNDLE);
E.__setSaid(null);
const { s, plan } = E.planOf(E.loadRecord(CORPUS, SEED));
const ctx = plan.cards.context || {};
console.log(`${s.name} (${s.tier}) seat: ${ctx.seatName}; seat members ${ctx.seatMembers?.size}; government: ${JSON.stringify((s.institutions || []).filter((i) => /government/i.test(i.category || '')).map((i) => i.name))}`);
for (const c of plan.cards) {
  if (KIND !== 'all' && c.kind !== KIND) continue;
  const k = `${c.kind}:${c.id}`; const q = plan.quotes.get(k);
  console.log(`${k} | label ${c.label} | state ${c.state} | pools ${c.pools} | weight ${c.weight} | silent ${c.silent || '-'} | outcome ${plan.outcome.get(k)} | tiers ${c.tiers.map((t) => t.length)}`);
  if (q) console.log(`     "${q.text}" — ${q.speaker.name} (${q.lineId}${q.liar ? '; LIAR' : ''})`);
}
process.exit(0);
