/**
 * ENGINE-CURE CHECK 1, item (iv): THE FOUR SIGNED ROWS, READ ON THE TOWNS THEMSELVES. For each signed row, the old and the
 * new town, made exactly as its test makes it, on whichever tree this runs (the base worktree at 00ede09b5, or the tip):
 * every power's stored share, stored word and the one table's band of the share; the test's own predicate; and for the
 * NEVER class, the rival fact after every step of the pipeline (its class is "no rival of standing at any point").
 * Not a test. PROBE=rulings.probe.mjs OUT=<file.json> npx vitest run --config <this folder>/vitest.check.config.mjs
 */
import { describe, it, beforeAll } from 'vitest';
import { writeFileSync } from 'node:fs';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';
import { powerLabelOf } from '../../../../../../src/domain/factions/powerBands.js';
import { rivalPowerOf } from '../../../../../../src/domain/facts/rivalPower.js';
import { seatOutrankedOf } from '../../../../../../src/domain/facts/seatOutranked.js';

const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
const SIZE = '(thorp|hamlet|village|town|city|metropolis)';
/** the census births of houseDescLateReRead, stressLateReRead and seatOutranked (the three agree) */
function censusConfig(seed) {
  let m = seed.match(new RegExp(`^r2r-${SIZE}-(\\d+)$`));
  if (m) return birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: m[1] });
  m = seed.match(new RegExp(`^r2s-(\\w+)-${SIZE}-(\\d+)$`));
  return birthConfig({ ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [m[1]], selectedStressesRandom: false, settType: m[2] });
}
/** defenseUnderworldLine's appBirth */
function appConfig(seed) {
  const m = seed.match(/^[a-z0-9]+-(thorp|hamlet|village|town|city|metropolis)-([a-z_+]+)-([a-z_]+)-(\d+)$/);
  const stresses = m[2] === 'calm' ? [] : m[2].split('+');
  const route = m[3] === 'rand' ? {} : { tradeRouteAccess: m[3] };
  return birthConfig({ ...DEFAULT_CONFIG, ...route, settType: m[1], selectedStressesRandom: false, selectedStresses: stresses, _randomizePriorities: true });
}
const roster = (s) => (s.powerStructure?.factions || []).map((f) => ({ faction: f.faction, gov: f.isGoverning === true, power: f.power, word: f.powerLabel, band: powerLabelOf(f.power) }));
const summaryOf = (s, type) => String(([].concat(s.stress || []).find((e) => e?.type === type) || {}).summary || '').replaceAll(String(s.name), '{name}');

const ROWS = [
  { row: 'defenseUnderworldLine premise', seed: 'rr2s-city-famine-rand-1', make: appConfig },
  { row: 'seatOutranked control OLD', seed: 'r2s-under_siege-city-1', make: censusConfig },
  { row: 'seatOutranked control NEW', seed: 'r2s-under_siege-city-4', make: censusConfig },
  { row: 'houseDescLateReRead KEEP OLD', seed: 'r2r-city-29', make: censusConfig },
  { row: 'houseDescLateReRead KEEP NEW', seed: 'r2r-city-139', make: censusConfig },
  { row: 'stressLateReRead NEVER OLD', seed: 'r2s-insurgency-metropolis-1', make: censusConfig },
  { row: 'stressLateReRead NEVER NEW', seed: 'r2s-insurgency-metropolis-3', make: censusConfig },
];

describe('ENGINE-CURE CHECK 1: the four signed rows', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); }, 120000);
  it('reads each old and new town', () => {
    const out = [];
    for (const r of ROWS) {
      const rivalAtSteps = [];
      const s = generateSettlementPipeline(r.make(r.seed), null, { seed: r.seed, customContent: {}, onStep: (name, ctx) => {
        const ps = ctx?.settlement?.powerStructure;
        if (ps && Array.isArray(ps.factions) && ps.factions.length) rivalAtSteps.push([name, rivalPowerOf({ powerStructure: ps })]);
      } });
      const oligarchy = (s.institutions || []).find((i) => i.name === 'Merchant oligarchy')?.desc ?? null;
      out.push({
        row: r.row, seed: r.seed, roster: roster(s),
        staleRows: roster(s).filter((x) => x.word !== x.band).length,
        crim: (() => { const c = (s.powerStructure?.factions || []).find((f) => f.category === 'criminal'); return c ? { faction: c.faction, power: c.power, word: c.powerLabel, band: powerLabelOf(c.power) } : null; })(),
        seatOutranked: seatOutrankedOf(s), rivalPower: rivalPowerOf(s),
        rivalEverTrue: rivalAtSteps.some(([, v]) => v === true), rivalTrueSteps: rivalAtSteps.filter(([, v]) => v === true).map(([n]) => n),
        oligarchyHasExclusive: oligarchy === null ? null : oligarchy.includes('hold exclusive civic power'),
        insurgencySummary: summaryOf(s, 'insurgency') || null,
      });
    }
    writeFileSync(process.env.OUT || '/dev/stdout', JSON.stringify(out, null, 1));
  }, 600000);
});
