// TOWN WEIGHT 1 (W1): the rule of weight (the chair's Z-9 point 8), as one function that draws nothing and
// changes nothing it is handed. The worked examples of Z-9 point 8, figure for figure; the stops on piling up,
// one case each; order never matters; taking one out returns the town's own figures exactly; a town with nothing
// too big comes out as it went in; the shares always sum to 100 and none is negative.
import { describe, it, expect } from 'vitest';
import { weighTown, WEIGHT_SETTINGS } from '../../../src/domain/townEdit/townWeight.js';
import { sizesFromTown } from '../../../src/domain/townEdit/weightSizes.js';
import { workingOf } from '../../../src/domain/townEdit/weightWorking.js';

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
    const r = weighTown(village(['Banking district']));
    expect(r.powers.map((p) => [p.faction, p.power])).toEqual([
      ['Banking district', 60], ['Council', 18], ['Elders', 12], ['Temple', 10],
    ]);
    expect(r.powers[0]).toMatchObject({ own: true, institution: 'Banking district', person: 'npc_Banking district' });
  });
  it('two of them: 38, 38, 11, 7, 6', () => {
    expect(shares(weighTown(village(THREE.slice(0, 2))))).toEqual([38, 38, 11, 7, 6]);
  });
  it('five: about 18 each, the village\'s own powers 11 between them', () => {
    const r = weighTown(village(THREE));
    const own = r.powers.filter((p) => p.own).map((p) => p.power);
    expect(own).toHaveLength(5);
    own.forEach((s) => expect(s === 17 || s === 18).toBe(true));
    expect(sum(r.powers.filter((p) => !p.own).map((p) => p.power))).toBe(11);
  });
  it('one at two sizes: 43, 26, 17, 14', () => {
    expect(shares(weighTown(village(['Gambling halls'])))).toEqual([43, 26, 17, 14]);
  });
  it('one a single size too big that backs the Council: 56, 24, 20', () => {
    const r = weighTown(village(['Town council']));
    expect(r.powers.map((p) => [p.faction, p.power])).toEqual([['Council', 56], ['Elders', 24], ['Temple', 20]]);
  });
  it('the first cut off from trade (needs a good the town lacks, the road closed): 43, 26, 17, 14', () => {
    const r = weighTown(village(['Banking district'], { config: { tradeRouteAccess: 'isolated', nearbyResources: [], stressTypes: [] } }));
    expect(shares(r)).toEqual([43, 26, 17, 14]);
    expect(r.institutions.find((i) => i.name === 'Banking district')).toMatchObject({ working: 0.5, workingReason: 'needs-good-road-poor' });
  });
  it('the first under siege: 45, 30, 25', () => {
    const r = weighTown(village(['Banking district'], { config: { tradeRouteAccess: 'road', nearbyResources: [], stressTypes: ['under_siege'] } }));
    expect(shares(r)).toEqual([45, 30, 25]);
    expect(r.institutions.find((i) => i.name === 'Banking district')).toMatchObject({ working: 0, workingReason: 'siege' });
  });
});

describe('a one-size share whose kind the town lacks (the setting of rule (b))', () => {
  // A gambling district (backs criminal 0.6, merchant 0.4; fallback merchant) one size too big for a city that holds
  // neither a criminal nor a merchant power.
  const city = () => village(['Gambling district'], { tier: 'city' });
  it('by default a power of the institution\'s own', () => {
    const r = weighTown(city());
    expect(r.powers.map((p) => [p.faction, p.power])).toEqual([['Council', 36], ['Elders', 24], ['Temple', 20], ['Gambling district', 20]]);
  });
  it('with lackingKind "governing", the governing power', () => {
    const r = weighTown(city(), { lackingKind: 'governing' });
    expect(r.powers.map((p) => [p.faction, p.power])).toEqual([['Council', 56], ['Elders', 24], ['Temple', 20]]);
  });
});

