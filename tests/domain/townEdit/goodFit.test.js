// TOWN FIT 2, unit F7 (the chair's ruling of 22:27 UTC on 2026-12-18): THE TRADE GOODS (src/domain/townEdit/goodFit.js,
// tradeGoodsHeld.js). H1: nothing here draws or changes the town (a deep-frozen town; a source of chance that fails when
// asked; Math.random made to fail). H2: every export the simulator wrote from the land or a chain fits the town without
// it, over the fourteen towns of AMEND 1's scripts. H3: nothing is left out of the list for not fitting. Every good the
// fourteen towns hold has a source. Every reason and fact on a town that shows it. The cap and the folding never stop a
// good.
import { describe, it, expect, vi, afterEach, beforeAll } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import {
  goodFit, goodChoices, goodsUniverse, GOOD_REASON_CODES, GOOD_FACT_CODES, MOST_EXPORTS,
} from '../../../src/domain/townEdit/goodFit.js';
import { tradeGoodsHeld, EXPORT_SOURCES, IMPORT_SOURCES } from '../../../src/domain/townEdit/tradeGoodsHeld.js';
import { RESOURCE_DATA } from '../../../src/data/goods/identity.js';
import { SUPPLY_CHAIN_NEEDS } from '../../../src/data/goods/chains.js';

const AMEND_TOWNS = [
  ['thorp', 'plains', 'road'], ['hamlet', 'forest', 'isolated'], ['village', 'hills', 'river'],
  ['village', 'coastal', 'port'], ['town', 'riverside', 'road'], ['town', 'mountain', 'mountain_pass'],
  ['town', 'desert', 'crossroads'], ['city', 'plains', 'crossroads'], ['city', 'coastal', 'port'],
  ['city', 'forest', 'river'], ['metropolis', 'riverside', 'port'], ['metropolis', 'hills', 'road'],
  ['village', 'mountain', 'isolated'], ['town', 'plains', 'port'],
].map(([settType, terrainOverride, tradeRouteAccess], i) => ({
  seed: `amend-m2-${i}`,
  config: { settType, terrainOverride, tradeRouteAccess, culture: 'germanic', monsterThreat: 'moderate' },
}));
const forge = ({ seed, config }) => generateSettlementPipeline(config, null, { seed, customContent: {} });
const MARK = /\s*\((transit|naval route only|taxed by occupation)\)$/;
const codes = (list) => list.map((r) => r.code);
const withConfig = (town, over) => ({ ...town, config: { ...town.config, ...over } });

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const v of Object.values(value)) deepFreeze(v);
  }
  return value;
}

/** @type {any[]} */
let towns = [];
beforeAll(() => { towns = AMEND_TOWNS.map(forge); }, 120000);
afterEach(() => { vi.restoreAllMocks(); });

describe('THE UNIVERSE: the land\'s goods and the chains\' outputs, grouped by the chain\'s need', () => {
  it('holds every good the two give, once, 248 in all, in the flow cards\' eleven groups and their order', () => {
    const labels = goodsUniverse().map((g) => g.label);
    const land = Object.values(RESOURCE_DATA).flatMap((r) => r.tradeGoods || []);
    const made = Object.values(SUPPLY_CHAIN_NEEDS).flatMap((n) => n.chains.flatMap((c) => c.outputs || []));
    expect(new Set(labels)).toEqual(new Set([...land, ...made]));
    expect(labels.length).toBe(new Set(labels).size);
    expect(labels.length).toBe(248);
    const order = Object.keys(SUPPLY_CHAIN_NEEDS);
    const groups = [...new Set(goodsUniverse().map((g) => g.group))];
    expect(groups).toEqual(order);
  });
  it('each good\'s chains make it and each of its resources gives it', () => {
    for (const g of goodsUniverse()) {
      for (const c of g.chains) expect(SUPPLY_CHAIN_NEEDS[c.need].chains.find((x) => x.id === c.chainId).outputs).toContain(g.label);
      for (const rk of g.resources) expect(RESOURCE_DATA[rk].tradeGoods).toContain(g.label);
      expect(g.chains.length + g.resources.length).toBeGreaterThan(0);
    }
  });
});

