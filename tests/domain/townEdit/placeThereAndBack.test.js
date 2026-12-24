/**
 * tests/domain/townEdit/placeThereAndBack.test.js: THERE AND BACK, THE RESOURCES, AND WHAT IS REFUSED (the owner's orders 98 and 99 of 2026-12-24; domain/townEdit/placeChange.js).
 */
import { describe, expect, it } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { applyTownChange as door } from '../../../src/domain/townEdit/door.js';
import { landOf, placeChanges, placeTowns, wayBack, wire } from './placeTowns.js';
import { peopleOfSize, PLACE_SIZES, placeOf, resourceStateOf } from '../../../src/domain/townEdit/placeFit.js';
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
    const { size, population, terrain, route } = all;
    const back = wayBack(town.settlement, all);
    let s = place(place(town.settlement, { size, population }), { terrain, route });
    s = place(place(s, { terrain: back.terrain, route: back.route }), { size: back.size, population: back.population });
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

  // the way back stands in the record, and a record can come from anywhere: a step may name only what the record itself holds
  it.each([[['__proto__', 'touched']], [['constructor', 'prototype', 'touched']], [['constructor', 'touched']], [['config', '__proto__', 'touched']], [['config', 'nowhere', 'touched']], [[]]])(
    'a way back that leads out of the record (%j) is not walked, and the place is given back by its settings', (out) => {
      const { settlement } = byLabel('town/riverside/road');
      const there = place(settlement, { size: 'city', population: 9000 });
      expect(there._config[PLACE_WAS].back.steps.length, 'the control: a way back stands').toBeGreaterThan(0);
      there._config[PLACE_WAS].back.steps.push([out, 'yes']);
      try {
        const back = place(there, { size: settlement.tier, population: settlement.population });
        expect([({}).touched, Object.touched, Object.hasOwn(Object.prototype, 'touched')]).toEqual([undefined, undefined, false]);
        expect(placeOf(back)).toEqual(placeOf(settlement));
        expect(landOf(back)).toEqual(landOf(settlement));
        expect(back._config[PLACE_WAS]).toBeUndefined();
      } finally { delete Object.prototype.touched; delete Object.touched; }
    });

  it('another change made between keeps what it did: the place is given back and the rest is worked over again', () => {
    const { settlement } = byLabel('town/riverside/road');
    const there = place(settlement, { size: 'city', population: 9000 });
    const crisis = step(there, { kind: 'add-crisis', type: 'famine' });
    const back = place(crisis, { size: settlement.tier, population: settlement.population });
    expect(placeOf(back)).toEqual(placeOf(settlement));
    expect(landOf(back)).toEqual(landOf(settlement));
    expect(JSON.stringify(back.stress)).toContain('famine');
    expect(back.config.settType).toBe(settlement.config.settType);
  });
});

describe('the size and the people drawn for it (the owner\'s order 126 of 2026-12-24)', () => {
  const BOUNDS = { thorp: [5, 30], hamlet: [20, 100], village: [75, 400], town: [300, 2500], city: [2000, 15000], metropolis: [15000, 1000000] };
  it('the bounds are the forge\'s own, a metropolis up to where its roll ends', () => {
    expect(Object.fromEntries(PLACE_SIZES.map((size) => [size, Object.values(peopleOfSize(size))]))).toEqual(BOUNDS);
    expect(peopleOfSize('capital')).toBeNull();
  });
  it('both ends of each size are taken, one under and one over are not, and the size is the one pressed whatever the number', () => {
    const { settlement } = byLabel('town/riverside/road');
    for (const [size, [min, max]] of Object.entries(BOUNDS)) {
      for (const population of [min, max]) {
        const there = place(settlement, { size, population });
        expect([there.tier, there.population, there.config.tier, there.config.settType]).toEqual([size, population, size, size]);
      }
      for (const population of [min - 1, max + 1]) {
        const r = applyTownChange({ settlement }, { kind: 'change-place', size, population });
        expect([size, population, r.ok, r.code]).toEqual([size, population, false, 'bad_population']);
      }
    }
  });
  it.each(PLACE_SIZES.map((from) => ({ from })))('from a $from to every other size, and back as it was', ({ from }) => {
    const { settlement } = towns.find((t) => t.settlement.tier === from);
    for (const size of PLACE_SIZES.filter((s) => s !== from)) {
      const there = place(settlement, { size, population: BOUNDS[size][1] - 1 });
      expect(there.tier).toBe(size);
      expect(place(there, { size: from, population: settlement.population }), `${from}, ${size} and back`).toEqual(settlement);
    }
  });
  it('one number under two sizes: the size alone may move', () => {
    const there = place(byLabel('town/riverside/road').settlement, { size: 'town', population: 2200 });
    const city = place(there, { size: 'city', population: 2200 });
    expect([city.tier, city.population]).toEqual(['city', 2200]);
    expect(city.config.nearbyResources).toEqual(there.config.nearbyResources);
  });
  it('a settlement the Realm has carried past its size\'s bounds keeps its own number', () => {
    const grown = { ...wire(byLabel('town/riverside/road').settlement), population: 5200 };
    const there = place(grown, { size: 'town', population: 5200, threat: 'plagued' });
    expect([there.tier, there.population, there.config.monsterThreat]).toEqual(['town', 5200, 'plagued']);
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
    for (const change of [{ terrain: 'desert' }, { route: 'isolated' }, { size: 'village', population: 300 }, { terrain: 'coastal', route: 'port' }]) {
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
    const { size, population, terrain, route, threat } = placeOf(settlement);
    expect([change({}), change({ size, population, terrain, route, threat, resources: 'keep' }), change({ resources: 'land' })]).toEqual(['nothing_changed', 'nothing_changed', 'nothing_changed']);
    const key = settlement.config.nearbyResources[0];
    expect(code({ kind: 'change-resource', key, state: resourceStateOf(settlement.config, key) })).toBe('nothing_changed');
    expect(code({ kind: 'change-resource', key: 'camel_herds', state: 'none' })).toBe('nothing_changed');
  });
  it('a value outside the lists or the limits', () => {
    for (const population of [299, 0, -5, 412.5, '900', null, NaN, undefined, 2501, 1000001]) expect(change({ size: 'town', population }), String(population)).toBe('bad_population');
    // the size and its people go together, and neither is taken without the other
    for (const over of [{ population: 900 }, { size: 'city' }]) expect(change(over), JSON.stringify(over)).toBe('bad_population');
    for (const size of ['capital', 'Town', '', null, 7, ['town'], 'constructor']) expect(change({ size, population: 900 }), String(size)).toBe('bad_place');
    for (const over of [{ terrain: 'swamp' }, { terrain: 'auto' }, { route: 'random_trade' }, { route: 'none' }, { threat: 'random' }, { terrain: 'desert', resources: 'some' }, { terrain: 7 }]) expect(change(over), JSON.stringify(over)).toBe('bad_place');
    for (const over of [{ key: 'gold', state: 'there' }, { key: 'constructor', state: 'there' }, { key: 'coal_deposits', state: 'rich' }, { key: 'coal_deposits' }, { state: 'there' }]) expect(code({ kind: 'change-resource', ...over }), JSON.stringify(over)).toBe('bad_resource');
  });
});
