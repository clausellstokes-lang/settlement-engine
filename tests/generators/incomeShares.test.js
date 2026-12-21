/**
 * INCOME SHARES 1, unit 2: the reckoner of how large each income line is (src/generators/economy/incomeShares.js),
 * read by nothing yet. Each case is named by what it guarantees.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import {
  INCOME_SHARE_SETTINGS, chainGrade, counterpartOf, incomeLineKind, poolCurve, reckonIncomeShares,
} from '../../src/generators/economy/incomeShares.js';
import { GOOD_SOLD_TITLES, HOUSE_OF_WORK_LABEL } from '../../src/generators/economy/incomeLineSiblings.js';

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const make = (/** @type {string} */ size, /** @type {number} */ n, extra = {}) =>
  generateSettlementPipeline({ settType: size, ...extra }, null, { seed: `c24-${size}-${n}`, customContent: {} });
const SAMPLE = [
  ...SIZES.flatMap((z) => [0, 1].map((n) => make(z, n))),
  make('city', 0, { stressTypes: ['under_siege'] }),
  make('town', 0, { tradeRouteAccess: 'isolated' }),
];
/** The rows laid back onto the town, as a caller lays them: the shares and the order, never the weight. */
const lay = (/** @type {any} */ t, /** @type {Array<{ source: string, percentage: number }>} */ rows) => {
  const by = new Map(rows.map((r, i) => [r.source, [r.percentage, i]]));
  return { ...t, economicState: { ...t.economicState, incomeSources: t.economicState.incomeSources
    .filter((/** @type {any} */ r) => by.has(r.source))
    .map((/** @type {any} */ r) => ({ ...r, percentage: by.get(r.source)[0] }))
    .sort((/** @type {any} */ a, /** @type {any} */ b) => by.get(a.source)[1] - by.get(b.source)[1]) } };
};

describe('the income reckoner', () => {
  it('every line the making can write is of exactly one kind, or is the criminal row', () => {
    const files = ['src/generators/economy/economicState.js', 'src/generators/economy/tradeGoods.js'];
    const named = new Set([HOUSE_OF_WORK_LABEL, ...GOOD_SOLD_TITLES]);
    for (const f of files) {
      for (const line of readFileSync(f, 'utf8').split('\n')) {
        const at = line.indexOf('source:');
        if (at < 0) continue;
        const field = line.slice(at).split(/,\s*[A-Za-z_]+\s*:/)[0]; // the source's own expression, not the row's sentence
        for (const m of field.matchAll(/'([^']+)'/g)) named.add(m[1]);
      }
    }
    const criminal = readFileSync('src/domain/criminalIncome.js', 'utf8').match(/'[A-Z][^']*(?:Revenue|\(untaxed\))'/g)?.map((x) => x.slice(1, -1)) ?? [];
    expect(criminal.length).toBeGreaterThanOrEqual(4);
    expect([...named].length).toBeGreaterThan(20);
    expect(named.has(' Trade')).toBe(true); // the custom good's form, "<good> Trade"
    expect(incomeLineKind('Saffron Trade')).toBe('none');
    for (const source of named) {
      if (criminal.includes(source) || source === ' Trade') continue;
      expect(incomeLineKind(source), source).not.toBeNull();
    }
  });

  it('laid twice equals laid once, to the byte', () => {
    for (const t of SAMPLE) {
      const once = reckonIncomeShares(t);
      expect(reckonIncomeShares(lay(t, once.rows))).toEqual({ rows: once.rows, gone: [] });
    }
  });

  it('the criminal row keeps its share to the byte, and the rows make a hundred', () => {
    for (const t of SAMPLE) {
      const { rows } = reckonIncomeShares(t);
      const crim = t.economicState.incomeSources.find((/** @type {any} */ r) => r.isCriminal);
      if (crim) expect(rows.find((r) => r.source === crim.source)?.percentage).toBe(crim.percentage);
      expect(rows.reduce((s, r) => s + r.percentage, 0)).toBe(100);
    }
  });

  it('every line keeps its name, and no line is added', () => {
    for (const t of SAMPLE) {
      const before = new Set(t.economicState.incomeSources.map((/** @type {any} */ r) => r.source));
      for (const r of reckonIncomeShares(t).rows) expect(before.has(r.source)).toBe(true);
    }
  });

  it('a line whose houses stand and none of them works goes, and goes from the rows', () => {
    const besieged = SAMPLE[SAMPLE.length - 2];
    const { rows, gone } = reckonIncomeShares(besieged);
    // RE-AIMED (INCOME SHARES 3, the owner's ordered rule): the making now lays the reckoner (unit 3), so the besieged
    // sample is made already reckoned: its gone line (Iron & Metalwork, found when the sample was made unreckoned) left at
    // the making, and nothing more goes (was: gone holds a line)
    expect(gone).toEqual([]);
    expect(besieged.economicState.incomeSources.some((/** @type {any} */ r) => r.source === 'Iron & Metalwork')).toBe(false);
    expect(rows.some((r) => r.source === 'Iron & Metalwork')).toBe(false);
  });

  it('a second house adds less than the first, and each step of a chain is worth more than the last', () => {
    const s = INCOME_SHARE_SETTINGS;
    expect(poolCurve(1, s) - poolCurve(0, s)).toBeGreaterThan(poolCurve(2, s) - poolCurve(1, s));
    expect(poolCurve(2, s) - poolCurve(1, s)).toBeGreaterThan(poolCurve(3, s) - poolCurve(2, s));
    expect(poolCurve(3, s) - poolCurve(2, s)).toBeGreaterThan(0);
    const c = s.chainSteps;
    expect(c.raw).toBeLessThan(c.worked); expect(c.worked).toBeLessThan(c.whole); expect(c.whole).toBeLessThan(c.sold);
    expect(chainGrade('Market Taxes', SAMPLE[0]).grade).toBeNull();
  });

  it('the lean reads only the powers that stand openly: a tie to any other is as if absent', () => {
    const factions = [
      { faction: 'Seat', power: 40, isGoverning: true, category: 'government' },
      { faction: 'Open', power: 30, category: 'economy' },
      { faction: 'Kept', power: 20, category: 'economy', hidden: true },
    ];
    const houses = [{ name: 'H', count: 1 }];
    const withTie = new Map([['H', [{ faction: 'Kept', share: 0.9 }, { faction: 'Open', share: 0.1 }]]]);
    const without = new Map([['H', [{ faction: 'Open', share: 0.1 }]]]);
    expect(counterpartOf(houses, withTie, factions)).toEqual(counterpartOf(houses, without, factions));
    expect(counterpartOf(houses, withTie, factions)).toEqual({ power: 'Open', standing: 'first' });
    const onlyKept = new Map([['H', [{ faction: 'Kept', share: 1 }]]]);
    expect(counterpartOf(houses, onlyKept, factions)).toEqual({ power: null, standing: null });
  });

  it('the lean moves no line by more than its bound and the sharer\'s one point of rounding', () => {
    for (const t of SAMPLE) {
      const a = reckonIncomeShares(t).rows;
      const z = reckonIncomeShares(t, { leanSeat: 0, leanFirst: 0 }).rows;
      for (const r of a) expect(Math.abs(r.percentage - (z.find((y) => y.source === r.source)?.percentage ?? r.percentage))).toBeLessThanOrEqual(INCOME_SHARE_SETTINGS.leanBound + 1);
    }
  });
});
