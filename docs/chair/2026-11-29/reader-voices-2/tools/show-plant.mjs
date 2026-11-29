// node show-plant.mjs <bundle> <corpus> <pool> <seed...>  : one planted line in <pool>; the plan before and after, and my rows
const [BUNDLE, CORPUS, POOL, ...SEEDS] = process.argv.slice(2);
const E = await import(BUNDLE);
const ANY = { welcoming: { text: 'Planted, welcoming.' }, transactional: { text: 'Planted, transactional.' }, cautious: { text: 'Planted, cautious.' }, dismissive: { text: 'Planted, dismissive.' } };
const ORIG = E.__ORIG_SAID;
for (const seed of SEEDS) {
  const json = E.loadRecord(CORPUS, seed);
  E.__setSaid(null);
  const { s, plan: before } = E.planOf(json);
  E.__setSaid({ ...ORIG, [POOL]: [...ORIG[POOL], { id: `ADDED.${POOL}`, speaker: ['anyone'], versions: ANY }] });
  const { plan: after } = E.planOf(json);
  E.__setSaid(null);
  console.log(`== ${CORPUS} ${seed} (${s.tier}) ${s.name}; lawful people ${s.npcs.filter((n) => E.CO.isLawfulSpeaker(n)).length}; seat ${before.cards.context.seatName}`);
  const show = (p) => [...p.outcome].filter(([, o]) => o !== 'not-drawn' && !o.startsWith('silent')).map(([k, o]) => { const q = p.quotes.get(k); return `   ${k} [${o}] ${p.speakers.get(k) || '-'}${q ? ` "${q.text}" (${q.lineId}, ${q.speaker.temper})` : ''}`; }).join('\n');
  console.log('  BEFORE\n' + show(before)); console.log('  AFTER\n' + show(after));
  for (const r of E.classify(s, before, after, new Set([POOL]))) console.log('  ROW', JSON.stringify(r));
}
process.exit(0);
