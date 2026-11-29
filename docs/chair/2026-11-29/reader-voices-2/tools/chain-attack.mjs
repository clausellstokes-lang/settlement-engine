// node chain-attack.mjs <plant bundle> <C|V> <out.json> [stride] [offset] : one `anyone` line added to EACH pool in turn (on the
// towns that hold a card of it), and every moved speaker asked of the builder's own chain (re-made in plant.entry.jsx).
import { writeFileSync } from 'node:fs';
const [BUNDLE, CORPUS, OUT, STRIDE = '1', OFFSET = '0'] = process.argv.slice(2);
const E = await import(BUNDLE);
const ANY = { welcoming: { text: 'Planted, welcoming.' }, transactional: { text: 'Planted, transactional.' }, cautious: { text: 'Planted, cautious.' }, dismissive: { text: 'Planted, dismissive.' } };
const ORIG = E.__ORIG_SAID;
const seeds = E.seedsOf(CORPUS).filter((_s, i) => i % Number(STRIDE) === Number(OFFSET));
const agg = { plants: 0, plantsMoving: 0, moved: 0, roots: 0, inChain: 0, kinds: {}, longest: 0, outside: 0, outsideWithLineOnlyUpstream: 0, outsideNoRootOnPage: 0, lineOnlyCards: 0, byPool: {}, list: [] };
let n = 0;
for (const seed of seeds) {
  const json = E.loadRecord(CORPUS, seed);
  E.__setSaid(null);
  const { plan: before } = E.planOf(json);
  const present = new Set(before.cards.filter((c) => !c.silent).flatMap((c) => c.pools));
  // RV2_MODE=remove: instead of adding a line, each line the page PRINTS is removed from its pool in turn (scarcity: the
  // case V-9 (12) made matter, since a speaker now depends on the lines still free)
  const REMOVE = process.env.RV2_MODE === 'remove';
  const jobs = REMOVE
    ? [...before.quotes.values()].filter((q) => !q.liar).map((q) => { const p = Object.keys(ORIG).find((k) => ORIG[k].some((l) => l.id === q.lineId)); return p ? [p, { ...ORIG, [p]: ORIG[p].filter((l) => l.id !== q.lineId) }] : null; }).filter(Boolean)
    : [...present].filter((p) => ORIG[p]).map((p) => [p, { ...ORIG, [p]: [...ORIG[p], { id: `ADDED.${p}`, speaker: ['anyone'], versions: ANY }] }]);
  for (const [p, pools] of jobs) {
    E.__setSaid(pools);
    const { plan: after } = E.planOf(json);
    const r = E.chainByTest(before, after, new Set([p]));
    agg.plants += 1; if (r.moved) agg.plantsMoving += 1;
    agg.moved += r.moved; agg.roots += r.roots; agg.inChain += r.inChain; agg.longest = Math.max(agg.longest, r.longest); agg.lineOnlyCards += r.lineOnly;
    for (const [k, v] of Object.entries(r.kinds)) agg.kinds[k] = (agg.kinds[k] || 0) + v;
    if (r.outside.length) {
      agg.outside += r.outside.length; agg.byPool[p] = (agg.byPool[p] || 0) + r.outside.length;
      for (const o of r.outside) { if (o.lineOnlyUpstream.length) agg.outsideWithLineOnlyUpstream += 1; if (!r.roots) agg.outsideNoRootOnPage += 1; if (agg.list.length < 60) agg.list.push({ seed, plant: p, roots: r.roots, floor: r.floor, ...o }); }
    }
  }
  n += 1; if (n % 100 === 0) console.log(`${new Date().toISOString()} ${n}/${seeds.length} ${JSON.stringify({ plants: agg.plants, moved: agg.moved, outside: agg.outside })}`);
}
E.__setSaid(null);
writeFileSync(OUT, JSON.stringify(agg, null, 1));
const { list, ...head } = agg;
console.log(CORPUS, JSON.stringify(head));
for (const o of list.slice(0, 12)) console.log('   ', JSON.stringify(o).slice(0, 420));
process.exit(0);
