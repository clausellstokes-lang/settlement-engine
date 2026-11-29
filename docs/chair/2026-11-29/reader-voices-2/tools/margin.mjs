// node margin.mjs <bundle> <corpus>  : for every honest quote at the tip, how many lines its signer could say on the card
// (my re-derivation), and how many of those an earlier card of the page had already taken. The margin to `no-line`.
const [BUNDLE, CORPUS] = process.argv.slice(2);
const E = await import(BUNDLE);
const ORIG = E.__ORIG_SAID;
const str = (v) => (typeof v === 'string' ? v.trim() : '');
const hist = new Map(); const tight = []; let quotes = 0; let noLine = 0;
const sayable = (card, npc, tier0, ctx, facts) => {
  const temper = E.VP.temperOf(npc);
  return card.pools.flatMap((p) => ORIG[p] || []).filter((l) => {
    if (!E.VP.speakerAdmits(l.speaker || [], npc, card, ctx, tier0)) return false;
    const v = l.versions[temper];
    if (l.ineligible || v.ineligible || !E.CW.cardAdmits(v, card)) return false;
    const text = E.VP.filled(v.text, card.fill);
    if (text === null) return false;
    return E.FV.declarationAdmits(E.FV.declarationOf({ id: l.id, text, needs: v.needs || [], excludes: v.excludes || [], crisis: v.crisis || [] }), facts).admitted;
  }).map((l) => l.id);
};
for (const seed of E.seedsOf(CORPUS)) {
  E.__setSaid(null);
  const { s, plan } = E.planOf(E.loadRecord(CORPUS, seed));
  const facts = E.factsOf(s); const ctx = plan.cards.context;
  const npcs = new Map(s.npcs.map((n) => [str(n.id), n]));
  const taken = new Set();
  for (const [, o] of plan.outcome) if (o === 'no-line') noLine += 1;
  for (const k of plan.order) {
    const q = plan.quotes.get(k); if (!q) continue;
    if (q.liar) continue;
    const card = plan.cards.find((c) => `${c.kind}:${c.id}` === k);
    const npc = npcs.get(q.speaker.id);
    const tier0 = card.tiers[0].some((n) => str(n.id) === q.speaker.id);
    const can = sayable(card, npc, tier0, ctx, facts);
    const left = can.filter((id) => !taken.has(id));
    quotes += 1;
    const key = `${Math.min(can.length, 9)}/${Math.min(left.length, 9)}`;
    hist.set(key, (hist.get(key) || 0) + 1);
    if (left.length <= 1 || can.length <= 2) tight.push({ seed, k, pools: card.pools, can: can.length, left: left.length, taken: can.filter((id) => taken.has(id)), line: q.lineId, temper: q.speaker.temper, label: card.label, catalogId: card.catalogId, kind: card.kind, sayable: can });
    if (!can.includes(q.lineId)) console.log('MISMATCH: the printed line is not one I say the signer could say', seed, k, q.lineId);
    taken.add(q.lineId);
  }
}
console.log(`${CORPUS}: honest quotes ${quotes}; no-line ${noLine}`);
const rows = [...hist].sort();
console.log('could say / still free at the draw -> quotes:', rows.map(([k, n]) => `${k}:${n}`).join('  '));
const one = tight.filter((t) => t.left === 1);
console.log(`quotes whose signer had exactly ONE free line at the draw: ${one.length}; of which an earlier card had taken one or more of what they could say: ${one.filter((t) => t.taken.length).length}`);
for (const t of one.filter((x) => x.taken.length).slice(0, 12)) console.log('  ', JSON.stringify(t));
// LOWCAN: signers who could say at most two lines in a pool the builder's frozen table calls wide
const low = tight.concat([]).filter((t) => !/^crisis\./.test(t.pools.join('+')));
for (const t of low) console.log('  LOW', JSON.stringify(t));
const byPool = {}; for (const t of one) { const p = t.pools.join('+'); byPool[p] = (byPool[p] || 0) + 1; }
console.log('one free line, by pool:', JSON.stringify(Object.fromEntries(Object.entries(byPool).sort((a, b) => b[1] - a[1]).slice(0, 14))));
process.exit(0);
