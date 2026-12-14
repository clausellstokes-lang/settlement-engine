// ENGINE-CURE 20: ENGINE-CURE CHECK 1's tools/fell.probe.mjs (lane/engine-cure-check-2026-12-14 at e8f0942f446e), copied as it stands; run here as
//   MEASURE=fellAfterConserve.measure.mjs OUT=<file.json> N=50 npx vitest run --config docs/chair/2026-12-05/sixteenth/engine-cure/tools/vitest.tools.config.mjs
/**
 * ENGINE-CURE CHECK 1, item (iii), the mirror of the named kind: A LINE WRITTEN FOR A HIGHER WORD BESIDE A WORD THAT FELL. No
 * word falls in the 525 (the builder's field proof), so this reads the census's own shape, as a person makes a town with the
 * Create page's random dials (`bar5PowersStanding.test.js :: born`, r2r-: DEFAULT_CONFIG and the census dials through
 * `birthConfig`), N seeds of each size. The power step's settler and the conservation are wrapped (real functions, answers
 * unchanged). For every power whose word the conservation LOWERED: its word before and after, the description's opening as
 * stored, and the line the power step's settler wrote for it (if any). Counted by (opening, before, after).
 * Not a test. PROBE=fell.probe.mjs OUT=<file.json> [N=50] npx vitest run --config <this folder>/vitest.check.config.mjs
 */
import { describe, it, beforeAll, vi } from 'vitest';

const settlerLog = [];
const passLog = [];
vi.mock('../../../../../../src/generators/power/claimStanding.js', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, settleClaimsToLabel: (factions, ...rest) => {
    const before = (factions || []).map((f) => ({ desc: f?.desc }));
    const answer = real.settleClaimsToLabel(factions, ...rest);
    (factions || []).forEach((f, i) => { if (f && typeof f.desc === 'string' && f.desc !== before[i]?.desc) settlerLog.push({ faction: f.faction, word: f.powerLabel, was: before[i]?.desc, now: f.desc }); });
    return answer;
  } };
});
vi.mock('../../../../../../src/generators/density/applyDensityLaw.js', async (importOriginal) => {
  const real = await importOriginal();
  const snap = (ps) => (ps?.factions || []).map((f) => ({ faction: f?.faction, word: f?.powerLabel, power: f?.power, desc: f?.desc }));
  return { ...real, conserveSeatPower: (input, ...rest) => {
    const before = snap(input?.powerStructure);
    const answer = real.conserveSeatPower(input, ...rest);
    passLog.push({ before, after: snap(answer), moved: answer !== input?.powerStructure });
    return answer;
  } };
});
import { writeFileSync } from 'node:fs';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';

const RANK = { Suppressed: 0, Minor: 1, Significant: 2, Strong: 3, Dominant: 4 };
const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const firstSentence = (d) => String(d || '').split(/(?<=\.)\s/)[0];

describe('ENGINE-CURE CHECK 1: a line for a higher word beside a word that fell', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); }, 180000);
  it('reads', () => {
    const N = Number(process.env.N || 50);
    const out = { towns: 0, townsConserved: 0, fell: 0, rose: 0, byOpening: {}, examples: {} };
    for (const tier of TIERS) for (let i = 0; i < N; i += 1) {
      const seed = `r2r-${tier}-${i}`;
      settlerLog.length = 0; passLog.length = 0;
      const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: tier }), null, { seed, customContent: {} });
      out.towns += 1;
      const pass = passLog.find((p) => p.moved);
      if (!pass) continue;
      out.townsConserved += 1;
      const seat = (s.powerStructure?.factions || []).find((f) => f.isGoverning);
      for (const fin of s.powerStructure?.factions || []) {
        const b = pass.before.find((x) => x.faction === fin.faction);
        if (!b || !(b.word in RANK) || !(fin.powerLabel in RANK)) continue;
        if (RANK[fin.powerLabel] > RANK[b.word]) { out.rose += 1; continue; }
        if (RANK[fin.powerLabel] === RANK[b.word]) continue;
        out.fell += 1;
        const opening = firstSentence(fin.desc);
        const wrote = settlerLog.filter((w) => w.faction === fin.faction).map((w) => `${w.word}: ${firstSentence(w.now)}`).pop() || null;
        const key = `${b.word} -> ${fin.powerLabel} | ${opening.slice(0, 150)}`;
        out.byOpening[key] = (out.byOpening[key] || 0) + 1;
        (out.examples[key] ||= []).length < 2 && out.examples[key].push({ seed, faction: fin.faction, share: fin.power, word: fin.powerLabel, wordBefore: b.word, seat: seat ? `${seat.faction} ${seat.power} ${seat.powerLabel}` : null, settlerWrote: wrote, desc: String(fin.desc).slice(0, 300) });
      }
    }
    writeFileSync(process.env.OUT || '/dev/stdout', JSON.stringify(out, null, 1));
  }, 3600000);
});
