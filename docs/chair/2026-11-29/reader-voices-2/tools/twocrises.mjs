// node twocrises.mjs <plans bundle> <n per size> [pairs...]  : towns born under TWO crises that share one pool of lines
// (the generator's own config: selectedStresses), planned at the tip: is any card `no-line` (a speaker spent, nothing printed)?
import { readFileSync } from 'node:fs';
const [BUNDLE, N = '40', ...PAIRS] = process.argv.slice(2);
const E = await import(BUNDLE);
const TREE = process.env.TREE || '23c6d4d15'; const M = E.TREES[TREE]; const B = E.BIRTH; console.log('tree', TREE);
await B.loadGenerationLawPayloads();
const V = JSON.parse(readFileSync('/home/user/rv2/plan-V.json', 'utf8'));
const cfgOf = {}; for (const r of V) cfgOf[r.size] ||= r.config;
const pairs = PAIRS.length ? PAIRS.map((p) => p.split('+')) : [['insurgency', 'slave_revolt'], ['succession_void', 'politically_fractured'], ['wartime', 'occupied']];
const str = (v) => (typeof v === 'string' ? v.trim() : '');
for (const pair of pairs) {
  let towns = 0; let both = 0; let noLine = 0; const hits = []; let errors = 0; let quotes2 = 0;
  for (const size of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) {
    for (let i = 0; i < Number(N); i++) {
      // RV2_SET=builder: the builder's own set as its test births it (seed dp-two-<size>-<i>, the tier and the two stresses alone)
      const BUILDER = process.env.RV2_SET === 'builder';
      const seed = BUILDER ? `dp-two-${size}-${i}` : `rv2-two-${pair.join('-')}-${size}-${i}`;
      try {
        let s = B.generateSettlementPipeline(B.birthConfig(BUILDER ? { settType: size, selectedStresses: pair, selectedStressesRandom: false } : { ...cfgOf[size], selectedStresses: pair, selectedStressesRandom: false }), null, { seed, customContent: {} });
        s = B.withPublicProse(s, B.composePublicProse(s));
        towns += 1;
        const plan = M.VP.voicePlanOf(s, { audience: 'owner' });
        const cc = plan.cards.filter((c) => c.kind === 'crisis');
        if (cc.length >= 2 && new Set(cc.flatMap((c) => c.pools)).size < cc.length) both += 1;
        const q2 = cc.filter((c) => plan.quotes.has(`crisis:${c.id}`)).length; if (q2 >= 2) quotes2 += 1;
        for (const [k, o] of plan.outcome) if (o === 'no-line') {
          noLine += 1;
          const card = plan.cards.find((c) => `${c.kind}:${c.id}` === k);
          const sp = plan.speakers.get(k); const npc = s.npcs.find((n) => str(n.id) === sp);
          hits.push({ seed, size, name: s.name, k, pools: card.pools, spent: `${npc?.name}, ${npc?.title || npc?.role} (${M.VP.temperOf(npc)})`, crises: cc.map((c) => `${c.id}=${plan.outcome.get(`crisis:${c.id}`)}:${plan.quotes.get(`crisis:${c.id}`)?.lineId || '-'}`), tabCount: [...plan.quotes.values()].filter((q) => q.tab === card.tab).length });
        }
      } catch (e) { errors += 1; if (errors < 3) console.log('ERR', seed, String(e).slice(0, 200)); }
    }
  }
  console.log(`${pair.join(' + ')}: towns ${towns} (errors ${errors}); two crisis cards on one pool ${both}; both crisis cards quoted ${quotes2}; cards no-line ${noLine}`);
  for (const h of hits.slice(0, 6)) console.log('   ', JSON.stringify(h));
}
process.exit(0);
