// TOWN WEIGHT 1: the rule of weight (the chair's Z-9 point 8, corrected by its ruling of 21:05 UTC on 2026-12-18), as
// one function that draws nothing and changes nothing it is handed. The worked examples of Z-9 point 8, figure for
// figure, under the settings as first ruled (FIRST); the stops on piling up, one case each; order never matters; taking
// one out returns the town's own figures exactly; a town with nothing too big comes out as it went in; the shares always
// sum to 100 and none is negative; then the corrections of 21:05 UTC, points 1 to 6, 8 and 9.
import { describe, it, expect } from 'vitest';
import { weighTown, WEIGHT_SETTINGS } from '../../../src/domain/townEdit/townWeight.js';
import { sizesFromTown } from '../../../src/domain/townEdit/weightSizes.js';
import { workingOf } from '../../../src/domain/townEdit/weightWorking.js';
import { INCOME_LINE_HOUSES, NO_HOUSE_LINES } from '../../../src/domain/townEdit/weightIncomeLines.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { readFileSync } from 'node:fs';

const deepFreeze = (o) => {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    Object.freeze(o);
    for (const v of Object.values(o)) deepFreeze(v);
  }
  return o;
};

// The village of the worked examples: Council 45, Elders 30, Temple 25.
const village = (names = [], over = {}) => deepFreeze({
  tier: 'village',
  institutions: [{ name: 'Farmland' }, { name: 'Parish church' }, ...names.map((name) => ({ name }))],
  powerStructure: { factions: [
    { faction: 'Council', power: 45, isGoverning: true },
    { faction: 'Elders', power: 30 },
    { faction: 'Temple', power: 25 },
  ] },
  economicState: { prosperity: 'Poor', incomeSources: [
    { source: 'Harvest', percentage: 80 }, { source: 'Market Taxes', percentage: 20 },
  ] },
  config: { tradeRouteAccess: 'road', nearbyResources: ['grain_fields'], stressTypes: [] },
  npcs: names.map((name) => ({ id: `npc_${name}`, institution: { key: name } })),
  ...over,
});

const shares = (r) => r.powers.map((p) => p.power);
// The settings as first ruled at Z-9 point 8, under which its worked examples were written.
const FIRST = { politicalWeight: false, civicToSeat: false, passersNeedRoad: false, roadBacking: false };
const W = (town, given = {}) => weighTown(town, { ...FIRST, ...given });
const sum = (xs) => xs.reduce((a, b) => a + b, 0);

// Three sizes above a village (metropolis): Banking district, Gambling district, Colosseum/arena,
// Multiple theaters, International trade center. Two sizes (city): Gambling halls. One (town): Town council.
const THREE = ['Banking district', 'Gambling district', 'Colosseum/arena', 'Multiple theaters', 'International trade center'];

describe('sizesFromTown: how many sizes an institution stands above or below the town', () => {
  it('reads the catalogue: the smallest size that lists the name, and the largest', () => {
    expect(sizesFromTown('Banking district', 'village')).toMatchObject({ floor: 'metropolis', above: 3, below: 0 });
    expect(sizesFromTown('Gambling halls', 'village')).toMatchObject({ floor: 'city', above: 2 });
    expect(sizesFromTown('Town council', 'village')).toMatchObject({ floor: 'town', above: 1 });
    expect(sizesFromTown('Farmland', 'village')).toMatchObject({ above: 0, below: 0 });
    expect(sizesFromTown('Farmland', 'metropolis')).toMatchObject({ ceiling: 'village', below: 3 });
    expect(sizesFromTown('No such house', 'village')).toBeNull();
  });
});

