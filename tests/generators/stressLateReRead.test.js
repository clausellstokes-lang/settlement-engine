/**
 * THE LATE RE-READ (TAIL-CRISIS-5, the chair's ruling K21 of 2026-11-15, vetoable by the owner; ORDER-MEASURE-1's cure
 * C1b): the stress entries' summary, hook and note are rendered again after the last roster write, against the SETTLED
 * record, from the kept roll and the catalogue's original hook and note. With it, the two declarations it was made for:
 * the insurgency's strong line keyed by `rival power` (a rival of standing, true of the SETTLED record only: K10), and
 * monster_pressure's "Its defences were built for quieter times" (a defence that exists; declared since batch 1, read
 * here against the settled record).
 *
 * THE GUARD (structural prevention, the measuring seat's): a declaration whose needs read the powers is resolved after
 * the last roster write. (1) The source order: the late re-read stands after every roster writer in
 * assembleSettlement.js and before the receipt. (2) On births of the census's own seeds (CENSUS-3 seedcfg.mjs, the
 * r2r-/r2s- arms, copied): every stored summary is the one its renderer gives against the town's FINAL record, so a
 * declaration added later that reads a fact settled after the first render is caught on any seed it moves.
 * (3) Pairs: the strong line where a rival of standing holds at the end (red at 3f45e6fa9, where the summary was on its
 * fallback), and the plain line where the roster loses its rival in the resize (green at 3f45e6fa9; red under a plant
 * that keeps the declaration and drops the late re-read: the K10 hazard).
 */
import { settleInsurgencyToRecord } from '../../src/generators/stressNarrative.js';
import fs from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { renderStressSummary } from '../../src/generators/stressNarrative.js';
import { factsOf } from '../../src/domain/facts/factsOf.js';
import { rivalPowerOf } from '../../src/domain/facts/rivalPower.js';
// RE-PICKED 2026-12-22 (the grid of governments, the names by people, the crime road): the lowest seed of the same family that holds the row's own rule: r2r-thorp-22 -> r2r-thorp-142, r2s-insurgency-metropolis-3 -> r2s-insurgency-metropolis-5

const SIZE = '(thorp|hamlet|village|town|city|metropolis)';
const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };

/** @type {Map<string, any>} */
const born = new Map();
/** @type {(seed: string, laws?: Record<string, number>) => any} */
let birth;

beforeAll(async () => {
  const { birthConfig, loadGenerationLawPayloads } = await import('../../src/domain/density/densityCreateBoundary.js');
  const { DEFAULT_CONFIG } = await import('../../src/store/configSlice.js');
  const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
  await loadGenerationLawPayloads();
  birth = (seed, laws = {}) => {
    const key = `${seed}${JSON.stringify(laws)}`;
    if (born.has(key)) return born.get(key);
    let m = seed.match(new RegExp(`^r2r-${SIZE}-(\\d+)$`));
    let cfg;
    if (m) cfg = birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: m[1] });
    else {
      m = seed.match(new RegExp(`^r2s-(\\w+)-${SIZE}-(\\d+)$`));
      if (!m) throw new Error(`no configuration for ${seed}`);
      cfg = birthConfig({ ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [m[1]], selectedStressesRandom: false, settType: m[2] });
    }
    const s = generateSettlementPipeline({ ...cfg, ...laws }, null, { seed, customContent: {} });
    born.set(key, s);
    return s;
  };
}, 120000);

/** @param {any} s @param {string} type */
const summaryOf = (s, type) => String(([].concat(s.stress || []).find((/** @type {any} */ e) => e?.type === type) || {}).summary || '').replaceAll(String(s.name), '{name}');

const STRONG = 'A strong power in {name} has stopped obeying the government. Its people stall, its taxes go unpaid, and it waits.';
const PLAIN = 'Some in {name} have stopped obeying the government. They stall, their taxes go unpaid, and they wait.';

