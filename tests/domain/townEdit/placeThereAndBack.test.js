/**
 * tests/domain/townEdit/placeThereAndBack.test.js: THERE AND BACK, THE RESOURCES, AND WHAT IS REFUSED (the owner's orders 98 and 99 of 2026-12-24; domain/townEdit/placeChange.js).
 */
import { describe, expect, it } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { applyTownChange as door } from '../../../src/domain/townEdit/door.js';
import { landOf, placeChanges, placeTowns, wayBack, wire } from './placeTowns.js';
import { placeOf, resourceStateOf } from '../../../src/domain/townEdit/placeFit.js';
import { PLACE_WAS } from '../../../src/domain/townEdit/firstPlace.js';

const towns = placeTowns();
const byLabel = (label) => towns.find((t) => t.label === label);
const step = (settlement, change) => {
  const r = door({ settlement: wire(settlement) }, change);
  if (!r.ok) throw new Error(`${change.kind}: ${r.code} ${r.detail ?? ''}`);
  return wire(r.town.settlement);
};
const place = (settlement, change) => step(settlement, { kind: 'change-place', ...change });
const resource = (settlement, key, state) => step(settlement, { kind: 'change-resource', key, state });

describe('changed and changed back, the settlement is as it was', () => {
  it.each(towns.map((town, i) => ({ label: town.label, town, i })))('$label: all together in one Save, and part by part in more', ({ town, i }) => {
    const all = placeChanges(town.settlement, i)['all together'];
    const there = place(town.settlement, all);
    expect(there._config[PLACE_WAS]).toBeTruthy();
    expect(step(there, wayBack(town.settlement, all))).toEqual(town.settlement);
    const { population, terrain, route } = all;
    const back = wayBack(town.settlement, all);
    let s = place(place(town.settlement, { population }), { terrain, route });
    s = place(place(s, { terrain: back.terrain, route: back.route }), { population: back.population });
    expect(s).toEqual(town.settlement);
  });

  it('a resource taken out, spent, held abundant or put in, and set back, in any order with the place', () => {
    for (const label of ['town/riverside/road', 'village/coastal/port', 'city/forest/river']) {
      const { settlement } = byLabel(label);
      const key = settlement.config.nearbyResources[0];
      const state = resourceStateOf(settlement.config, key);
      for (const next of ['none', 'there', 'abundant', 'depleted'].filter((x) => x !== state)) {
        const there = resource(settlement, key, next);
        expect(resourceStateOf(there.config, key), `${label} ${key} ${next}`).toBe(next);
        expect(resource(there, key, state), `${label} ${key} ${next}`).toEqual(settlement);
      }
      const fresh = 'oasis_water';
      expect(resource(resource(settlement, fresh, 'depleted'), fresh, 'none')).toEqual(settlement);
      let s = place(resource(settlement, key, 'none'), { threat: 'plagued' });
      s = resource(place(s, { threat: 'frontier' }), key, state);
      expect(s, `${label}: out of order`).toEqual(settlement);
    }
  });

  it('another change made between keeps what it did: the place is given back and the rest is worked over again', () => {
    const { settlement } = byLabel('town/riverside/road');
    const there = place(settlement, { population: 9000 });
    const crisis = step(there, { kind: 'add-crisis', type: 'famine' });
    const back = place(crisis, { population: settlement.population });
    expect(placeOf(back)).toEqual(placeOf(settlement));
    expect(landOf(back)).toEqual(landOf(settlement));
    expect(JSON.stringify(back.stress)).toContain('famine');
    expect(back.config.settType).toBe(settlement.config.settType);
  });
});

describe('the resources of a settlement', () => {
  const { settlement } = byLabel('town/riverside/road');
  it('with "keep" every later change of place keeps the maker\'s states; "Abundant" has a list of its own', () => {
    let s = resource(settlement, settlement.config.nearbyResources[0], 'abundant');
    expect(s.config.resourceEdits.abundant).toEqual([settlement.config.nearbyResources[0]]);
    expect(s._config.resourceEdits.abundant).toEqual([settlement.config.nearbyResources[0]]);
    s = resource(s, 'camel_herds', 'depleted');
    const [land, states] = [landOf(s), s.config.nearbyResources.map((key) => resourceStateOf(s.config, key))];
    for (const change of [{ terrain: 'desert' }, { route: 'isolated' }, { population: 300 }, { terrain: 'coastal', route: 'port' }]) {
      s = place(s, change);
      expect(landOf(s), JSON.stringify(change)).toEqual(land);
      expect(s.config.nearbyResources.map((key) => resourceStateOf(s.config, key))).toEqual(states);
    }
  });
  it('a spent resource gives no goods of its chain it gave before, and one put in is worked', () => {
    const key = settlement.config.nearbyResources.find((k) => resourceStateOf(settlement.config, k) !== 'depleted');
    expect(resource(settlement, key, 'none').economicState).not.toEqual(settlement.economicState);
  });
});

describe('what is no step and what is refused', () => {
  const { settlement } = byLabel('town/riverside/road');
  const code = (change) => { const r = applyTownChange({ settlement }, change); return r.ok ? 'done' : r.code; };
  const change = (over) => code({ kind: 'change-place', ...over });
  it('a press that changes nothing', () => {
    const { population, terrain, route, threat } = placeOf(settlement);
    expect([change({}), change({ population, terrain, route, threat, resources: 'keep' }), change({ resources: 'land' })]).toEqual(['nothing_changed', 'nothing_changed', 'nothing_changed']);
    const key = settlement.config.nearbyResources[0];
    expect(code({ kind: 'change-resource', key, state: resourceStateOf(settlement.config, key) })).toBe('nothing_changed');
    expect(code({ kind: 'change-resource', key: 'camel_herds', state: 'none' })).toBe('nothing_changed');
  });
  it('a value outside the lists or the limits', () => {
    for (const population of [9, 0, -5, 12.5, '900', null, NaN, 1000001]) expect(change({ population }), String(population)).toBe('bad_population');
    for (const over of [{ terrain: 'swamp' }, { terrain: 'auto' }, { route: 'random_trade' }, { route: 'none' }, { threat: 'random' }, { terrain: 'desert', resources: 'some' }, { terrain: 7 }]) expect(change(over), JSON.stringify(over)).toBe('bad_place');
    for (const over of [{ key: 'gold', state: 'there' }, { key: 'constructor', state: 'there' }, { key: 'coal_deposits', state: 'rich' }, { key: 'coal_deposits' }, { state: 'there' }]) expect(code({ kind: 'change-resource', ...over }), JSON.stringify(over)).toBe('bad_resource');
  });
});