describe('the worked examples of Z-9 point 8, figure for figure', () => {
  it('one institution three sizes too big: 60, 18, 12, 10', () => {
    const r = W(village(['Banking district']));
    expect(r.powers.map((p) => [p.faction, p.power])).toEqual([
      ['Banking district', 60], ['Council', 18], ['Elders', 12], ['Temple', 10],
    ]);
    expect(r.powers[0]).toMatchObject({ own: true, institution: 'Banking district', person: 'npc_Banking district' });
  });
  it('two of them: 38, 38, 11, 7, 6', () => {
    expect(shares(W(village(THREE.slice(0, 2))))).toEqual([38, 38, 11, 7, 6]);
  });
  it('five: about 18 each, the village\'s own powers 11 between them', () => {
    const r = W(village(THREE));
    const own = r.powers.filter((p) => p.own).map((p) => p.power);
    expect(own).toHaveLength(5);
    own.forEach((s) => expect(s === 17 || s === 18).toBe(true));
    expect(sum(r.powers.filter((p) => !p.own).map((p) => p.power))).toBe(11);
  });
  it('one at two sizes: 43, 26, 17, 14', () => {
    expect(shares(W(village(['Gambling halls'])))).toEqual([43, 26, 17, 14]);
  });
  it('one a single size too big that backs the Council: 56, 24, 20', () => {
    const r = W(village(['Town council']));
    expect(r.powers.map((p) => [p.faction, p.power])).toEqual([['Council', 56], ['Elders', 24], ['Temple', 20]]);
  });
  it('the first cut off from trade (needs a good the town lacks, the road closed): 43, 26, 17, 14', () => {
    const r = W(village(['Banking district'], { config: { tradeRouteAccess: 'isolated', nearbyResources: [], stressTypes: [] } }));
    expect(shares(r)).toEqual([43, 26, 17, 14]);
    expect(r.institutions.find((i) => i.name === 'Banking district')).toMatchObject({ working: 0.5, workingReason: 'needs-good-road-poor' });
  });
  it('the first under siege: 45, 30, 25', () => {
    const r = W(village(['Banking district'], { config: { tradeRouteAccess: 'road', nearbyResources: [], stressTypes: ['under_siege'] } }));
    expect(shares(r)).toEqual([45, 30, 25]);
    expect(r.institutions.find((i) => i.name === 'Banking district')).toMatchObject({ working: 0, workingReason: 'needs-good-siege' });
  });
});

describe('a one-size share whose kind the town lacks (the setting of rule (b))', () => {
  // A gambling district (backs criminal 0.6, merchant 0.4; fallback merchant) one size too big for a city that holds
  // neither a criminal nor a merchant power.
  const city = () => village(['Gambling district'], { tier: 'city' });
  it('by default a power of the institution\'s own', () => {
    const r = W(city());
    expect(r.powers.map((p) => [p.faction, p.power])).toEqual([['Council', 36], ['Elders', 24], ['Temple', 20], ['Gambling district', 20]]);
  });
  it('with lackingKind "governing", the governing power', () => {
    const r = W(city(), { lackingKind: 'governing' });
    expect(r.powers.map((p) => [p.faction, p.power])).toEqual([['Council', 56], ['Elders', 24], ['Temple', 20]]);
  });
});

describe('the settings as ruled at 21:05 UTC (points 2, 3 and 9), now the defaults', () => {
  it('the defaults: 25, 75, 150, the ceiling 150, the half; passers need the road; political weight; public works to the seat', () => {
    expect(WEIGHT_SETTINGS).toEqual({
      bySize: [0, 25, 75, 150], ceiling: 150, poorRoadFactor: 0.5, siegeFactor: 0, plagueFactor: 0.5, occupiedFactor: 0.5,
      passersNeedRoad: true, lackingKind: 'own', politicalWeight: true, civicToSeat: true, roadBacking: true,
    });
  });
  it('by political weight, for POWER only: a bank of 3 whole, hired blades of 1 a third; income not scaled', () => {
    const r = weighTown(village([], { tier: 'thorp', institutions: [{ name: 'Banking district' }, { name: 'Hired blades' }] }));
    const at = Object.fromEntries(r.institutions.map((i) => [i.name, i]));
    expect(at['Banking district']).toMatchObject({ powerWeight: 150, incomeWeight: 150 });
    // hired blades three sizes too big: 150; political weight 1 of 3 -> 50 of power; backing military 0.6, criminal 0.4 -> 60 of income
    expect(at['Hired blades'].powerWeight).toBe(50);
    expect(at['Hired blades'].incomeWeight).toBeCloseTo(60, 10);
  });
  it('the owner\'s own example under it: a gambling district carries the catalogue\'s full weight', () => {
    const r = weighTown(village(['Gambling district']));
    expect(r.institutions.find((i) => i.name === 'Gambling district')).toMatchObject({ powerWeight: 150 });
  });
  it('public works to the seat: a public work two sizes or more too big feeds the governing power', () => {
    const thorp = village([], { tier: 'thorp', institutions: [{ name: 'Aqueduct or water system' }] });
    const r = weighTown(thorp);
    expect(r.powers.some((p) => p.own)).toBe(false);
    // 150 times 2 of 3 = 100 to the Council: 145, 30, 25 of 200
    expect(r.powers[0]).toEqual({ faction: 'Council', power: 73 });
    expect(weighTown(thorp, { civicToSeat: false }).powers[0]).toMatchObject({ faction: 'Aqueduct or water system', own: true });
  });
});

