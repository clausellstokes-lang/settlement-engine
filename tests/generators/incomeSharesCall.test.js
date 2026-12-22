/**
 * INCOME SHARES, unit 3: THE RECKONER'S ONE CALL IN A TOWN'S MAKING (`src/generators/weightPass.js :: layIncomeShares`,
 * last inside `weighFinalRecord`, by the chair's ruling of 16:04 UTC on 2026-12-20). The reckoner is switched off by a
 * wrapper of its own module (off, it answers the rows as they stand), so one file can make the same town with the call
 * and without it. Each case is named by what it guarantees.
 */
import { describe, expect, it, vi } from 'vitest';

const sw = vi.hoisted(() => ({ off: false }));
vi.mock('../../src/generators/economy/incomeShares.js', async (importOriginal) => {
  const real = /** @type {any} */ (await importOriginal());
  return {
    ...real,
    reckonIncomeShares: (/** @type {any} */ t, /** @type {any} */ g) => (sw.off
      ? { rows: (t?.economicState?.incomeSources || []).map((/** @type {any} */ r) => ({ source: r.source, percentage: r.percentage })), gone: [] }
      : real.reckonIncomeShares(t, g)),
  };
});

const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
const { layIncomeShares, weighFinalRecord, settleComplexityLabel } = await import('../../src/generators/weightPass.js');
const { reckonIncomeShares, criminalTakeOf } = await import('../../src/generators/economy/incomeShares.js');

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const FORCED = [{ stressTypes: ['under_siege'] }, { stressTypes: ['plague_onset'] }, { stressTypes: ['occupied'] }, { tradeRouteAccess: 'isolated' }];
const make = (/** @type {string} */ size, /** @type {number} */ n, extra = {}, off = false) => {
  sw.off = off;
  try { return generateSettlementPipeline({ settType: size, ...extra }, null, { seed: `c24-${size}-${n}`, customContent: {} }); } finally { sw.off = false; }
};
const CASES = [
  ...SIZES.map((z) => /** @type {[string, number, object]} */ ([z, 0, {}])),
  ...FORCED.map((f, i) => /** @type {[string, number, object]} */ ([SIZES[(i + 2) % SIZES.length], 0, f])),
];
const PAIRS = CASES.map(([z, n, f]) => ({ on: make(z, n, f), off: make(z, n, f, true), label: `${z} ${JSON.stringify(f)}` }));
const pick = (/** @type {any[]} */ rows) => rows.map((r) => [r.source, r.percentage]);
const withoutIncome = (/** @type {any} */ s) => JSON.stringify({ ...s, economicState: { ...s.economicState, incomeSources: null } });

describe('INCOME SHARES unit 3: the reckoner in a town\'s making', () => {
  it('the made town carries the reckoner\'s rows: its shares and its order', () => {
    let moved = 0;
    for (const { on, off, label } of PAIRS) {
      expect(pick(on.economicState.incomeSources), label).toEqual(pick(reckonIncomeShares(off).rows));
      if (JSON.stringify(pick(on.economicState.incomeSources)) !== JSON.stringify(pick(off.economicState.incomeSources))) moved += 1;
    }
    expect(moved).toBeGreaterThan(0);
  });

  it('laid twice equals laid once, to the byte, forced towns included', () => {
    for (const { on, label } of PAIRS) {
      const again = JSON.parse(JSON.stringify(on));
      layIncomeShares(again);
      expect(JSON.stringify(again), label).toBe(JSON.stringify(on));
    }
  });

  it('nothing but the income rows\' shares and order moves (and the complexity label its settler reads off them): the powers, legitimacy and prosperity are equal to the byte', () => {
    for (const { on, off, label } of PAIRS) {
      const settled = settleComplexityLabel(JSON.parse(JSON.stringify({ ...off, economicState: { ...off.economicState, incomeSources: on.economicState.incomeSources } })), off.economicState.incomeSources);
      expect(withoutIncome(on), label).toBe(withoutIncome(settled));
      expect(JSON.stringify(on.powerStructure), label).toBe(JSON.stringify(off.powerStructure));
      expect(on.economicState.prosperity, label).toBe(off.economicState.prosperity);
    }
  });

  it('each row keeps its other fields, its stored weight among them; a row leaves only where its line goes', () => {
    for (const { on, off, label } of PAIRS) {
      const gone = reckonIncomeShares(off).gone;
      const before = new Map(off.economicState.incomeSources.map((/** @type {any} */ r) => [r.source, r]));
      for (const r of on.economicState.incomeSources) {
        const { percentage: _p, ...rest } = r;
        const { percentage: _q, ...was } = /** @type {any} */ (before.get(r.source));
        expect(rest, label).toEqual(was);
      }
      const left = off.economicState.incomeSources.filter((/** @type {any} */ r) => !on.economicState.incomeSources.some((/** @type {any} */ x) => x.source === r.source)).map((/** @type {any} */ r) => r.source);
      expect(left.sort(), label).toEqual([...gone].sort());
    }
  });

  it('the criminal row is held at the take to the byte (it goes where the take is none), and the rows make a hundred', () => {
    for (const { on, off, label } of PAIRS) {
      const crim = off.economicState.incomeSources.find((/** @type {any} */ r) => r.isCriminal);
      const take = criminalTakeOf(off);
      if (crim) expect(on.economicState.incomeSources.find((/** @type {any} */ r) => r.isCriminal)?.percentage, label).toBe(take > 0 ? take : undefined);
      expect(on.economicState.incomeSources.reduce((/** @type {number} */ a, /** @type {any} */ r) => a + r.percentage, 0), label).toBe(100);
    }
  });

  it('no pin of a run holds the economy\'s rows: under a held power structure the rows are the reckoner\'s too', () => {
    const before = make('city', 0, { stressTypes: ['under_siege'] }, true);
    const held = JSON.parse(JSON.stringify(before));
    weighFinalRecord(held, () => null, { powerStructure: before.powerStructure });
    expect(held.powerStructure).toEqual(before.powerStructure);
    expect(pick(held.economicState.incomeSources)).toEqual(pick(reckonIncomeShares(held).rows));
  });
});
