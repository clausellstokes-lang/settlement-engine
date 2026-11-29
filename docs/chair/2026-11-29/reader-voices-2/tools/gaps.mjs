// node gaps.mjs <bundle> <corpus>  : V-6-a AS THE CHAIR WORDED IT, counted by me: every tried card at the tip whose FIRST person
// of its own line-blind order (lawful, not excluded, unspent at the card's turn) could say none of its lines: both the cards
// that passed to a later person (the builder's list) AND the cards left with no speaker at all (not in the builder's list).
const [BUNDLE, CORPUS] = process.argv.slice(2);
const E = await import(BUNDLE);
const ORIG = E.__ORIG_SAID;
const str = (v) => (typeof v === 'string' ? v.trim() : '');
const ck = (c) => `${c.kind}:${c.id}`;
const stageOf = (card, npc, tier0, ctx, facts) => {
  const temper = E.VP.temperOf(npc); let best = 0; let refused = '';
  for (const l of card.pools.flatMap((p) => ORIG[p] || [])) {
    if (!E.VP.speakerAdmits(l.speaker || [], npc, card, ctx, tier0)) continue;
    best = Math.max(best, 1);
    const v = l.versions[temper];
    if (l.ineligible || v.ineligible) continue;
    if (!E.CW.cardAdmits(v, card)) { if (best < 2) { best = 2; refused = [...(v.card || []), ...(v.cardNot || []).map((w) => `not ${w}`), ...(v.power || [])].join(' | '); } continue; }
    const text = E.VP.filled(v.text, card.fill);
    if (text === null) { best = Math.max(best, 3); continue; }
    const verdict = E.FV.declarationAdmits(E.FV.declarationOf({ id: l.id, text, needs: v.needs || [], excludes: v.excludes || [], crisis: v.crisis || [] }), facts);
    if (verdict.admitted) return { stage: 'could', refused: '' };
    if (best < 4) { best = 4; refused = (verdict.refused || []).join(' | '); }
  }
  return { stage: ['no line takes this mouth', 'no eligible version', 'a card word refuses', 'a slot is empty', 'the record refuses a need'][best], refused };
};
const rows = [];
for (const seed of E.seedsOf(CORPUS)) {
  E.__setSaid(null);
  const { s, plan } = E.planOf(E.loadRecord(CORPUS, seed));
  const facts = E.factsOf(s); const ctx = plan.cards.context; const identity = E.VP.pickKeyOf(s);
  const { seq, liarKey, liarId } = E.sequenceOf(s, plan);
  const spent = new Set(liarId ? [liarId] : []); const heard = new Map();
  const cards = new Map(plan.cards.map((c) => [ck(c), c]));
  const npcs = new Map(s.npcs.map((n) => [str(n.id), n]));
  for (const k of seq) {
    const c = cards.get(k); const o = plan.outcome.get(k);
    if (k !== liarKey && o !== 'capped' && o !== 'quote:floor') {
      const ha = heard.get(c.tab) || new Set();
      const order = []; const seen = new Set();
      c.tiers.forEach((people, t) => {
        E.rankRendezvous(people.filter((n) => E.CO.isLawfulSpeaker(n)), `${identity}::voices.who::${c.kind}:${c.id}`, (n) => str(n.id)).forEach((n, r) => {
          const id = str(n.id); if (seen.has(id) || c.exclude.has(id) || spent.has(id)) return; seen.add(id);
          order.push({ n, key: [t, Number(ha.has(E.VP.temperOf(n))), r] });
        });
      });
      order.sort((a, b) => (a.key[0] - b.key[0]) || (a.key[1] - b.key[1]) || (a.key[2] - b.key[2]));
      if (order.length) {
        const first = order[0]; const sp = plan.speakers.get(k) || '';
        if (str(first.n.id) !== sp) {
          const st = stageOf(c, first.n, first.key[0] === 0, ctx, facts);
          rows.push({ seed, k, pool: c.pools.join('+'), outcome: o, firstTier: first.key[0], temper: E.VP.temperOf(first.n), stage: st.stage, refused: st.refused, drawn: sp || '(NO SPEAKER: the card is silent)', label: c.label, catalogId: c.catalogId, others: order.length - 1 });
        }
      }
    }
    const id = plan.speakers.get(k);
    if (id) { spent.add(id); if (!heard.has(c.tab)) heard.set(c.tab, new Set()); heard.get(c.tab).add(E.VP.temperOf(npcs.get(id) || {})); }
  }
}
const passed = rows.filter((r) => !r.drawn.startsWith('(NO')); const silent = rows.filter((r) => r.drawn.startsWith('(NO'));
console.log(`${CORPUS}: cards whose first person of their own order could say nothing: ${rows.length} = passed to a later person ${passed.length} + LEFT SILENT (no-speaker) ${silent.length}`);
const tab = (list) => { const m = {}; for (const r of list) { const key = `${r.pool} | ${r.temper} | ${r.stage}${r.refused ? ` (${r.refused})` : ''}`; m[key] = (m[key] || 0) + 1; } return Object.entries(m).sort((a, b) => b[1] - a[1]); };
console.log(' PASSED, by pool | first person\'s temper | why:'); for (const [k, n] of tab(passed)) console.log(`   ${n}\t${k}`);
console.log(' LEFT SILENT, by pool | first person\'s temper | why:'); for (const [k, n] of tab(silent)) console.log(`   ${n}\t${k}`);
console.log(' examples of LEFT SILENT:'); for (const r of silent.slice(0, Number(process.env.RV2_ALL ? 9999 : 10))) console.log('   ', JSON.stringify(r));
process.exit(0);