describe('point 1: only an institution that depends on trade stops or is diminished', () => {
  const none = { siege: false, plague: false, occupied: false, roadPoor: false, resources: [], institutions: [] };
  it('a house that needs no traded good works in full in every state', () => {
    for (const state of [{ siege: true }, { plague: true }, { occupied: true }, { roadPoor: true }]) {
      expect(workingOf('Parish church', { ...none, ...state }, WEIGHT_SETTINGS)).toEqual({ working: 1, reason: 'no-trade-dependence' });
    }
  });
  it('one that needs a good the town supplies works in full in every state', () => {
    expect(workingOf('Banking district', { ...none, siege: true, resources: ['precious_metals'] }, WEIGHT_SETTINGS)).toEqual({ working: 1, reason: 'good-supplied' });
  });
  it('one that depends on trade: siege nothing, road closed half, plague half, occupied half', () => {
    const w = (state) => workingOf('Banking district', { ...none, ...state }, WEIGHT_SETTINGS);
    expect(w({})).toEqual({ working: 1, reason: 'needs-good-trade-open' });
    expect(w({ siege: true })).toEqual({ working: 0, reason: 'needs-good-siege' });
    expect(w({ roadPoor: true })).toEqual({ working: 0.5, reason: 'needs-good-road-poor' });
    expect(w({ plague: true })).toEqual({ working: 0.5, reason: 'needs-good-plague' });
    expect(w({ occupied: true })).toEqual({ working: 0.5, reason: 'needs-good-occupied' });
  });
  it('where two hold, the lower', () => {
    const w = (state) => workingOf('Banking district', { ...none, ...state }, WEIGHT_SETTINGS).working;
    expect(w({ siege: true, plague: true })).toBe(0);
    expect(w({ plague: true, roadPoor: true })).toBe(0.5);
    expect(w({ plague: true }, { plagueFactor: 0.25 })).toBe(0.5);
    expect(workingOf('Banking district', { ...none, plague: true, roadPoor: true }, { ...WEIGHT_SETTINGS, plagueFactor: 0.25 }).working).toBe(0.25);
  });
  it('a house that lives on passers depends on trade (the setting on); off, it works in full', () => {
    const at = { ...none, roadPoor: true };
    expect(workingOf('Gambling district', at, WEIGHT_SETTINGS)).toEqual({ working: 0.5, reason: 'passers-road-poor' });
    expect(workingOf('Gambling district', at, { ...WEIGHT_SETTINGS, passersNeedRoad: false })).toEqual({ working: 1, reason: 'no-trade-dependence' });
  });
  it('the crises are read by the simulator\'s own names, from the settings or from the record', () => {
    const fromRecord = village(['Banking district'], { config: { tradeRouteAccess: 'road', nearbyResources: [] }, stress: [{ type: 'plague_onset' }] });
    expect(weighTown(fromRecord).institutions.find((i) => i.name === 'Banking district')).toMatchObject({ working: 0.5, workingReason: 'needs-good-plague' });
    const occupied = village(['Banking district'], { config: { tradeRouteAccess: 'road', nearbyResources: [], stressTypes: ['occupied'] } });
    expect(weighTown(occupied).institutions.find((i) => i.name === 'Banking district')).toMatchObject({ working: 0.5 });
  });
  it('an institution too big that needs no traded good keeps its weight under siege', () => {
    const r = W(village(['Town council'], { config: { tradeRouteAccess: 'road', nearbyResources: [], stressTypes: ['under_siege'] } }));
    expect(r.powers.map((p) => [p.faction, p.power])).toEqual([['Council', 56], ['Elders', 24], ['Temple', 20]]);
  });
});