describe('H2: every export the simulator wrote from the land or a chain fits the town without it', () => {
  it('over the fourteen towns', () => {
    const universe = new Set(goodsUniverse().map((g) => g.label));
    let asked = 0;
    const misfits = [];
    for (const town of towns) {
      for (const e of town.economicState.primaryExports) {
        const plain = e.replace(MARK, '');
        if (!universe.has(plain) || /\(transit\)/.test(e)) continue;
        asked += 1;
        const without = { ...town, economicState: { ...town.economicState, primaryExports: town.economicState.primaryExports.filter((x) => x !== e) } };
        const fit = goodFit(without, plain);
        if (!fit.fits) misfits.push([town.tier, plain, fit.reasons]);
      }
    }
    expect(asked).toBeGreaterThanOrEqual(80);
    expect(misfits).toEqual([]);
  }, 60000);
});

describe('H1: nothing here draws or changes the town', () => {
  it('asks no source of chance and leaves a deep-frozen town as it was', () => {
    const town = forge(AMEND_TOWNS[8]);
    const before = JSON.stringify(town);
    deepFreeze(town);
    const rng = { random: () => { throw new Error('asked for chance'); }, chance: () => { throw new Error('asked for chance'); } };
    vi.spyOn(Math, 'random').mockImplementation(() => { throw new Error('Math.random asked'); });
    for (const g of goodsUniverse().slice(0, 60)) goodFit(town, g.label, { rng });
    goodChoices(town, { search: 'a' });
    tradeGoodsHeld(town);
    expect(JSON.stringify(town)).toBe(before);
  });
});

describe('H3: the list leaves out nothing for not fitting', () => {
  it('offers every good of the universe the town does not send out, misfits with their reasons, in the groups\' order', () => {
    const town = towns[4];
    const list = goodChoices(town);
    const held = new Set(town.economicState.primaryExports.map((e) => e.replace(MARK, '').toLowerCase()));
    const expected = goodsUniverse().filter((g) => !held.has(g.label.toLowerCase())).map((g) => g.label);
    expect(list.groups.flatMap((g) => g.rows.map((r) => r.label))).toEqual(expected);
    expect(list.count).toBe(expected.length);
    const misfits = list.groups.flatMap((g) => g.rows).filter((r) => !r.fit.fits);
    expect(misfits.length).toBeGreaterThan(100);
    expect(misfits.every((r) => r.fit.reasons.length > 0)).toBe(true);
  });
  it('the group and the search narrow, as the list\'s two filters', () => {
    const town = towns[4];
    const food = goodChoices(town, { group: 'food_security' });
    expect(food.groups.map((g) => g.group)).toEqual(['food_security']);
    const searched = goodChoices(town, { search: '  SALTED fish ' });
    expect(searched.groups.flatMap((g) => g.rows.map((r) => r.label))).toContain('Salted fish');
    expect(goodChoices(town, { search: 'no such words at all' }).count).toBe(0);
  });
});

describe('every good a town holds has its source', () => {
  it('over the fourteen towns: every export and every import, none unknown', () => {
    const unknown = [];
    let held = 0;
    for (const town of towns) {
      const goods = tradeGoodsHeld(town);
      expect(goods.exports.map((g) => g.label)).toEqual(town.economicState.primaryExports);
      expect(goods.imports.map((g) => g.label)).toEqual(town.economicState.primaryImports);
      for (const g of [...goods.exports, ...goods.imports]) {
        held += 1;
        if (g.sources[0] === 'unknown') unknown.push(g.label);
      }
      for (const g of goods.exports) expect(g.sources.every((s) => EXPORT_SOURCES.includes(s))).toBe(true);
      for (const g of goods.imports) expect(g.sources.every((s) => IMPORT_SOURCES.includes(s))).toBe(true);
    }
    expect(held).toBe(216); // RE-AIMED 2026-12-23 (the tuning, 3d53e4737e to d4c98b156a): the fourteen towns' own goods, by the houses they hold now; was 236
    expect(unknown).toEqual([]);
  });
  it('a good the maker forced is the maker\'s; a good with no source is returned as unknown, never dropped', () => {
    const town = towns[4];
    const forced = withConfig(town, { _goodsToggles: { 'town_good_Moon cheese': { force: true } } });
    const withGoods = (t, exportsList) => ({ ...t, economicState: { ...t.economicState, primaryExports: exportsList } });
    const goods = tradeGoodsHeld(withGoods(forced, [...town.economicState.primaryExports, 'Moon cheese', 'Star dust']));
    expect(goods.exports.find((g) => g.label === 'Moon cheese').sources).toEqual(['maker']);
    expect(goods.exports.find((g) => g.label === 'Star dust').sources).toEqual(['unknown']);
  });
});

