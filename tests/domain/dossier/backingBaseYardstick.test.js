/**
 * backingBaseYardstick.test.js: THE YARDSTICK OF THE BASE (POWER LAW, unit 5; the start file's (L3); the chair's ruling
 * of 20:24 UTC on 2026-12-20). With the base read in `houseBacksOf`, the balance ledger (`backingLedger`: the distance
 * between the shares the support implies and the shares the powers hold) stands closer than the reading without it, by
 * family of rule and by crisis, over a sample of made towns. "Without it" is the same module with the base's one call
 * read as the catalogue row alone.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';

import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { STRESS_TYPE_MAP } from '../../../src/data/stressTypes.js';
import { ruleFormOf } from '../../../src/domain/institutions/backingBase.js';
import { governingFactionOf, nameOf } from '../../../src/domain/rulingPower.js';
import { backingLedger } from '../../../src/domain/dossier/powerSupport.js';

const CRISES = Object.keys(STRESS_TYPE_MAP);
/** @type {(s: any) => { distance: number }} */
let ledgerWithout;
/** @type {Array<{ group: string[], town: any }>} */
const SAMPLE = [];

beforeAll(async () => {
  vi.resetModules();
  vi.doMock('../../../src/domain/institutions/backingBase.js', () => ({ baseRowOf: (/** @type {any} */ row) => row, baseReaderOf: () => (/** @type {any} */ row) => row, baseContextOf: () => ({}) }));
  ledgerWithout = (await import('../../../src/domain/dossier/powerSupport.js')).backingLedger;
  vi.doUnmock('../../../src/domain/institutions/backingBase.js');
  const make = (/** @type {string} */ tier, /** @type {string} */ seed, /** @type {any} */ extra) => generateSettlementPipeline({ settType: tier, ...extra }, null, { seed, customContent: {} });
  for (const tier of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) for (let n = 0; n < 20; n += 1) {
    const town = make(tier, `c24-${tier}-${n}`, {});
    SAMPLE.push({ group: [`family:${ruleFormOf(nameOf(governingFactionOf(town)))?.family ?? 'unplaced'}`], town });
  }
  const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
  // RE-AIMED 2026-12-23 (the tuning, 3d53e4737e to d4c98b156a): six births a size, was three: over three the succession crisis read 41.50 with the base and
  // 40.70 without, by the draw of its eighteen towns; over 6, 12, 20 and 30 a size it stands closer with it, and so does every other crisis over six
  for (const crisis of CRISES) for (const tier of TIERS.slice(TIERS.indexOf(/** @type {any} */ (STRESS_TYPE_MAP)[crisis].requiresTier || 'thorp'))) for (let n = 0; n < 6; n += 1) {
    const town = make(tier, `pl-${crisis}-${tier}-${n}`, { selectedStressesRandom: false, selectedStresses: [crisis] });
    SAMPLE.push({ group: [`crisis:${crisis}`], town });
  }
}, 300_000);

describe('the yardstick: the ledger stands closer with the base, by family and by crisis', () => {
  it('every family of rule and every crisis of the sample', () => {
    /** @type {Map<string, { n: number, with: number, without: number }>} */
    const groups = new Map();
    for (const { group, town } of SAMPLE) {
      const w = backingLedger(town).distance;
      const o = ledgerWithout(town).distance;
      for (const g of group) {
        const a = groups.get(g) || { n: 0, with: 0, without: 0 };
        a.n += 1; a.with += w; a.without += o;
        groups.set(g, a);
      }
    }
    for (const crisis of CRISES) expect(groups.has(`crisis:${crisis}`), crisis).toBe(true);
    for (const family of ['above', 'one-kind', 'representation']) expect(groups.has(`family:${family}`), family).toBe(true);
    expect(groups.has('family:unplaced')).toBe(false);
    for (const [g, a] of groups) expect(a.with / a.n, `${g}: with ${(a.with / a.n).toFixed(2)}, without ${(a.without / a.n).toFixed(2)}`).toBeLessThanOrEqual(a.without / a.n);
    const all = [...groups.values()].reduce((acc, a) => ({ with: acc.with + a.with, without: acc.without + a.without }), { with: 0, without: 0 });
    expect(all.with).toBeLessThan(all.without);
  });
});