describe('the chair\'s ruling of 21:36 UTC: A and C', () => {
  const none = { siege: false, plague: false, occupied: false, roadPoor: false, resources: [], institutions: [] };
  const all = { siege: true, plague: true, occupied: true, roadPoor: true, resources: [], institutions: [] };
  it('A (1): a house of defence or order works in full in every state, by the catalogue\'s own class', () => {
    for (const name of ['Town walls', 'Town watch', 'Garrison', 'Citizen militia', 'Barracks', 'Small prison/stocks']) {
      expect(workingOf(name, all, WEIGHT_SETTINGS)).toEqual({ working: 1, reason: 'defence-or-order' });
    }
  });
  it('A (2): a granary works in full in every state', () => {
    for (const name of ['Town granary', 'City granaries', 'State granary complex']) {
      expect(workingOf(name, all, WEIGHT_SETTINGS)).toEqual({ working: 1, reason: 'granary' });
    }
  });
  it('A (3): a mill is self-supplied where the town grows its own grain, by the market\'s read; else it depends on trade', () => {
    expect(workingOf('Mills (2-5)', { ...all, institutions: [{ name: 'Farmland' }] }, WEIGHT_SETTINGS)).toEqual({ working: 1, reason: 'good-supplied' });
    expect(workingOf('Weekly market', { ...all, institutions: [{ name: 'Farmland' }] }, WEIGHT_SETTINGS)).toEqual({ working: 1, reason: 'good-supplied' });
    expect(workingOf('Mills (2-5)', all, WEIGHT_SETTINGS)).toMatchObject({ working: 0 });
    expect(workingOf('Mills (2-5)', { ...none, resources: ['grain_fields'], siege: true }, WEIGHT_SETTINGS)).toMatchObject({ working: 1 });
  });
  // A city on a closed road (banking houses are of its size): Council 45 (governing), Merchant Guilds 30, Temple 25; banking houses (needs precious
  // metals, backs the merchants, political weight 2) and a parish church (backs the temple, 2).
  const town = (over = {}) => village([], {
    tier: 'city', institutions: [{ name: 'Banking houses' }, { name: 'Parish church' }],
    powerStructure: { factions: [{ faction: 'Council', power: 45, isGoverning: true }, { faction: 'Merchant Guilds', power: 30 }, { faction: 'Temple', power: 25 }] },
    config: { tradeRouteAccess: 'isolated', nearbyResources: [], stressTypes: [] }, ...over,
  });
  it('C: on a closed road a house that half works backs its power by half', () => {
    // slices: banking houses 2 of 4 = 50 to the merchants; working half, so the merchants give up 25: 45, 5, 25 of 75
    expect(weighTown(town()).powers.map((p) => [p.faction, p.power])).toEqual([['Council', 60], ['Temple', 33], ['Merchant Guilds', 7]]);
  });
  it('C: for the road closed alone; under siege, plague or occupation the rule adds nothing to power', () => {
    for (const stressTypes of [['under_siege'], ['plague_onset'], ['occupied']]) {
      const t = town({ config: { tradeRouteAccess: 'road', nearbyResources: [], stressTypes } });
      expect(weighTown(t).powers.map((p) => p.power)).toEqual([45, 30, 25]);
    }
  });
  it('C: off with roadBacking false', () => {
    expect(weighTown(town(), { roadBacking: false }).powers.map((p) => p.power)).toEqual([45, 30, 25]);
  });
});

describe('a black market works in full in every state (the chair, 19:39 UTC)', () => {
  it('under siege and on a closed road, by catalogue id', () => {
    const at = { siege: true, plague: true, occupied: true, roadPoor: true, resources: [], institutions: [] };
    for (const name of ['Black market', 'Black market bazaar']) {
      expect(workingOf(name, at, WEIGHT_SETTINGS)).toEqual({ working: 1, reason: 'black-market' });
    }
    expect(workingOf('Banking district', at, WEIGHT_SETTINGS)).toMatchObject({ working: 0 });
  });
});

