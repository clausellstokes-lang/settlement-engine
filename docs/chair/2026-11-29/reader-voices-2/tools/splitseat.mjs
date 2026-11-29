// node splitseat.mjs <plant bundle> : on C and V, the towns whose ruling power holds the seat OF another named power (the
// plan's seatName is not the label of the card that carries a seat-* state): what the seat's OWN card is, and what it prints.
const [BUNDLE] = process.argv.slice(2);
const E = await import(BUNDLE);
E.__setSaid(null);
const str = (v) => (typeof v === 'string' ? v.trim() : '');
for (const corpus of ['C', 'V']) {
  const res = { towns: 0, noSeat: 0, split: 0, seatCardMissing: 0, seatCardStates: {}, seatCardQuoted: 0, byLine: {}, signerOfSeat: 0, rulerCardQuoted: 0, rulerSignerOfSeat: 0, list: [] };
  for (const seed of E.seedsOf(corpus)) {
    const { s, plan } = E.planOf(E.loadRecord(corpus, seed));
    const ctx = plan.cards.context || {};
    res.towns += 1;
    if (!ctx.seatName) { res.noSeat += 1; continue; }
    const rulerCard = plan.cards.find((c) => c.kind === 'power' && /^seat-/.test(c.state));
    const seatCard = plan.cards.find((c) => c.kind === 'power' && c.label === ctx.seatName);
    if (rulerCard && rulerCard.label === ctx.seatName) continue;
    res.split += 1;
    if (!seatCard) { res.seatCardMissing += 1; }
    const row = { seed, town: s.name, tier: s.tier, seat: ctx.seatName, ruler: rulerCard ? rulerCard.label : null, rulerState: rulerCard?.state || null };
    if (seatCard) {
      const k = `power:${seatCard.id}`; const q = plan.quotes.get(k);
      res.seatCardStates[`${seatCard.state}${seatCard.silent ? ' silent ' + seatCard.silent : ''}`] = (res.seatCardStates[`${seatCard.state}${seatCard.silent ? ' silent ' + seatCard.silent : ''}`] || 0) + 1;
      row.seatCardState = seatCard.state; row.seatCardOutcome = plan.outcome.get(k);
      if (q) { res.seatCardQuoted += 1; res.byLine[`${q.lineId} "${q.text}"`] = (res.byLine[`${q.lineId} "${q.text}"`] || 0) + 1; const of = ctx.seatMembers.has(q.speaker.id); if (of) res.signerOfSeat += 1; row.seatQuote = `"${q.text}" — ${q.speaker.name}${of ? ' (OF THE SEAT)' : ''} [${q.lineId}]`; }
    }
    if (rulerCard) { const q = plan.quotes.get(`power:${rulerCard.id}`); if (q) { res.rulerCardQuoted += 1; const of = ctx.seatMembers.has(q.speaker.id); if (of) res.rulerSignerOfSeat += 1; row.rulerQuote = `"${q.text}" — ${q.speaker.name}${of ? ' (of the seat)' : ''} [${q.lineId}]`; } }
    res.list.push(row);
  }
  const { list, ...head } = res;
  console.log(corpus, JSON.stringify(head, null, 1));
  for (const r of list.filter((x) => x.seatQuote).slice(0, 40)) console.log(`  ${corpus} ${r.seed} ${r.town} (${r.tier}) seat ${r.seat} | ruler ${r.ruler} [${r.rulerState}] | seat's card ${r.seatCardState}: ${r.seatQuote}`);
  console.log(`  ... split towns by size: ${JSON.stringify(list.reduce((a, r) => { a[r.tier] = (a[r.tier] || 0) + 1; return a; }, {}))}`);
}
process.exit(0);
