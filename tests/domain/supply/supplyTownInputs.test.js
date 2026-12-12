/**
 * THE ADAPTER FROM A STORED TOWN TO THE ACCOUNT'S INPUT (SUPPLY ACCOUNT 1; the chair's rulings on A0 and A0b). Each
 * reading on a small record built by hand: the houses by catalogue id or exact name; a house stopped; the grounds and their
 * states; the place; the road's whole partition; the food input; no input changed; the same bytes.
 */
import { describe, it, expect } from 'vitest';
import { supplyTownInputs, MAGICAL_TRADE_IDS } from '../../../src/domain/supply/supplyTownInputs.js';
import { supplyAccount } from '../../../src/domain/supply/supplyAccount.js';

const FED = { growsMoreThanEats: false, band: 'secure', normalImportPct: 0 };
const rec = ({ tier = 'town', route = 'road', terrain = 'plains', houses = [], native = [], depleted = [], stress = [], intended = [], lines = [], food = FED, magicExists, exports } = {}) => ({
  tier,
  config: { tradeRouteAccess: route, terrainType: terrain, nearbyResources: native, nearbyResourcesNative: native, nearbyResourcesNativeDepleted: depleted, stressTypes: stress, intendedStressTypes: intended, ...(magicExists === false ? { magicExists: false } : {}) },
  institutions: houses,
  economicState: { activeChains: lines, ...(food ? { foodSecurity: { foodRecord: food } } : {}), ...(exports ? { primaryExports: exports } : {}) },
});
const roadOf = (o) => supplyTownInputs(rec(o)).input.road;

describe('the houses', () => {
  it('by catalogue id, else by the exact name; a row that is neither stands apart, unresolved', () => {
    const { input, unresolved } = supplyTownInputs(rec({ houses: [{ name: 'Mill', catalogId: 'mill' }, { name: 'Fuller' }, { name: 'A tannery of my own' }] }));
    expect(input.houses).toEqual([{ id: 'fuller', at: 'work' }, { id: 'mill', at: 'work' }, { id: 'unresolved:A tannery of my own', at: 'work' }]);
    expect(unresolved).toEqual(['A tannery of my own']);
  });
  it('a house whose effective status is not active is stopped; an id twice is one house, stopped if either row is', () => {
    const { input } = supplyTownInputs(rec({ houses: [{ name: 'Mill', catalogId: 'mill', status: 'destroyed' }, { name: 'Fuller' }, { name: 'Fuller', status: 'vacant' }] }));
    expect(input.houses).toEqual([{ id: 'fuller', at: 'stopped' }, { id: 'mill', at: 'stopped' }]);
  });
  it('the account counts an unresolved house with no recipe', () => {
    const a = supplyAccount(supplyTownInputs(rec({ houses: [{ name: 'A tannery of my own' }] })).input);
    expect(a.noRecipe).toEqual(['unresolved:A tannery of my own']);
  });
});

describe('the grounds', () => {
  it('sound, spent, and a spent ground lifted by magic in full or in part, read from the line on it', () => {
    const lines = [
      { chainId: 'grain', resourceKey: 'grain_fields', status: 'magically_sustained', magicNote: 'n' },
      { chainId: 'hunting', resourceKey: 'hunting_grounds', status: 'vulnerable', magicNote: 'n' },
    ];
    const { input } = supplyTownInputs(rec({ native: ['stone_quarry', 'grain_fields', 'hunting_grounds', 'fishing_grounds'], depleted: ['grain_fields', 'hunting_grounds', 'fishing_grounds'], lines }));
    expect(input.grounds).toEqual([
      { key: 'fishing_grounds', state: 'spent' }, { key: 'grain_fields', state: 'lifted' },
      { key: 'hunting_grounds', state: 'liftedInPart' }, { key: 'stone_quarry', state: 'sound' },
    ]);
  });
});

describe('the place', () => {
  it('the water, the route and the terrain as keys', () => {
    expect(supplyTownInputs(rec({ route: 'river', terrain: 'forest' })).input.place).toEqual(['route:river', 'terrain:forest', 'water:river']);
  });
});