/** A rival of standing at the end: the strong line (the smallest, the largest, a crisis arm). */
// RE-PICKED 2026-11-23 (THE FLIP, both birth laws lit): r2r-thorp-25 lit holds no rival of standing at the end; the lowest
// r2r-thorp under an insurgency that holds one at the end is thorp-60 (60 75 of 200)
// RE-PICKED 2026-12-23 (every major power for every settlement, 81215189b0): the lowest metropolis of the family that holds each list's own
// rule: RIVAL r2r-metropolis-26 -> r2r-metropolis-51, NEVER r2r-metropolis-51 -> r2r-metropolis-26
// 2026-12-23 (the summary is read once more on the finished record, `stressNarrative.js :: settleInsurgencyToRecord`): r2s-insurgency-metropolis-5 comes
// over from NEVER; its rival of standing was there at the end all along, and only the reading before the last shares missed it
const RIVAL = ['r2r-thorp-60','r2s-insurgency-village-1', 'r2s-insurgency-city-2', 'r2r-metropolis-51', 'r2s-insurgency-metropolis-5'];
/** No rival of standing at the end, though the roster held one when the summary was first rendered (lost in the resize). */
const LOST_IN_RESIZE = ['r2r-thorp-142', 'r2r-thorp-29', 'r2r-thorp-52', 'r2s-insurgency-thorp-0', 'r2s-insurgency-thorp-1', 'r2s-insurgency-thorp-2', 'r2s-insurgency-hamlet-0', 'r2s-insurgency-hamlet-1', 'r2s-insurgency-hamlet-2', 'r2s-insurgency-hamlet-3'];
/** No rival of standing at any point. */
// ENGINE-CURE 19 (the chair's ruling of 00:52 UTC, 2026-12-14): was r2s-insurgency-metropolis-1, whose premise was the stale word; the first r2s-insurgency-metropolis to hold it now
// 2026-12-23: r2s-insurgency-metropolis-5 -> 2, the lowest of the family (2 7 11 13 18 20 of 60) with no rival at the end
// RE-AIMED 2026-12-23 (DIAL 5): r2r-metropolis-26 -> -81, r2s-insurgency-metropolis-2 -> -1, the lowest of each family with no rival of standing at the end; the powers moved (3d53e4737e, 3d544685b9)
const NEVER = ['r2r-metropolis-81', 'r2s-insurgency-metropolis-1'];
/** monster_pressure: a defence that exists keeps "built for quieter times"; none takes the twin. */
const DEFENDED = ['r2r-hamlet-10', 'r2s-monster_pressure-thorp-2', 'r2s-monster_pressure-metropolis-3'];
const UNDEFENDED = ['r2r-thorp-5', 'r2s-monster_pressure-village-3'];

describe('the insurgency summary: the strong line needs a rival of standing ON THE SETTLED RECORD', () => {
  it('each RIVAL seed holds a rival of standing at the end and prints the strong line (red at 3f45e6fa9: the plain line) (every row)', () => {
    expectNoSeedFailures(collectSeedFailures(RIVAL, (seed) => {
      const s = birth(seed);
      expect(rivalPowerOf(s), `${seed} holds a rival of standing at the end`).toBe(true);
      expect(summaryOf(s, 'insurgency'), `${seed} prints the strong line`).toBe(STRONG);
    }), 'every RIVAL seed holds a rival of standing at the end and prints the strong line');
  });
  it('each LOST_IN_RESIZE seed lost its rival in the resize and prints the plain line (red where the first render is stored) (every row)', () => {
    // 2026-12-23: a crisis raises a power of its own (59e25f41d9), so no small place under an insurgency is without a rival today (0 of 80 thorps,
    // hamlets and villages); the resize that takes the last one away is the law before the grid of governments, handed here
    expectNoSeedFailures(collectSeedFailures(LOST_IN_RESIZE, (seed) => {
      const s = birth(seed, { _seatLawVersion: 2 });
      expect(rivalPowerOf(s), `${seed} lost its rival in the resize`).toBe(false);
      expect(summaryOf(s, 'insurgency'), `${seed} prints the plain line`).toBe(PLAIN);
    }), 'every LOST_IN_RESIZE seed lost its rival in the resize and prints the plain line');
  });
  it('each NEVER seed never held a rival of standing and prints the plain line (KEEP) (every row)', () => {
    expectNoSeedFailures(collectSeedFailures(NEVER, (seed) => {
      expect(summaryOf(birth(seed), 'insurgency'), `${seed} never held a rival of standing and prints the plain line`).toBe(PLAIN);
    }), 'every NEVER seed prints the plain line');
  });
});

