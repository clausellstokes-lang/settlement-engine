// node cure-chain.mjs <plant bundle of the tip> <line id> <pool> : the REAL cure as a plant: the tip's pools without the one line
// (before) against the tip's pools (after), every card whose speaker differs classified by my chain checker (V-6-b).
const [BUNDLE, LINE, POOL] = process.argv.slice(2);
const E = await import(BUNDLE);
const ORIG = E.__ORIG_SAID;
if (!ORIG[POOL].some((l) => l.id === LINE)) throw new Error(`${LINE} is not in ${POOL}`);
const minus = { ...ORIG, [POOL]: ORIG[POOL].filter((l) => l.id !== LINE) };
for (const corpus of ['C', 'V']) {
  const a = { towns: 0, townsMoved: 0, speakers: 0, causes: {}, longest: 0, unexplained: [], quotesBefore: 0, quotesAfter: 0, noLineAfter: 0 };
  for (const seed of E.seedsOf(corpus)) {
    const json = E.loadRecord(corpus, seed);
    E.__setSaid(minus); const { s, plan: before } = E.planOf(json);
    E.__setSaid(null); const { plan: after } = E.planOf(json);
    a.towns += 1; a.quotesBefore += before.quotes.size; a.quotesAfter += after.quotes.size;
    for (const o of after.outcome.values()) if (o === 'no-line') a.noLineAfter += 1;
    const rows = E.classify(s, before, after, new Set([POOL]));
    if (rows.length) a.townsMoved += 1;
    a.speakers += rows.length;
    for (const r of rows) { a.causes[r.cause] = (a.causes[r.cause] || 0) + 1; a.longest = Math.max(a.longest, r.depth); if (/UNEXPLAINED|\?|own-later|own-lost/.test(r.cause) && a.unexplained.length < 20) a.unexplained.push({ seed, ...r }); }
  }
  console.log(corpus, LINE, JSON.stringify({ ...a, unexplained: a.unexplained.length }));
  for (const u of a.unexplained) console.log('    ', JSON.stringify(u).slice(0, 300));
}
E.__setSaid(null);
process.exit(0);
