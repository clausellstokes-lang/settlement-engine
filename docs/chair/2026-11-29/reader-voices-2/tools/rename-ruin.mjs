// node rename-ruin.mjs <bundle> <corpus>
// (1) THE RULING POWER RENAMED by the product's own writer (domain/factionRename.js :: applyFactionRenameToSettlement) on
//     every saved record: what moves on the owner's page, on the renamed power's own card and on the others.
// (2) THE RUIN PLANT: every house that speaks (a quoted house card, a quoted person card's house, the liar's house) marked
//     ruined two ways: is any ruined house quoted, does any person card speak by it, does a liar speak for it.
const [BUNDLE, CORPUS] = process.argv.slice(2);
const E = await import(BUNDLE);
const str = (v) => (typeof v === 'string' ? v.trim() : '');
const ck = (c) => `${c.kind}:${c.id}`;
const NEW = 'The Copper Table';
const R = { towns: 0, renamed: 0, townsMoved: 0, ownMoved: 0, otherTowns: 0, otherCards: 0, otherSpeaks: 0, otherSpeaker: 0, otherLine: 0, nameInWords: 0, oldNameLeft: 0, ex: [], liarMoved: 0, quotesBefore: 0, quotesAfter: 0 };
const U = { towns: 0, houses: 0, quotedRuined: [0, 0], personByRuined: [0, 0], liarOfRuined: [0, 0], keepersElsewhere: [0, 0], quotesBefore: 0, quotesAfter: [0, 0], cardsOfRuined: [0, 0], ex: [] };
for (const seed of E.seedsOf(CORPUS)) {
  const json = E.loadRecord(CORPUS, seed);
  E.__setSaid(null);
  const { s, plan: before } = E.planOf(json);
  // ── (1) the rename ──
  R.towns += 1;
  const seat = before.cards.context.seatName;
  if (seat) {
    const t = JSON.parse(json);
    const r = E.applyFactionRenameToSettlement(t, seat, NEW);
    if (r.changed) {
      R.renamed += 1;
      const after = E.VP.voicePlanOf(t, { audience: 'owner' });
      const oldKey = ck(before.cards.find((c) => c.kind === 'power' && c.power === seat) || { kind: 'power', id: '?' });
      const newKey = ck(after.cards.find((c) => c.kind === 'power' && c.power === NEW) || { kind: 'power', id: '?' });
      const map = (k) => (k === oldKey ? newKey : k);
      const qa = after.quotes; let any = false; let other = 0;
      R.quotesBefore += before.quotes.size; R.quotesAfter += after.quotes.size;
      const keys = new Set([...[...before.quotes.keys()].map(map), ...qa.keys()]);
      const bq = new Map([...before.quotes].map(([k, q]) => [map(k), q]));
      for (const k of keys) {
        const x = bq.get(k); const y = qa.get(k);
        const same = x && y && x.speaker.id === y.speaker.id && x.lineId === y.lineId;
        if (same) { if (x.text !== y.text) { R.nameInWords += 1; if (y.text.includes(seat)) R.oldNameLeft += 1; } continue; }
        any = true;
        if (k === newKey) R.ownMoved += 1;
        else { other += 1; R.otherCards += 1; if (!x || !y) R.otherSpeaks += 1; else if (x.speaker.id !== y.speaker.id) R.otherSpeaker += 1; else R.otherLine += 1; if (R.ex.length < 6) R.ex.push({ seed, k, was: x ? `"${x.text}" — ${x.speaker.name}` : '(silent)', now: y ? `"${y.text}" — ${y.speaker.name}` : '(silent)' }); }
        if ((x && x.liar) || (y && y.liar)) R.liarMoved += 1;
      }
      for (const q of qa.values()) if (q.text.includes(seat) && !NEW.includes(seat)) R.oldNameLeft += 0;
      if (any) R.townsMoved += 1;
      if (other) R.otherTowns += 1;
    }
  }
  // ── (2) the ruin plant ──
  const houses = new Set();
  for (const c of before.cards) {
    const q = before.quotes.get(ck(c)); if (!q) continue;
    if ((c.kind === 'institution' || c.kind === 'person') && c.house) houses.add(str(c.house));
    if (q.liar) houses.add(str(E.cardHouseOf(s.npcs.find((n) => str(n.id) === q.speaker.id)) || ''));
  }
  houses.delete('');
  if (houses.size) {
    U.towns += 1; U.houses += houses.size; U.quotesBefore += before.quotes.size;
    const ways = [(i) => ({ ...i, _worldPulseInactive: true, status: 'ruined' }), (i) => ({ ...i, status: 'removed' })];
    ways.forEach((ruin, w) => {
      const t = JSON.parse(json);
      t.institutions = t.institutions.map((i) => (houses.has(str(i.name)) ? ruin(i) : i));
      const after = E.VP.voicePlanOf(t, { audience: 'owner' });
      U.quotesAfter[w] += after.quotes.size;
      for (const c of after.cards) {
        if (c.kind === 'institution' && houses.has(str(c.house))) U.cardsOfRuined[w] += 1;
        const q = after.quotes.get(ck(c)); if (!q) continue;
        if (c.kind === 'institution' && houses.has(str(c.house))) { U.quotedRuined[w] += 1; if (U.ex.length < 5) U.ex.push({ seed, w, k: ck(c), text: q.text }); }
        if (c.kind === 'person' && houses.has(str(c.house || ''))) U.personByRuined[w] += 1;
        const who = t.npcs.find((n) => str(n.id) === q.speaker.id);
        if (q.liar && houses.has(str(E.cardHouseOf(who) || ''))) U.liarOfRuined[w] += 1;
        if (!q.liar && c.kind !== 'institution' && c.kind !== 'person' && houses.has(str(E.cardHouseOf(who) || ''))) U.keepersElsewhere[w] += 1;
      }
    });
  }
}
console.log(`${CORPUS} RENAME of the ruling power (the product's writer): towns ${R.towns}, renamed ${R.renamed}; towns whose page moves ${R.townsMoved}; the renamed power's own card moved in ${R.ownMoved}; ANOTHER card moved in ${R.otherTowns} towns (${R.otherCards} cards: speaks ${R.otherSpeaks}, speaker ${R.otherSpeaker}, line ${R.otherLine}); liar quotes moved ${R.liarMoved}; quotes whose words change only by the name they print ${R.nameInWords}, of which the OLD name still printed ${R.oldNameLeft}; quotes before ${R.quotesBefore}, after ${R.quotesAfter}`);
for (const e of R.ex) console.log('   ', JSON.stringify(e));
console.log(`${CORPUS} RUIN PLANT: towns ${U.towns}, speaking houses ruined ${U.houses}, quotes before ${U.quotesBefore}; [by the world pulse's stamp | by a closed status alone]: quotes after ${U.quotesAfter.join(' | ')}; cards of a ruined house ${U.cardsOfRuined.join(' | ')}; a ruined house quoted ${U.quotedRuined.join(' | ')}; a person's own card speaking by a ruined house ${U.personByRuined.join(' | ')}; a liar speaking for a ruined house ${U.liarOfRuined.join(' | ')}; (lawful) a ruined house's person quoted on a crisis, power, rite or tension card ${U.keepersElsewhere.join(' | ')}`);
for (const e of U.ex) console.log('   ', JSON.stringify(e));
process.exit(0);
