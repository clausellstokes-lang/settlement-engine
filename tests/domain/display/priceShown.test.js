/**
 * priceShown.test.js: what an entry of Services costs, as a page states it (`src/domain/display/priceShown.js`).
 *
 * THIS FILE REDS WHEN an entry with a price is given none or the wrong one; when an entry nobody pays for, one the page marks "Stopped"
 * or an abandoned venture's is given a price; or when a settlement of an earlier law is given any.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { PRICE_STEPS, PRICE_WORDS } from '../../../src/domain/display/priceWords.js';
import { priceLine, pricesShownOf, unusualPriceWord } from '../../../src/domain/display/priceShown.js';
import { rowStoppedBy, STOPPED_WORD } from '../../../src/domain/display/crisisStoppedRow.js';
import { servicesShownOf } from '../../../src/domain/display/townOffers.js';
import { pricedTown } from '../../helpers/pricedTown.js';
import { forgedTown } from '../../helpers/forgedForPrices.js';

let calm; let siege;
beforeAll(async () => { calm = await forgedTown(); siege = await forgedTown('goods3-town-0', { selectedStresses: ['under_siege'] }); }, 60_000);

const shownRows = (town) => Object.values(servicesShownOf(town, { audience: 'owner' })).flat();
const rowNamed = (town, name) => shownRows(town).find((r) => (r.storedName ?? r.name) === name);

describe('an entry\'s price', () => {
  test('the seven words, each after "Price: "', () => {
    expect(PRICE_STEPS.map(priceLine)).toEqual(['half', 'a quarter less', 'usual', 'a quarter more', 'one and a half times the usual', 'double', 'triple'].map((w) => `Price: ${w}`));
  });

  test('a stored row reads its own step, one with none is at its usual price, and one nobody pays for has no price', () => {
    const town = pricedTown(calm, { services: [{ name: 'Fresh bread', step: 'double' }] });
    const priceOf = pricesShownOf(town);
    expect(['Fresh bread', 'Fresh meat', 'Night patrol'].map((n) => priceOf(rowNamed(town, n)))).toEqual(['double', 'usual', null]);
    expect(['Fresh bread', 'Fresh meat', 'Night patrol'].map((n) => unusualPriceWord(priceOf, rowNamed(town, n)))).toEqual([PRICE_WORDS.double, null, null]);
  });

  test('an entry the page derives reads the economy\'s steps by its name and institution', () => {
    const town = pricedTown(calm, { offers: [{ name: 'Spell scrolls', institution: 'Scroll scribe', step: 'half' }, { name: 'Land sales', institution: 'Town hall', step: 'none' }, { name: 'Spellcasting', institution: 'Elsewhere', step: 'triple' }] });
    const priceOf = pricesShownOf(town);
    expect(['Spell scrolls', 'Land sales', 'Spellcasting'].map((n) => priceOf(rowNamed(town, n)))).toEqual(['half', null, 'usual']);
    // by the stored name, where a page hands the entry in the words of the settlement's culture
    expect(priceOf({ ...rowNamed(town, 'Spell scrolls'), name: 'Other words', storedName: 'Spell scrolls' })).toBe('half');
  });

  test('a stopped entry has no price; one that is only curtailed or scarce keeps its own', () => {
    const town = pricedTown(siege);
    const priceOf = pricesShownOf(town);
    const marked = shownRows(town).map((row) => [row, rowStoppedBy(town, 'service', row)]).filter(([, kind]) => kind);
    const stopped = marked.filter(([, kind]) => STOPPED_WORD[kind] === 'stopped');
    const going = marked.filter(([row, kind]) => STOPPED_WORD[kind] !== 'stopped' && row.price !== 'none');
    expect([stopped.length > 0, going.length > 0]).toEqual([true, true]);
    expect(stopped.map(([row]) => priceOf(row)).filter(Boolean)).toEqual([]);
    expect(going.map(([row]) => priceOf(row)).filter((step) => step !== 'usual')).toEqual([]);
  });

  test('a settlement of an earlier law, and no settlement, state no price at all', () => {
    const early = pricedTown(calm, { services: [{ name: 'Fresh bread', step: 'double' }] });
    for (const law of [0, 1, 2, null]) {
      early.config._fortuneLawVersion = law; if (early._config) early._config._fortuneLawVersion = law;
      expect(pricesShownOf(early)).toBeNull();
    }
    expect([pricesShownOf(null), pricesShownOf([]), unusualPriceWord(null, { name: 'Fresh bread', price: 'double' })]).toEqual([null, null, null]);
  });
});
