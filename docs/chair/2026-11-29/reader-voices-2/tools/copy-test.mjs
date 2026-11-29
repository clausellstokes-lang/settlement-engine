// node copy-test.mjs <plant bundle> : THE BUILDER's OWN TEST (i) OF V-6-b ("a COPY of every line under a new id moves no 'speaks'
// and no speaker"), its own edit and its own comparison, asked of every town of C and V instead of its twelve.
const [BUNDLE] = process.argv.slice(2);
const E = await import(BUNDLE);
const ORIG = E.__ORIG_SAID;
const COPY = Object.fromEntries(Object.entries(ORIG).map(([k, rows]) => [k, [...rows, ...rows.map((l) => ({ ...structuredClone(l), id: `COPY.${l.id}` }))]]));
const won = (o) => (o === 'not-drawn' || o === 'capped' || o.startsWith('silent:') || o === 'no-speaker' ? o : 'won');
for (const corpus of ['C', 'V']) {
  const res = { towns: 0, fail: 0, failOutcome: 0, failSpeakers: 0, speakersMoved: 0, list: [] };
  for (const seed of E.seedsOf(corpus)) {
    const json = E.loadRecord(corpus, seed);
    E.__setSaid(null); const { s, plan } = E.planOf(json);
    E.__setSaid(COPY); const { plan: after } = E.planOf(json);
    res.towns += 1;
    const sameOutcome = JSON.stringify([...after.outcome].map(([k, o]) => [k, won(o)])) === JSON.stringify([...plan.outcome].map(([k, o]) => [k, won(o)]));
    const sameSpeakers = JSON.stringify([...after.speakers]) === JSON.stringify([...plan.speakers]);
    if (!sameOutcome) res.failOutcome += 1; if (!sameSpeakers) res.failSpeakers += 1;
    if (!sameOutcome || !sameSpeakers) {
      res.fail += 1;
      const ks = new Set([...plan.speakers.keys(), ...after.speakers.keys()]); const moved = [...ks].filter((k) => plan.speakers.get(k) !== after.speakers.get(k)); res.speakersMoved += moved.length;
      if (res.list.length < 8) res.list.push(`${corpus} ${seed} ${s.name}: ${moved.map((k) => `${k} [${plan.outcome.get(k)} -> ${after.outcome.get(k)}] ${after.quotes.get(k) ? `"${after.quotes.get(k).text}" (${after.quotes.get(k).lineId})` : ''}`).join('; ')}`);
    }
  }
  const { list, ...head } = res;
  console.log(corpus, JSON.stringify(head));
  for (const l of list) console.log('    ', l.slice(0, 420));
}
E.__setSaid(null);
process.exit(0);
