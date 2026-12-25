/**
 * E7 of the economics-true order: which institutions open a passing trade, and which only make the ware. The table and the
 * catalogue are held together: a new chain flagged `entrepot`, or a new institution on one, fails here until it is sorted.
 */
import { describe, expect, it } from 'vitest';
import { SUPPLY_CHAIN_NEEDS } from '../../src/data/supplyChainData.js';
import { institutionalCatalog } from '../../src/data/institutionalCatalog.js';
import { NOT_WARES, PASSING_TRADE } from '../../src/data/passingTrade.js';
import { passingHousesOf, passingTradeOf } from '../../src/domain/facts/chainCarrier.js';
import { institutionMatchesProcessor } from '../../src/domain/institutions/processorMatch.js';

const flagged = Object.values(SUPPLY_CHAIN_NEEDS).flatMap((need) => need.chains).filter((c) => c.entrepot === true);
const catalogue = new Set(Object.values(institutionalCatalog).flatMap((tier) => Object.values(tier).flatMap((category) => Object.keys(category))));
const town = (names, route, extra = {}) => ({ institutions: names.map((name) => ({ name })), config: { tradeRouteAccess: route, nearbyResources: [], ...extra } });
const chain = (id) => { const c = flagged.find((x) => x.id === id); return { chainId: id, needKey: 'x', entrepot: true, status: 'entrepot', outputs: c.outputs, processingInstitutions: c.processingInstitutions }; };

describe('the table of passing trade', () => {
  it('holds every chain flagged as passing trade, or says it carries no ware', () => {
    expect(flagged.map((c) => c.id).sort()).toEqual([...Object.keys(PASSING_TRADE), ...NOT_WARES].sort());
  });

  it('sorts every institution of those chains, and names only institutions of the catalogue', () => {
    for (const c of flagged.filter((x) => PASSING_TRADE[x.id])) {
      const row = PASSING_TRADE[c.id];
      const sorted = [...row.trades, ...row.makes, ...row.neither];
      expect(sorted.filter((name) => !catalogue.has(name)), c.id).toEqual([]);
      const unsorted = [...catalogue].filter((name) => !/^access to/i.test(name) && c.processingInstitutions.some((p) => institutionMatchesProcessor({ name }, p)) && !sorted.includes(name));
      expect(c.processingInstitutions.filter((p) => !sorted.some((name) => institutionMatchesProcessor({ name }, p))), `${c.id}, by unsorted names ${unsorted}`).toEqual([]);
      expect(row.makes.filter((name) => row.trades.includes(name)), c.id).toEqual([]);
    }
  });
});

describe('what opens a passing trade', () => {
  it('a trading institution on a route where goods pass, and no other route', () => {
    expect(passingHousesOf('camel_caravan', town(["Caravaneer's post"], 'crossroads').institutions, 'crossroads').map((i) => i.name)).toEqual(["Caravaneer's post"]);
    for (const route of ['road', 'isolated', 'none']) expect(passingHousesOf('camel_caravan', [{ name: "Caravaneer's post" }], route), route).toEqual([]);
  });

  it('never an institution that only makes the ware', () => {
    expect(passingTradeOf(chain('magical_goods'), town(['Scroll scribe', "Enchanter's shop"], 'crossroads'))).toBe(null);
    expect(passingTradeOf(chain('furs_north'), town(["Hunter's lodge"], 'port'))).toBe(null);
    expect(passingTradeOf(chain('wine_spirits'), town(['Vintner', 'Brewer'], 'river'))).toBe(null);
  });

  it('names the ware, and nothing where the settlement has its ground', () => {
    const herdless = town(["Caravaneer's post"], 'crossroads');
    expect(passingTradeOf(chain('camel_caravan'), herdless)).toEqual({ houses: ["Caravaneer's post"], wares: ['Draft camels', 'Camel leather', 'Camel wool'] });
    expect(passingTradeOf({ ...chain('camel_caravan'), resourceKey: 'camel_herds' }, town(["Caravaneer's post"], 'crossroads', { nearbyResources: ['camel_herds'] }))).toBe(null);
  });

  it('a service or a toll never passes', () => {
    for (const id of NOT_WARES) expect(passingTradeOf(chain(id), town(['Money changers', 'Merchant warehouses', 'Customs house'], 'port')), id).toBe(null);
  });

  it('a ware the maker took out of the exports does not pass', () => {
    const without = town(["Caravaneer's post"], 'crossroads', { customTradeGoods: { removed: ['Camel leather'] } });
    expect(passingTradeOf(chain('camel_caravan'), without).wares).toEqual(['Draft camels', 'Camel wool']);
  });
});
