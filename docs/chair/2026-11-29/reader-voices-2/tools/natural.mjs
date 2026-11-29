// node natural.mjs <plans bundle> <n per size> <out.json> : fresh births OUTSIDE C and V (seeds rv2n-<size>-<i>, the tier alone
// as C's config), planned at the tip's source: any card `no-line`? and how many towns hold two crises on one pool.
import { writeFileSync } from 'node:fs';
const [BUNDLE, N = '500', OUT] = process.argv.slice(2);
const E = await import(BUNDLE);
const KEY = process.env.RV2_TREE || '23c6d4d15'; const M = E.TREES[KEY]; if (!M) throw new Error('no tree ' + KEY + ' in ' + Object.keys(E.TREES)); const B = E.BIRTH; console.log('PLANNED AT', KEY);
await B.loadGenerationLawPayloads();
const res = { towns: 0, errors: 0, quotes: 0, noLine: 0, noLineTowns: [], twoCrises: 0, twoOnOnePool: 0, liar: 0 };
for (const size of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) {
  for (let i = 0; i < Number(N); i++) {
    const seed = `rv2n-${size}-${i}`;
    try {
      let s = B.generateSettlementPipeline(B.birthConfig({ settType: size }), null, { seed, customContent: {} });
      s = B.withPublicProse(s, B.composePublicProse(s));
      const plan = M.VP.voicePlanOf(s, { audience: 'owner' });
      res.towns += 1; res.quotes += plan.quotes.size;
      if ([...plan.quotes.values()].some((q) => q.liar)) res.liar += 1;
      const cc = plan.cards.filter((c) => c.kind === 'crisis');
      if (cc.length >= 2) { res.twoCrises += 1; if (new Set(cc.flatMap((c) => c.pools)).size < cc.length) res.twoOnOnePool += 1; }
      for (const [k, o] of plan.outcome) if (o === 'no-line') { res.noLine += 1; const c = plan.cards.find((x) => `${x.kind}:${x.id}` === k); res.noLineTowns.push({ seed, name: s.name, k, pools: c.pools, speaker: plan.speakers.get(k), crises: cc.map((x) => x.id) }); }
    } catch (e) { res.errors += 1; }
  }
  console.log(new Date().toISOString(), size, JSON.stringify({ ...res, noLineTowns: res.noLineTowns.length }));
}
writeFileSync(OUT, JSON.stringify(res, null, 1));
process.exit(0);
