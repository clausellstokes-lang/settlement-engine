// node seat9.mjs <plant bundle> : where SAID.power.seat-secure.9 prints, by the seat's power and the seat house's catalogue id
const [BUNDLE] = process.argv.slice(2);
const E = await import(BUNDLE);
for (const corpus of ['C', 'V']) {
  const by = {}; let tot = 0; const ex = [];
  for (const seed of E.seedsOf(corpus)) {
    E.__setSaid(null);
    const { s, plan } = E.planOf(E.loadRecord(corpus, seed));
    for (const [k, q] of plan.quotes) {
      if (q.lineId !== 'SAID.power.seat-secure.9') continue;
      tot += 1;
      const card = plan.cards.find((c) => `${c.kind}:${c.id}` === k);
      const gov = (s.institutions || []).filter((i) => i.category === 'Government').map((i) => i.catalogId || i.name).join('+');
      const key = `${card.label} [${gov}]`; by[key] = (by[key] || 0) + 1;
      if (/steward|headman|governor|royal|appointee|reeve/i.test(`${card.label} ${gov}`)) ex.push(`${seed}: ${card.label} [${gov}] "${q.text}" — ${q.speaker.name}, ${q.speaker.role}`);
    }
  }
  console.log(`${corpus}: seat-secure.9 prints ${tot}:`, JSON.stringify(Object.fromEntries(Object.entries(by).sort((a, b) => b[1] - a[1]))));
  for (const x of ex) console.log('   ONE-MAN SEAT?', x);
}
process.exit(0);