describe('each reason and fact, on a town that shows it', () => {
  it('not in the universe; already held', () => {
    expect(goodFit(towns[4], 'Moon cheese')).toEqual({ label: 'Moon cheese', fits: false, reasons: [{ code: 'not-in-universe' }], facts: [] });
    const held = towns[4].economicState.primaryExports.find((e) => goodsUniverse().some((g) => g.label === e));
    expect(codes(goodFit(towns[4], held).reasons)).toEqual(['already-held']);
  });
  it('an isolated small town sends nothing; a siege sends nothing off the sea, three by sea; an occupation five', () => {
    const isolated = goodChoices(towns[1]);
    expect(isolated.groups.flatMap((g) => g.rows).every((r) => codes(r.fit.reasons).includes('isolated-small'))).toBe(true);
    const label = towns[4].economicState.primaryExports.find((e) => goodsUniverse().some((g) => g.label === e));
    const without = { ...towns[4], economicState: { ...towns[4].economicState, primaryExports: [] } };
    expect(goodFit(without, label).fits).toBe(true);
    expect(codes(goodFit(withConfig(without, { stressTypes: ['under_siege'] }), label).reasons)).toEqual(['under-siege']);
    const port = towns[8];
    const portLabel = port.economicState.primaryExports.find((e) => goodsUniverse().some((g) => g.label === e));
    const portWithout = { ...port, economicState: { ...port.economicState, primaryExports: [] } };
    const bySea = goodFit(withConfig(portWithout, { stressTypes: ['under_siege'] }), portLabel);
    expect(bySea.fits).toBe(true);
    expect(bySea.facts).toContainEqual({ code: 'by-sea-only', most: 3 });
    const occupied = goodFit(withConfig(without, { stressTypes: ['occupied'] }), label);
    expect(occupied.fits).toBe(true);
    expect(occupied.facts).toContainEqual({ code: 'occupied', most: 5 });
  });
  it('the world\'s law: where magic does not work, a good it refuses is refused', () => {
    const dead = withConfig(towns[10], { magicExists: false, priorityMagic: 0 });
    const themed = (town) => new Set(goodChoices(town).groups.flatMap((g) => g.rows).filter((r) => codes(r.fit.reasons).includes('theme')).map((r) => r.label));
    const alive = themed(towns[10]);
    const refused = [...themed(dead)].filter((label) => !alive.has(label));
    expect(refused.length).toBeGreaterThan(0);
    expect([...alive].every((label) => themed(dead).has(label))).toBe(true);
  });
  it('every reason of the land and the chains shows on the fourteen towns, with its facts', () => {
    const seen = new Map();
    for (const town of towns) {
      for (const row of goodChoices(town).groups.flatMap((g) => g.rows)) {
        for (const r of row.fit.reasons) if (!seen.has(r.code)) seen.set(r.code, { town, row, r });
      }
    }
    for (const code of ['no-resource', 'resource-spent', 'no-house-digs', 'no-house-finishes', 'eats-what-it-grows', 'chain-not-at-work', 'chain-sends-two']) {
      expect(seen.has(code), code).toBe(true);
    }
    const { row: noRes, town: noResTown, r: noResReason } = seen.get('no-resource');
    expect(noResReason.resources).toEqual(noRes.resources);
    const near = noResTown.config.nearbyResources || [];
    expect(noRes.resources.some((rk) => near.includes(rk))).toBe(false);
    expect(GOOD_REASON_CODES).toEqual(expect.arrayContaining([...seen.keys()]));
  });
  it('THE CAP AND THE FOLDING ARE FACTS: they never stop a good', () => {
    let cap = 0;
    let folded = 0;
    for (const town of towns) {
      for (const row of goodChoices(town).groups.flatMap((g) => g.rows)) {
        const f = row.fit.facts;
        if (f.some((x) => x.code === 'cap')) { cap += 1; expect(f.find((x) => x.code === 'cap')).toMatchObject({ most: MOST_EXPORTS }); }
        if (f.some((x) => x.code === 'folded')) folded += 1;
        expect(codes(row.fit.reasons).some((c) => GOOD_FACT_CODES.includes(c))).toBe(false);
      }
    }
    expect(cap).toBeGreaterThan(0);
    expect(folded).toBeGreaterThan(0);
    const capped = towns.find((t) => goodChoices(t).groups.flatMap((g) => g.rows).some((r) => r.fit.fits && r.fit.facts.some((x) => x.code === 'cap')));
    expect(capped).toBeTruthy();
  }, 60000);
});
