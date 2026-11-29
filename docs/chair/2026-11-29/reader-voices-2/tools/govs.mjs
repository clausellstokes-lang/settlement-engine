// node govs.mjs <plant bundle of a tip that holds V-9 (2)> : the seat card's `governments` on C and V: the sets, the mixed ones
// (a table id beside a not-table id), and every table version printed, with the set it rests on.
const [BUNDLE] = process.argv.slice(2);
const E = await import(BUNDLE);
E.__setSaid(null);
const TABLE = new Set(E.CW.TABLE_GOVERNMENTS); const NOT = new Set(E.CW.NOT_TABLE_GOVERNMENTS);
const AT = new Set(['Round the table, we talk it through until all agree.', 'Agreeing takes a long evening, but it saves a quarrel later.', "We don't always agree, but we never say so outside.", 'We argue, then we decide.', 'Too many meetings, not enough sleep.']);
for (const corpus of ['C', 'V']) {
  const sets = {}; const res = { towns: 0, seatCards: 0, none: 0, mixed: 0, onNeither: 0, tablePrinted: 0, tablePrintedOnMixed: 0, uncatalogued: 0 }; const ex = []; const prints = {};
  for (const seed of E.seedsOf(corpus)) {
    const { s, plan } = E.planOf(E.loadRecord(corpus, seed));
    res.towns += 1;
    const seat = plan.cards.find((c) => c.kind === 'power' && /^seat-/.test(c.state));
    if (!seat) continue;
    res.seatCards += 1;
    const g = seat.governments || [];
    const key = g.join('+') || '(none)';
    sets[key] = (sets[key] || 0) + 1;
    if (!g.length) res.none += 1;
    const govHouses = (s.institutions || []).filter((i) => i && i.category === 'Government');
    if (govHouses.some((i) => !i.catalogId)) res.uncatalogued += 1;
    const mixed = g.some((x) => TABLE.has(x)) && g.some((x) => NOT.has(x));
    if (mixed) res.mixed += 1;
    if (g.some((x) => !TABLE.has(x) && !NOT.has(x))) res.onNeither += 1;
    const q = plan.quotes.get(`power:${seat.id}`);
    if (q && AT.has(q.text)) {
      res.tablePrinted += 1; prints[`${q.lineId} on ${key}`] = (prints[`${q.lineId} on ${key}`] || 0) + 1;
      if (mixed) { res.tablePrintedOnMixed += 1; ex.push(`${corpus} ${seed} ${s.name}: seat ${plan.cards.context.seatName}; card ${seat.label} [${seat.state}]; governments ${key}: "${q.text}" — ${q.speaker.name}, ${q.speaker.role}`); }
    }
  }
  console.log(corpus, JSON.stringify(res));
  console.log('   sets:', JSON.stringify(Object.entries(sets).sort((a, b) => b[1] - a[1])));
  console.log('   table versions printed:', JSON.stringify(prints));
  for (const e of ex.slice(0, 12)) console.log('    ', e);
}
process.exit(0);