describe('income: the same weights among the town\'s incomes', () => {
  it('a line of the institution\'s own where the town has no line of its kind, the lines to 100', () => {
    const r = weighTown(village(['Banking district']));
    expect(r.incomes).toEqual([
      { source: 'Banking district', percentage: 60, institution: 'Banking district' },
      { source: 'Harvest', percentage: 32 },
      { source: 'Market Taxes', percentage: 8 },
    ]);
  });
  it('the line follows the working factor', () => {
    const r = weighTown(village(['Banking district'], { config: { tradeRouteAccess: 'road', nearbyResources: [], stressTypes: ['under_siege'] } }));
    expect(r.incomes).toEqual([{ source: 'Harvest', percentage: 80 }, { source: 'Market Taxes', percentage: 20 }]);
  });
  it('point 4: the weight joins the simulator\'s own line for its kind, which follows how far the house works', () => {
    const guilds = (stressTypes) => village(['Craft guilds (100-150+)'], {
      economicState: { prosperity: 'Poor', incomeSources: [{ source: 'Harvest', percentage: 72 }, { source: 'Guild Licensing', percentage: 28 }] },
      config: { tradeRouteAccess: 'road', nearbyResources: [], stressTypes },
    });
    // three sizes too big, craft 1: 150 joins Guild Licensing (28 + 150 of 250 = 71.2), no line of its own
    expect(weighTown(guilds([])).incomes).toEqual([{ source: 'Guild Licensing', percentage: 71 }, { source: 'Harvest', percentage: 29 }]);
    // under plague the house half works: (28 + 150) / 2 = 89 of 161
    expect(weighTown(guilds(['plague_onset'])).incomes).toEqual([{ source: 'Guild Licensing', percentage: 55 }, { source: 'Harvest', percentage: 45 }]);
    // under siege it does not work: its line goes
    expect(weighTown(guilds(['under_siege'])).incomes).toEqual([{ source: 'Harvest', percentage: 100 }]);
  });
  it('point 5: income by the share of the backing that trades; a public work adds no line', () => {
    const thorp = village([], { tier: 'thorp', institutions: [{ name: 'Aqueduct or water system' }] });
    expect(weighTown(thorp).incomes).toEqual(thorp.economicState.incomeSources);
    expect(weighTown(thorp).institutions[0]).toMatchObject({ incomeWeight: 0 });
  });
  it('point 8: a house of the town\'s own size: the churches keep their lines under siege, the lines trade feeds go', () => {
    const port = village(['Docks/port facilities'], {
      institutions: [{ name: 'Farmland' }, { name: 'Parish church' }, { name: 'Docks/port facilities' }], tier: 'town',
      economicState: { prosperity: 'Poor', incomeSources: [{ source: 'Port Duties', percentage: 50 }, { source: 'Church Tithes', percentage: 20 }, { source: 'Harvest', percentage: 30 }] },
      config: { tradeRouteAccess: 'port', nearbyResources: [], stressTypes: ['under_siege'] },
    });
    expect(weighTown(port).incomes).toEqual([{ source: 'Harvest', percentage: 60 }, { source: 'Church Tithes', percentage: 40 }]);
    expect(weighTown(port).powers.map((p) => p.power)).toEqual([45, 30, 25]);
  });
  it('point 4: every line the simulator can make is on the list or is named as no house\'s', () => {
    const listed = new Set([...Object.keys(INCOME_LINE_HOUSES), ...NO_HOUSE_LINES]);
    // the lines written in the simulator's income code
    const written = new Set();
    for (const f of ['src/generators/economy/economicState.js', 'src/generators/economy/incomeLineSiblings.js', 'src/domain/criminalIncome.js']) {
      const text = readFileSync(f, 'utf8');
      for (const m of text.matchAll(/source:([^,\n]*)/g)) for (const q of m[1].matchAll(/'([^']+)'/g)) written.add(q[1]);
      for (const m of text.matchAll(/'((?:[A-Z][\w']* )*(?:Revenue|\(untaxed\)))'/g)) written.add(m[1]);
    }
    written.add('Local Trades');
    // "<good> Trade", a custom good the maker forces in (economicState.js, `goodName + ' Trade'`): no house's, as the list's head names it
    written.delete(' Trade');
    for (const x of ['forced', 'cascade', 'custom', 'faction_boost', 'staple.substitute', 'staple.bread_share']) written.delete(x);
    // and the lines forged towns hold
    for (const settType of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) {
      for (const [tradeRouteAccess, priorityMagic, selectedStresses] of [['road', 90, []], ['port', 20, ['under_siege']], ['isolated', 60, ['plague_onset']]]) {
        const s = generateSettlementPipeline({ settType, tradeRouteAccess, priorityMagic, priorityCriminal: 85, culture: 'germanic', selectedStressesRandom: false, selectedStresses }, null, { seed: `weight-lines-${settType}-${tradeRouteAccess}`, customContent: {} });
        for (const l of s.economicState?.incomeSources || []) written.add(l.source);
      }
    }
    expect([...written].filter((l) => !listed.has(l)).sort()).toEqual([]);
  });
});