describe('the road: the whole partition', () => {
  it('an ordinary route is open', () => {
    for (const route of ['road', 'river', 'crossroads', 'port']) expect(roadOf({ route })).toBe('open');
  });
  it('isolated: a thorp or a hamlet is closed; a village or larger on its poor road is open', () => {
    expect(roadOf({ route: 'isolated', tier: 'thorp' })).toBe('closed');
    expect(roadOf({ route: 'isolated', tier: 'hamlet' })).toBe('closed');
    expect(roadOf({ route: 'isolated', tier: 'village' })).toBe('open');
    expect(roadOf({ route: 'isolated', tier: 'town' })).toBe('open');
  });
  it('a siege closes the road, by the stress or the intended stress, but at a port the sea stays open', () => {
    expect(roadOf({ stress: ['under_siege'] })).toBe('closed');
    expect(roadOf({ intended: ['under_siege'] })).toBe('closed');
    expect(roadOf({ route: 'isolated', tier: 'village', stress: ['under_siege'] })).toBe('closed');
    expect(roadOf({ route: 'port', stress: ['under_siege'] })).toBe('open');
  });
  it('magical trade opens it, by the four exact ids alone, and never where magic is dead', () => {
    expect(MAGICAL_TRADE_IDS).toHaveLength(4);
    expect(roadOf({ route: 'isolated', tier: 'thorp', houses: [{ name: 'Teleportation circle', catalogId: 'teleportation_circle' }] })).toBe('open');
    expect(roadOf({ stress: ['under_siege'], houses: [{ name: 'Teleportation circle' }] })).toBe('open');
    expect(roadOf({ route: 'isolated', tier: 'thorp', houses: [{ name: 'Planar curio stall' }] })).toBe('closed');
    expect(roadOf({ route: 'isolated', tier: 'thorp', magicExists: false, houses: [{ name: 'Teleportation circle', catalogId: 'teleportation_circle' }] })).toBe('closed');
  });
});

describe('the food input', () => {
  it('over where the record offers a surplus; short where a gap remains or food comes in; else fed; a record with none refused', () => {
    const f = (food) => supplyTownInputs(rec({ food })).input.food;
    expect(f({ growsMoreThanEats: true, band: 'secure', normalImportPct: 0 })).toBe('over');
    expect(f({ growsMoreThanEats: true, band: 'famine', normalImportPct: 0 })).toBe('short');
    expect(f({ growsMoreThanEats: false, band: 'pressured', normalImportPct: 0 })).toBe('short');
    expect(f({ growsMoreThanEats: false, band: 'secure', normalImportPct: 12 })).toBe('short');
    expect(f({ growsMoreThanEats: false, band: 'secure', normalImportPct: 0 })).toBe('fed');
    expect(() => f(null)).toThrow(/food record/);
  });
});

describe('the export list (unit X, E-105 point 4 (c) (v))', () => {
  it('read through the goods\' table letter for letter, a code\'s trailing mark struck: the carried goods alone, sorted; a service, a condition, a class name or an unresolved name is not handed on', () => {
    const exports = ['Salt', 'Raw hides (transit)', 'Boots and shoes', 'Legal services', 'Fresh water (local oasis unavailable)', 'Preserved foods', 'Hides, sort of', 'Salt', 'Raw hide'];
    expect(supplyTownInputs(rec({ exports })).input.listed).toEqual(['boots', 'raw_hides', 'salt']);
    expect(supplyTownInputs(rec({})).input.listed).toEqual([]);
    expect(supplyTownInputs(rec({ exports: ['Salt', 7, null] })).input.listed).toEqual(['salt']);
  });
});

describe('the laws of a reader', () => {
  it('no input changed, and the same bytes whatever the order of the rows', () => {
    const r = rec({ houses: [{ name: 'Mill', catalogId: 'mill' }, { name: 'Fuller' }], native: ['stone_quarry', 'grain_fields'] });
    const before = JSON.stringify(r);
    const one = JSON.stringify(supplyTownInputs(r));
    expect(JSON.stringify(r)).toBe(before);
    const flipped = { ...r, institutions: [...r.institutions].reverse(), config: { ...r.config, nearbyResourcesNative: [...r.config.nearbyResourcesNative].reverse() } };
    expect(JSON.stringify(supplyTownInputs(flipped))).toBe(one);
  });
});
