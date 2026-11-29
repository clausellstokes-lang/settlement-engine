// node twoplant.mjs <bundle> <n per size> : the 150 two-crisis births (insurgency + slave revolt) planned at d9fcec972 as it is,
// and with ONE MORE `anyone` line added to crisis.rising (the cure V-9 (3) names): cards no-line under each.
import { readFileSync } from 'node:fs';
const [BUNDLE, N = '25'] = process.argv.slice(2);
const E = await import(BUNDLE);
await E.loadGenerationLawPayloads();
const V = JSON.parse(readFileSync('/home/user/rv2/plan-V.json', 'utf8')); const cfgOf = {}; for (const r of V) cfgOf[r.size] ||= r.config;
const ORIG = E.__ORIG_SAID;
const ANY = { welcoming: { text: 'Planted, welcoming.' }, transactional: { text: 'Planted, transactional.' }, cautious: { text: 'Planted, cautious.' }, dismissive: { text: 'Planted, dismissive.' } };
const PLUS = { ...ORIG, 'crisis.rising': [...ORIG['crisis.rising'], { id: 'ADDED.crisis.rising', speaker: ['anyone'], versions: ANY }] };
const PLUS2 = { ...ORIG, 'crisis.rising': [...PLUS['crisis.rising'], { id: 'ADDED2.crisis.rising', speaker: ['anyone'], versions: ANY }] };
const res = { asIs: 0, plusOne: 0, plusTwo: 0, towns: 0, bothQuoted: [0, 0, 0], ex: [] };
for (const size of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) for (let i = 0; i < Number(N); i++) {
  const seed = `rv2-two-insurgency-slave_revolt-${size}-${i}`;
  let s = E.generateSettlementPipeline(E.birthConfig({ ...cfgOf[size], selectedStresses: ['insurgency', 'slave_revolt'], selectedStressesRandom: false }), null, { seed, customContent: {} });
  s = E.withPublicProse(s, E.composePublicProse(s));
  const json = JSON.stringify(s); res.towns += 1;
  [[null, 'asIs'], [PLUS, 'plusOne'], [PLUS2, 'plusTwo']].forEach(([pools, key], w) => {
    E.__setSaid(pools);
    const plan = E.VP.voicePlanOf(JSON.parse(json), { audience: 'owner' });
    const n = [...plan.outcome.values()].filter((o) => o === 'no-line').length; res[key] += n;
    if ([...plan.quotes.keys()].filter((k) => k.startsWith('crisis:')).length >= 2) res.bothQuoted[w] += 1;
    if (n && key === 'plusOne' && res.ex.length < 4) res.ex.push({ seed, noLine: [...plan.outcome].filter(([, o]) => o === 'no-line').map(([k]) => `${k} by ${plan.speakers.get(k)}`), crisis: [...plan.quotes].filter(([k]) => k.startsWith('crisis:')).map(([k, q]) => `${k}=${q.lineId}`) });
  });
}
E.__setSaid(null);
console.log(JSON.stringify(res, null, 1));
process.exit(0);
