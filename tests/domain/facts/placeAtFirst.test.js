/** placeAtFirst.test.js: the settlement by the size, the land and the road it had at first (`domain/facts/placeAtFirst.js`). */
import { describe, expect, test } from 'vitest';
import { atItsFirstPlace, PLACE_WAS } from '../../../src/domain/facts/placeAtFirst.js';
import { PLACE_WAS as LAID_UNDER } from '../../../src/domain/townEdit/firstPlace.js';

const town = { tier: 'town', population: 2000, config: { tier: 'town', terrainType: 'hills', tradeRouteAccess: 'isolated', culture: 'latin' }, npcs: [] };

describe('the place at first', () => {
  test('a settlement whose place nobody changed is the same object', () => {
    expect(atItsFirstPlace(town)).toBe(town);
    expect(atItsFirstPlace(null)).toBe(null);
  });
  test('each part that was changed is what it was, and the rest is what it is', () => {
    const was = { ground: { at: { terrain: 'coastal', route: 'port' } }, population: { at: { size: 'thorp', population: 23 } } };
    const first = atItsFirstPlace({ ...town, _config: { [PLACE_WAS]: was } });
    expect([first.tier, first.population, first.config.terrainType, first.config.tradeRouteAccess, first.config.culture]).toEqual(['thorp', 23, 'coastal', 'port', 'latin']);
    const roadOnly = atItsFirstPlace({ ...town, _config: { [PLACE_WAS]: { ground: { at: { terrain: 'hills', route: 'crossroads' } } } } });
    expect([roadOnly.tier, roadOnly.config.tradeRouteAccess]).toEqual(['town', 'crossroads']);
  });
  test('the memory is read under the key the change of place lays it under', () => { expect(PLACE_WAS).toBe(LAID_UNDER); });
});