describe('the stops on piling up (Z-9 point 8, (f)), one case each', () => {
  it('too small for the town: it weighs nothing, however many there are', () => {
    const metro = village([], { tier: 'metropolis' });
    const many = village(['Wayside shrine', 'Stable yard', 'Pack animal trader'], { tier: 'metropolis' });
    expect(W(many).powers).toEqual(W(metro).powers);
    expect(W(many).institutions.filter((i) => i.sizesBelow > 0).every((i) => i.powerWeight === 0)).toBe(true);
  });
  it('in a ladder only the larger form weighs (a banking district beside banking houses)', () => {
    const r = W(village(['Banking district', 'Banking houses'], { tier: 'hamlet' }));
    const houses = r.institutions.find((i) => i.name === 'Banking houses');
    expect(houses).toMatchObject({ powerWeight: 0, incomeWeight: 0, countedApart: 'larger-form-stands' });
    expect(r.powers.filter((p) => p.own).map((p) => p.faction)).toEqual(['Banking district']);
  });
  it('no institution weighs twice: the same name twice counts once', () => {
    expect(W(village(['Banking district', 'Banking district']))).toEqual(W(village(['Banking district'])));
  });
  it('prosperity moves one step at most, once, whatever the number', () => {
    expect(W(village(['Banking district'])).prosperity).toEqual({ before: 'Poor', after: 'Moderate' });
    expect(W(village(THREE)).prosperity).toEqual({ before: 'Poor', after: 'Moderate' });
    expect(W(village([])).prosperity).toEqual({ before: 'Poor', after: 'Poor' });
  });
  it('point 6: the step is counted from the town without them, so the simulator\'s own move and the rule\'s never add', () => {
    const t = village(['Banking district'], { economicState: { prosperity: 'Moderate', incomeSources: [{ source: 'Harvest', percentage: 100 }] } });
    expect(W(t).prosperity).toEqual({ before: 'Moderate', after: 'Comfortable' });
    expect(weighTown(t, FIRST, { prosperityWithout: 'Poor' }).prosperity).toEqual({ before: 'Moderate', after: 'Moderate' });
  });
  it('the order in which institutions were added never matters', () => {
    const a = W(village(THREE));
    const b = W(village([...THREE].reverse()));
    expect(b.powers).toEqual(a.powers);
    expect(b.incomes).toEqual(a.incomes);
  });
  it('taking one out puts every figure back exactly', () => {
    const before = W(village(['Banking district']));
    const plusOne = W(village(['Banking district', 'Gambling halls']));
    expect(plusOne.powers).not.toEqual(before.powers);
    expect(W(village(['Banking district']))).toEqual(before);
  });
});

describe('a town with nothing too big comes out as it went in', () => {
  it('the powers, the incomes and the prosperity unchanged', () => {
    const t = village(['Wayside inn']);
    const r = weighTown(t);
    expect(r.powers.map((p) => [p.faction, p.power])).toEqual(t.powerStructure.factions.map((f) => [f.faction, f.power]));
    expect(r.incomes).toEqual(t.economicState.incomeSources);
    expect(r.prosperity).toEqual({ before: 'Poor', after: 'Poor' });
  });
});

describe('the guarantees (Q2, Q4)', () => {
  it('draws nothing and changes nothing it is handed (the town deep-frozen; two calls equal)', () => {
    const t = village(THREE);
    const json = JSON.stringify(t);
    expect(() => weighTown(t)).not.toThrow();
    expect(weighTown(t)).toEqual(weighTown(t));
    expect(JSON.stringify(t)).toBe(json);
  });
  it('the shares sum to 100 and none is negative, across counts and settings', () => {
    for (let n = 0; n <= THREE.length; n += 1) {
      for (const settings of [WEIGHT_SETTINGS, { ...WEIGHT_SETTINGS, bySize: [0, 50, 100, 200], ceiling: 200 }]) {
        const r = weighTown(village(THREE.slice(0, n)), settings);
        expect(sum(shares(r))).toBe(100);
        expect(sum(r.incomes.map((l) => l.percentage))).toBe(100);
        expect(r.powers.every((p) => p.power >= 0) && r.incomes.every((l) => l.percentage >= 0)).toBe(true);
      }
    }
  });
});
