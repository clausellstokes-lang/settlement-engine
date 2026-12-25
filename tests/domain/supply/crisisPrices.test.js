/**
 * tests/domain/supply/crisisPrices.test.js: what stands under each crisis is what the engine's tables do to prices, no more and no less.
 */
import { describe, expect, it } from 'vitest';
import { crisisPriceRows, crisisPrices, landYieldText, NAMES_TOLD, runPrinted } from '../../../src/domain/supply/crisisPrices.js';
import { CRISIS_SERVICES, crisisActOnKind, MIGRATION_SERVICES } from '../../../src/data/crisisServices.js';
import { CRISIS_GOODS, GOODS_NUMBERS } from '../../../src/data/goodsTable.js';
import { SERVICE_KINDS } from '../../../src/data/serviceKinds.js';
import { KIND_WORDS } from '../../../src/domain/display/priceMoves.js';
import { stepOfPrice } from '../../../src/domain/supply/goodsAccount.js';
import { priceRankOf } from '../../../src/domain/display/priceWords.js';

const USUAL = priceRankOf('usual');
const word = (kind) => KIND_WORDS[kind].replace(/'/g, '\u2019');
const cases = [...Object.keys(CRISIS_SERVICES).map((id) => [id]), ['mass_migration', 'arrivals'], ['mass_migration', 'departures']];

describe('what a crisis does to prices', () => {
  it('tells every paid kind whose price moves by a word, and none that does not', () => {
    for (const [id, direction] of cases) {
      const { more, less, stops } = crisisPrices(id, direction);
      for (const kind of Object.keys(SERVICE_KINDS)) {
        if (kind === 'goods' || !SERVICE_KINDS[kind].priced) continue;
        const act = crisisActOnKind(id, kind, direction);
        const move = act && !act.stops ? priceRankOf(stepOfPrice(Math.min(GOODS_NUMBERS.dearest, Math.max(GOODS_NUMBERS.cheapest, act.want / act.hands)))) - USUAL : 0;
        const at = `${id} ${direction ?? ''}: ${kind}`;
        expect(stops.includes(word(kind)), at).toBe(!!act?.stops);
        expect(more.includes(word(kind)), at).toBe(move > 0);
        expect(less.includes(word(kind)), at).toBe(move < 0);
      }
    }
  });
  it('tells every good the crisis raises first, and for a mass migration only where people arrive', () => {
    for (const [id, direction] of cases) {
      const raised = direction === 'departures' ? 0 : new Set([...(CRISIS_GOODS[id]?.wordUp ?? []), ...(CRISIS_GOODS[id]?.aboveQuiet ?? [])]).size;
      const { more } = crisisPrices(id, direction);
      const kinds = new Set(Object.keys(SERVICE_KINDS).filter((k) => KIND_WORDS[k]).map(word));
      expect(more.slice(0, raised).every((name) => !kinds.has(name)), id).toBe(true);
      expect(more.slice(raised).every((name) => kinds.has(name)), id).toBe(true);
    }
    expect(crisisPrices('famine').more).toContain('bread');
    expect(crisisPrices('wartime').more).toContain('iron');
  });
  it('prints eight names at most, leaves an empty row out, and gives a mass migration its two directions', () => {
    expect(NAMES_TOLD).toBe(8);
    expect(runPrinted(['bread'])).toBe('Bread');
    expect(runPrinted('abcdefgh'.split(''))).toBe('A, b, c, d, e, f, g, h');
    expect(runPrinted('abcdefghi'.split(''))).toBe('A, b, c, d, e, f, g, h and others');
    expect(crisisPriceRows('infiltrated')).toEqual([]);
    expect(crisisPriceRows('mass_migration').map(([label]) => label)).toEqual(['When people arrive', 'When people leave']);
    expect(crisisPriceRows('under_siege').map(([label]) => label)).toEqual(['Costs more', 'Costs less', 'Stops']);
    expect(Object.keys(MIGRATION_SERVICES).sort()).toEqual(['arrivals', 'departures']);
  });
});

describe('what the resources of the land give', () => {
  // RE-AIMED (COMPENDIUM TRUE, 2026-12-25): the sentence states no figure any more, and a little of a depleted resource is sold.
  it('says more and less without the two figures of the table, and refuses a table that does not bear the words out', () => {
    const { rich, spent } = GOODS_NUMBERS.yields;
    expect([rich, spent]).toEqual([1.5, 0.25]);
    expect(landYieldText()).toBe('What the land around a settlement gives. An abundant resource gives more than an available one. A depleted one gives less, and little of it is sold.');
    expect(() => landYieldText({ rich: 1, spent })).toThrow();
    expect(() => landYieldText({ rich, spent: 1 })).toThrow();
  });
});
