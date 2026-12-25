/**
 * round2RoadTolls.test.js: THE TOLL ROW AND THE TOLL CHAIN OPEN BY ONE TEST (round 2 of 2026-12-25, docs/chair/2026-12-25/round-2/road.md classes 5 and 6),
 * over sixty births of every size as the forge's button sends them, on every route by turns, and over each of them with its land or its road changed.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { roadTown, roadTowns } from '../../helpers/round2Road.js';
import { chainsOnPage } from '../../../src/domain/display/chainsOnPage.js';
import { crisisOf } from '../../../src/domain/facts/crisisKind.js';
import { defenseFactsOf } from '../../../src/domain/defense/defenseFacts.js';

/** @type {Array<{ key: string, town: any }>} */ let towns = [];
beforeAll(async () => {
  towns = await roadTowns({ size: false });
  // the largest places that no road reaches and that travel by spell: a pass with somebody who takes a toll, and docks at the sea and at a river
  for (const terrain of ['mountain', 'coastal', 'riverside']) towns.push({ key: `toll-metropolis-0 ${terrain}, isolated, by spell`, town: roadTown('metropolis', terrain, 'isolated', 'toll-metropolis-0') });
}, 180000);

const TOLL_ROWS = ['Port Duties', 'River Tolls', 'Toll Revenue', 'Gate Tolls'];
/** A gate where a toll is taken, a toll house, a customs house or a bridge. */
const tollTakenHere = (town) => defenseFactsOf(town).hasTollGate || town.institutions.some((i) => /toll|customs|bridge/i.test(i.name) && !/^access to/i.test(i.name));
const routeOf = (town) => town.config.tradeRouteAccess;
const rowsOf = (town) => town.economicState.incomeSources.map((row) => row.source);

describe('a toll', () => {
  it('is no chain where nobody takes it, and none on a route that nobody passes', () => {
    const wrong = towns.flatMap(({ key, town }) => town.economicState.activeChains.filter((c) => (c.chainId === 'crossroads_trade' && !tollTakenHere(town))
      || (['crossroads_trade', 'mountain_pass_trade'].includes(c.chainId) && routeOf(town) === 'isolated')).map((c) => `${key}: ${c.chainId}`));
    expect(wrong).toEqual([]);
  });
  it('has its row among the incomes wherever its chain runs', () => {
    const open = towns.filter(({ town }) => !crisisOf(town).has('under_siege') && chainsOnPage(town).some((c) => ['crossroads_trade', 'mountain_pass_trade'].includes(String(c.chainId))));
    expect(open.length).toBeGreaterThan(20);
    expect(open.filter(({ town }) => !rowsOf(town).some((source) => TOLL_ROWS.includes(source))).map(({ key }) => key)).toEqual([]);
  });
  it('has no row where no road and no ship comes, whoever would take it and whatever travels by spell', () => {
    const far = towns.filter(({ town }) => routeOf(town) === 'isolated');
    expect(far.filter(({ town }) => tollTakenHere(town)).length).toBeGreaterThan(3);
    expect(far.filter(({ town }) => town.institutions.some((i) => /docks|harbour master|shipyard/i.test(i.name))).length).toBeGreaterThan(3);
    expect(far.filter(({ key }) => /by spell/.test(key)).every(({ town }) => rowsOf(town).includes('Magical Trade Revenue'))).toBe(true);
    expect(far.flatMap(({ key, town }) => rowsOf(town).filter((source) => TOLL_ROWS.includes(source)).map((source) => `${key}: ${source}`))).toEqual([]);
  });
  it('goes by the name of the route', () => {
    const wrong = towns.filter(({ town }) => (rowsOf(town).includes('River Tolls') && !['river', 'port'].includes(routeOf(town)) && town.config.terrainType !== 'riverside')
      || (rowsOf(town).includes('Toll Revenue') && ['river', 'port', 'isolated'].includes(routeOf(town))));
    expect(wrong.map(({ key }) => key)).toEqual([]);
  });
});