describe('the other settings shown in the owner\'s tables', () => {
  it('politicalWeight: the size weight times the backing\'s political weight in thirds (a guild hall of 3 whole; hired blades of 1 a third)', () => {
    const r = weighTown(village([], { tier: 'thorp', institutions: [{ name: 'Banking district' }, { name: 'Hired blades' }] }), { politicalWeight: true });
    const w = Object.fromEntries(r.institutions.map((i) => [i.name, i.weight]));
    expect(w['Banking district']).toBe(150);
    expect(w['Hired blades']).toBe(50);
  });
  it('civicToSeat: a public work two sizes or more too big feeds the governing power', () => {
    const thorp = village([], { tier: 'thorp', institutions: [{ name: 'Aqueduct or water system' }] });
    const r = weighTown(thorp, { civicToSeat: true });
    expect(r.powers.some((p) => p.own)).toBe(false);
    expect(r.powers[0]).toEqual({ faction: 'Council', power: 78 });
    expect(weighTown(thorp).powers[0]).toMatchObject({ faction: 'Aqueduct or water system', own: true });
  });
});

describe('a black market works in full in every state (the chair, 19:39 UTC)', () => {
  it('under siege and on a closed road, by catalogue id', () => {
    const at = { siege: true, roadPoor: true, resources: [], institutions: [] };
    for (const name of ['Black market', 'Black market bazaar']) {
      expect(workingOf(name, at, WEIGHT_SETTINGS)).toEqual({ working: 1, reason: 'black-market' });
    }
    expect(workingOf('Banking district', at, WEIGHT_SETTINGS)).toMatchObject({ working: 0 });
  });
});

describe('income: the same weights among the town\'s incomes', () => {
  it('a line of the institution\'s own, the lines to 100', () => {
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
});

describe('the stops on piling up (Z-9 point 8, (f)), one case each', () => {
  it('too small for the town: it weighs nothing, however many there are', () => {
    const metro = village([], { tier: 'metropolis' });
    const many = village(['Wayside shrine', 'Stable yard', 'Pack animal trader'], { tier: 'metropolis' });
    expect(weighTown(many).powers).toEqual(weighTown(metro).powers);
    expect(weighTown(many).institutions.filter((i) => i.sizesBelow > 0).every((i) => i.weight === 0)).toBe(true);
  });
  it('in a ladder only the larger form weighs (a banking district beside banking houses)', () => {
    const r = weighTown(village(['Banking district', 'Banking houses'], { tier: 'hamlet' }));
    const houses = r.institutions.find((i) => i.name === 'Banking houses');
    expect(houses).toMatchObject({ weight: 0, countedApart: 'larger-form-stands' });
    expect(r.powers.filter((p) => p.own).map((p) => p.faction)).toEqual(['Banking district']);
  });
  it('no institution weighs twice: the same name twice counts once', () => {
    expect(weighTown(village(['Banking district', 'Banking district']))).toEqual(weighTown(village(['Banking district'])));
  });
  it('prosperity moves one step at most, once, whatever the number', () => {
    expect(weighTown(village(['Banking district'])).prosperity).toEqual({ before: 'Poor', after: 'Moderate' });
    expect(weighTown(village(THREE)).prosperity).toEqual({ before: 'Poor', after: 'Moderate' });
    expect(weighTown(village([])).prosperity).toEqual({ before: 'Poor', after: 'Poor' });
  });
  it('the order in which institutions were added never matters', () => {
    const a = weighTown(village(THREE));
    const b = weighTown(village([...THREE].reverse()));
    expect(b.powers).toEqual(a.powers);
    expect(b.incomes).toEqual(a.incomes);
  });
  it('taking one out puts every figure back exactly', () => {
    const before = weighTown(village(['Banking district']));
    const plusOne = weighTown(village(['Banking district', 'Gambling halls']));
    expect(plusOne.powers).not.toEqual(before.powers);
    expect(weighTown(village(['Banking district']))).toEqual(before);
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