describe('the last reading, on the finished record (settleInsurgencyToRecord)', () => {
  const record = (summary, rival) => ({
    name: 'Ash', stress: { type: 'insurgency', summary }, stressors: [{ type: 'insurgency', summary }, { type: 'famine', summary: 'Hunger.' }],
    powerStructure: { government: 'Town Council', factions: [
      { faction: 'Officials', category: 'government', power: 50, powerLabel: 'Dominant', isGoverning: true },
      { faction: 'Merchants', category: 'economy', power: rival ? 40 : 5, powerLabel: rival ? 'Significant' : 'Marginal' }] },
  });
  const [strong, plain] = [STRONG, PLAIN].map((line) => line.replace('{name}', 'Ash'));
  it('turns either line to the true one, in both containers, and leaves every other word', () => {
    for (const [said, rival, now] of [[strong, false, plain], [plain, true, strong], [strong, true, strong], [plain, false, plain]]) {
      const s = record(said, rival); settleInsurgencyToRecord(s);
      expect([s.stress.summary, ...s.stressors.map((e) => e.summary)]).toEqual([now, now, 'Hunger.']);
    }
    const own = record('My own words about the rising.', true); settleInsurgencyToRecord(own);
    expect(own).toEqual(record('My own words about the rising.', true));
  });
});

describe('monster_pressure: "built for quieter times" needs a defence that exists (KEEP pairs, both ways)', () => {
  it('each DEFENDED seed keeps a defence and says its defences were built for quieter times (every row)', () => {
    expectNoSeedFailures(collectSeedFailures(DEFENDED, (seed) => {
      expect(summaryOf(birth(seed), 'monster_pressure'), `${seed} keeps a defence and says its defences were built for quieter times`).toContain('Its defences were built for quieter times.');
    }), 'every DEFENDED seed says its defences were built for quieter times');
  });
  it('each UNDEFENDED seed keeps none and says it has nothing to hold such things off (every row)', () => {
    expectNoSeedFailures(collectSeedFailures(UNDEFENDED, (seed) => {
      expect(summaryOf(birth(seed), 'monster_pressure'), `${seed} keeps none and says it has nothing to hold such things off`).toContain('It has nothing built or kept to hold such things off.');
    }), 'every UNDEFENDED seed says it has nothing to hold such things off');
  });
});

describe('THE GUARD: a declaration that reads a late fact is resolved after the last roster write', () => {
  it('the late re-read stands after every roster writer and the hook pass, and before the receipt (source order)', () => {
    const src = fs.readFileSync(new URL('../../src/generators/steps/assembleSettlement.js', import.meta.url), 'utf8');
    const at = (/** @type {string} */ needle) => { const i = src.lastIndexOf(needle); expect(i, needle).toBeGreaterThan(-1); return i; };
    const late = at('for (const [e, kept] of stressLateReads) readStressEntry(e, kept);');
    for (const writer of ['reconcilePowerStructure(', 'resizePoliticalRoster({', 'storeTrueHooksOnly(settlement', 'resolveFactionLabelsAtClose(settlement)']) {
      expect(late, `the late re-read after ${writer}`).toBeGreaterThan(at(writer));
    }
    expect(late, 'the late re-read before the receipt').toBeLessThan(at('buildGenerationCoherenceReceipt('));
  });
  it('every stored summary is the one its renderer gives against the FINAL record (insurgency and monster towns)', () => {
    const failures = collectSeedFailures([...RIVAL, ...LOST_IN_RESIZE, ...NEVER, ...DEFENDED, ...UNDEFENDED], (seed) => {
      const s = birth(seed);
      for (const e of [].concat(s.stress || [])) {
        const /** @type {any} */ x = e;
        if (!x || x.type === 'wartime') continue; // wartime's roll is not kept on the record; its two texts are checked by its own tests
        expect(x.summary, `${seed} ${x.type}`).toBe(renderStressSummary(x.type, s.name, null, x.direction, factsOf(s)));
      }
    });
    expectNoSeedFailures(failures, 'every stored stress summary is the one its renderer gives against the FINAL record');
  });
});
