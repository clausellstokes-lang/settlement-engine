// node nobody.mjs <bundle> <corpus> : every quote printed on the card of a power the record calls "no one body" (V-4 (J)), at the tip
const [BUNDLE, CORPUS] = process.argv.slice(2);
const E = await import(BUNDLE);
const by = new Map(); let cards = 0; let quoted = 0; const ex = [];
for (const seed of E.seedsOf(CORPUS)) {
  E.__setSaid(null);
  const { s, plan } = E.planOf(E.loadRecord(CORPUS, seed));
  for (const c of plan.cards) {
    if (c.kind !== 'power' || c.body !== false) continue;
    cards += 1;
    const q = plan.quotes.get(`power:${c.id}`); if (!q) continue;
    quoted += 1;
    const key = `${q.lineId} ${q.speaker.temper}: "${q.text}"`;
    by.set(key, (by.get(key) || 0) + 1);
    ex.push(`${seed} ${c.label}: "${q.text}" — ${q.speaker.name}, ${q.speaker.role}`);
  }
}
console.log(`${CORPUS}: power cards the record calls no one body: ${cards}; quoted: ${quoted}`);
for (const [k, n] of [...by].sort((a, b) => b[1] - a[1])) console.log(`  ${n}\t${k}`);
console.log(ex.slice(0, 40).join('\n'));
process.exit(0);
