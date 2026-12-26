/**
 * THE ADAPTER FROM A STORED TOWN TO THE ACCOUNT'S INPUT (SUPPLY ACCOUNT 1; the chair's rulings on A0 and A0b). Each
 * reading on a small record built by hand: the houses by catalogue id or exact name; a house stopped; the grounds and their
 * states; the place; the road's whole partition; the food input; no input changed; the same bytes.
 */
import { describe, it, expect } from 'vitest';
import { supplyTownInputs, MAGICAL_TRADE_IDS } from '../../../src/domain/supply/supplyTownInputs.js';
import { supplyAccount } from '../../../src/domain/supply/supplyAccount.js';
import { SUPPLY_FACTION_WANTS } from '../../../src/data/supplyGoods.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { censusPlan, configOf } from '../../components/pageCensusWalk.shared.mjs';

const FED = { growsMoreThanEats: false, band: 'secure', normalImportPct: 0 };
const rec = ({ tier = 'town', route = 'road', terrain = 'plains', houses = [], native = [], depleted = [], stress = [], intended = [], lines = [], food = FED, magicExists, exports, factionWants } = {}) => ({
  tier,
  config: { tradeRouteAccess: route, terrainType: terrain, nearbyResources: native, nearbyResourcesNative: native, nearbyResourcesNativeDepleted: depleted, stressTypes: stress, intendedStressTypes: intended, ...(magicExists === false ? { magicExists: false } : {}) },
  institutions: houses,
  economicState: { activeChains: lines, ...(food ? { foodSecurity: { foodRecord: food } } : {}), ...(exports ? { primaryExports: exports } : {}), ...(factionWants ? { factionWants } : {}) },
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
    // 2026-12-26 (round 2, road, class 5): by the sea, since the sea's fishing grounds count there alone
    const { input } = supplyTownInputs(rec({ terrain: 'coastal', native: ['stone_quarry', 'grain_fields', 'hunting_grounds', 'fishing_grounds'], depleted: ['grain_fields', 'hunting_grounds', 'fishing_grounds'], lines }));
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

describe('the factions\' wants (list P; the chair, 18:28 UTC: the account reads them from the record\'s own field alone)', () => {
  it('`economicState.factionWants` read as stored, its strings alone, sorted; a record without the field hands on none', () => {
    const { input } = supplyTownInputs(rec({ factionWants: ['Exotic incense', 7, 'Undeclared cattle', 'Exotic incense'] }));
    expect(input.factionWants).toEqual(['Exotic incense', 'Undeclared cattle']);
    expect(supplyTownInputs(rec({})).input.factionWants).toEqual([]);
    expect(supplyTownInputs(rec({ exports: ['Exotic incense'] })).input.factionWants).toEqual([]); // never read from a trade list
  });
  it('THE WRITER (economyReconcilePass, at the demand pass): a born town whose import list carries the pass\'s labels keeps the pass\'s choice whole in the field, every label one of the packs\'; the adapter hands it on', async () => {
    await loadGenerationLawPayloads();
    const row = censusPlan('r2').find((r) => r.seed === 'r2r-town-0');
    const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
    const field = s.economicState.factionWants;
    expect(Array.isArray(field)).toBe(true);
    for (const l of field) expect(Object.keys(SUPPLY_FACTION_WANTS), l).toContain(l);
    const onList = s.economicState.primaryImports.filter((n) => Object.prototype.hasOwnProperty.call(SUPPLY_FACTION_WANTS, n));
    // SAID 2026-12-24: "Incense" on this list is no power's choice. The parishes ask for candles and incense, the town makes candles, and what is left
    // of the label is a word that also stands in the table (finishedGoodsDemand.js, 2026-12-24). The field, which is the pass's choice, doesn't hold it.
    expect(s.economicState.localProduction.map((row) => row.name ?? row)).toContain('Candles and wax');
    expect(onList.filter((n) => !field.includes(n))).toEqual(['Incense']);
    expect(onList.filter((n) => field.includes(n))).toEqual(['Fine wine and amphorae', 'Undeclared wine and oil']); // RE-AIMED 2026-12-23 (the forge's figures set for the opening), was the wine and the stolen silver plate; RE-AIMED 2026-12-22 (the grid's law: other powers, other wants), was the plate and Undeclared wine and oil
    expect(supplyTownInputs(s).input.factionWants).toEqual([...new Set(field)].sort());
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
