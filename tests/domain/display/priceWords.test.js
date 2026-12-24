/** The seven words, what a stored value stands for, and the helper that lays prices on a settlement. */
import { describe, expect, it } from 'vitest';
import { NO_PRICE, PRICE_STEPS, PRICE_WORDS, isPriceStep, priceRankOf, priceStepOf } from '../../../src/domain/display/priceWords.js';
import { hasGoodsAccount } from '../../../src/domain/fortune/fortuneLaw.js';
import { pricedTown } from '../../helpers/pricedTown.js';

describe('the words of a price', () => {
  it('are seven, cheapest first, without a number', () => {
    expect(Object.keys(PRICE_WORDS)).toEqual([...PRICE_STEPS]);
    expect(PRICE_STEPS.map((s) => PRICE_WORDS[s])).toEqual([
      'half', 'a quarter less', 'usual', 'a quarter more', 'one and a half times the usual', 'double', 'triple',
    ]);
  });
  it('a stored value: a step is itself, none is no price, anything else is the usual price', () => {
    expect(priceStepOf('double')).toBe('double');
    expect(priceStepOf(NO_PRICE)).toBeNull();
    for (const v of [undefined, null, '', 'dear', 3, 'toString']) expect(priceStepOf(v)).toBe('usual');
    expect(isPriceStep(NO_PRICE)).toBe(false);
    expect([priceRankOf('half'), priceRankOf('usual'), priceRankOf('triple')]).toEqual([0, 2, 6]);
  });
});

describe('a settlement with prices laid on it', () => {
  const town = {
    config: { _fortuneLawVersion: 2 }, economicState: { prosperity: 'Poor' },
    availableServices: { food: [{ name: 'Fresh bread', institution: 'Bakery' }, { name: 'Fresh meat', institution: 'Butcher' }],
      legal: [{ name: 'Dispute mediation', institution: 'Village elder' }] },
  };
  it('stores what the account stores, and leaves the settlement given as it was', () => {
    const s = pricedTown(town, { wares: { ale: 'usual', bread: 'double', grain: 'half_more' }, services: [{ name: 'Fresh bread', step: 'double' }],
      offers: [{ name: 'Spell scrolls', institution: 'Scroll scribe', step: 'half' }], whys: { grain: 'short:grain' } });
    expect(s.availableServices.food).toEqual([{ name: 'Fresh bread', institution: 'Bakery', price: 'double', why: 'short' }, { name: 'Fresh meat', institution: 'Butcher' }]);
    expect(s.availableServices.legal[0].price).toBe(NO_PRICE);
    expect(s.economicState).toEqual({ prosperity: 'Poor', priceSteps: [{ ware: 'grain', step: 'half_more', why: 'short:grain' }, { ware: 'bread', step: 'double', why: 'short' }],
      offerSteps: [{ name: 'Spell scrolls', institution: 'Scroll scribe', step: 'half', why: 'much' }] });
    expect(hasGoodsAccount(s)).toBe(true);
    expect(hasGoodsAccount(town)).toBe(false);
    expect(town.economicState).toEqual({ prosperity: 'Poor' });
  });
  it('refuses a ware, a step or a service that is not there', () => {
    expect(() => pricedTown(town, { wares: { gold: 'double' } })).toThrow(/gold/);
    expect(() => pricedTown(town, { wares: { ale: 'dear' } })).toThrow(/dear/);
    expect(() => pricedTown(town, { services: [{ name: 'Ferry', step: 'half' }] })).toThrow(/Ferry/);
  });
});
