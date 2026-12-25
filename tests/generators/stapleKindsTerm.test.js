/**
 * THE KINDS TERM (STAPLE BUILD 2, unit U4; E-143 point 5 (C), E-150 point 4, E-153 point 3 (a)): a place on a route buys
 * the animal and plant kinds it lacks, and a place with no route draws on its own land alone. A shortfall lowers food
 * security by 5 points of gap per missing kind (the band, its label and its flags; the pounds and their share stand),
 * and the foodways line prints one plain line. A thorp with its one kind is lean in words and not short. An old town,
 * with no staple stored, is lowered by nothing and prints no new line.
 */
import { describe, expect, it } from 'vitest';
import { stapleOf } from '../../src/generators/stapleOf.js';
import { deriveFoodRecord } from '../../src/generators/economy/foodBalance.js';
import { generateFoodSecurity } from '../../src/generators/foodGenerator.js';
import { FOOD_SECURITY_BANDS, foodSecurityBandKeyOf, foodSecurityFlagsOf } from '../../src/data/bandLadders.js';
import { FOOD_KINDS_TERM, foodKindsGapOf } from '../../src/data/foodKindsTerm.js';
import { foodwaysLineOf } from '../../src/domain/foodways.js';
import { recordInvariants } from '../../src/domain/edit/recordInvariants.js';

const BARE = { terrain: 'mountain', agricultureCapacity: 0.4, available: [] };
const base = (over = {}) => ({
  tier: 'village', foodSources: [], grownShareOfNeed: 1, land: BARE, culture: { key: 'germanic' },
  routeConnected: true, imports: [], normalImportPct: 0, roster: [], ...over,
});
const NUMBERS = { dailyNeed: 100, dailyProduction: 100, deficitPct: 0, surplusPct: 0, stressFamine: false, storageMonths: 1.5, hasGranary: false };

describe('the route buys the kinds a place lacks', () => {
  it('a place on a route buys the animal and plant kinds it lacks, and not the starch', () => {
    const s = stapleOf(base());
    expect(s.kinds).toMatchObject({ starch: false, animal: false, plants: false, bought: ['animal', 'plants'] });
    expect(s.short).toBe(1);
  });
  it('a place with no route draws on its own land alone', () => {
    const s = stapleOf(base({ routeConnected: false }));
    expect(s.kinds.bought).toEqual([]);
    expect(s.short).toBe(3);
  });
  it('a kind the place has of its own is not bought', () => {
    const s = stapleOf(base({ foodSources: ['fish'], land: { terrain: 'riverside', agricultureCapacity: 1.3, available: [] } }));
    expect(s.kinds.bought).toEqual([]);
  });
});

describe('U4 again (E-158 point 4): under a siege nothing is bought by route', () => {
  const MOUNTAIN_VILLAGE = { terrainType: 'mountain', nearbyResources: [], tradeRouteAccess: 'road', cultureProfileKey: 'germanic', _population: 150 };
  it('a village on a road buys the animal and plant kinds it lacks', () => {
    const staple = generateFoodSecurity('village', [], MOUNTAIN_VILLAGE).foodRecord.staple;
    expect(staple.kinds.bought).toEqual(['animal', 'plants']);
    expect(staple.short).toBe(1);
  });
  it('the same village under a siege buys nothing, as its hinterland\'s carts are cut', () => {
    const staple = generateFoodSecurity('village', [], { ...MOUNTAIN_VILLAGE, stressTypes: ['under_siege'] }).foodRecord.staple;
    expect(staple.kinds.bought).toEqual([]);
    expect(staple.short).toBe(3);
  });
});

describe('U4 again (E-158 point 4 (b)): a town that grows its own need on workable ground holds its starch', () => {
  const PLAINS = { terrain: 'plains', agricultureCapacity: 1.5, available: [] };
  it('a town on workable ground whose land grows a share of its need holds the starch, as its record counts it', () => {
    const s = stapleOf(base({ tier: 'town', land: PLAINS, grownShareOfNeed: 0.99, normalImportPct: 0, foodSources: ['fish'] }));
    expect(s.kinds.starch).toBe(true);
    expect(s.short).toBe(0);
    expect(s.need).toBe('bought'); // the need is not this unit's: it still reads the named grain or mill alone
  });
  it('a town whose ground is not workable, or whose land grows none of its need, does not', () => {
    expect(stapleOf(base({ tier: 'town', grownShareOfNeed: 0.99 })).kinds.starch).toBe(false);
    expect(stapleOf(base({ tier: 'town', land: PLAINS, grownShareOfNeed: 0 })).kinds.starch).toBe(false);
  });
  it('a village on workable ground with no field row reads as before: its starch is the field row\'s', () => {
    expect(stapleOf(base({ tier: 'village', land: PLAINS, grownShareOfNeed: 1 })).kinds.starch).toBe(false);
  });
  it('the writer: a plains town on a road that feeds itself is not short of its starch', () => {
    const rec = generateFoodSecurity('town', [], { terrainType: 'plains', nearbyResources: [], tradeRouteAccess: 'road', cultureProfileKey: 'germanic', _population: 2000 }).foodRecord;
    expect(rec.staple.kinds.starch).toBe(true);
    expect(rec.staple.short).toBe(0);
  });
});

describe('the shortfall lowers food security', () => {
  it('holds the starting figure, 5 points of gap per missing kind', () => {
    expect(FOOD_KINDS_TERM).toEqual({ gapPctPerKind: 5 });
    expect(foodKindsGapOf({ short: 2 })).toBe(10);
    expect(foodKindsGapOf({ short: 0, lean: true })).toBe(0);
  });
  it('an old town, with no staple stored, is lowered by nothing', () => {
    expect(foodKindsGapOf(undefined)).toBe(0);
    expect(foodKindsGapOf({ need: 'farmed', substitute: null, mix: { bread_grain: 1, rice: 0, maize: 0 } })).toBe(0);
  });
  it('the record\'s band reads the gap and the shortfall; its gap stays the pounds\' share', () => {
    const short2 = deriveFoodRecord({ ...NUMBERS, staple: /** @type {any} */ ({ short: 2 }) });
    expect(short2.gapPct).toBe(0);
    expect(short2.band).toBe('pressured');
    expect(deriveFoodRecord({ ...NUMBERS, staple: /** @type {any} */ ({ short: 1 }) }).band).toBe('secure');
    expect(deriveFoodRecord({ ...NUMBERS, deficitPct: 12, staple: /** @type {any} */ ({ short: 1 }) }).band).toBe('importDependent');
    expect(deriveFoodRecord(NUMBERS).band).toBe('secure');
  });
  it('the writer\'s label and flags read the record\'s band', () => {
    // a village on bare mountain ground, isolated: no starch, no animal food, no plants of its own
    const fs = generateFoodSecurity('village', [], { terrainType: 'mountain', nearbyResources: [], tradeRouteAccess: 'isolated', cultureProfileKey: 'germanic', _population: 150 });
    const rec = fs.foodRecord;
    expect(rec.staple.short).toBe(3);
    expect(rec.band).toBe(foodSecurityBandKeyOf(false, rec.gapPct + 15, rec.surplusPct));
    expect(fs.label).toBe(FOOD_SECURITY_BANDS[rec.band].label);
    const flags = foodSecurityFlagsOf(false, rec.gapPct + 15, rec.surplusPct);
    expect({ isDeficit: fs.isDeficit, isPressured: fs.isPressured, isSecure: fs.isSecure, isSurplus: fs.isSurplus }).toEqual(flags);
    expect(fs.deficitPct).toBe(rec.gapPct);
  });
});

describe('the plain line', () => {
  const town = (staple) => ({ economicState: { foodSecurity: { foodRecord: { foodwaysLine: 'Its own food is the day\'s catch.', foodSources: ['fish'], staple } } } });
  it('a place short of its kinds prints one plain line after its foodways', () => {
    expect(foodwaysLineOf(town({ short: 1, lean: false }))).toBe('Its own food is the day\'s catch. It has few kinds of food for a place of its size.');
  });
  it('a thorp with its one kind is lean in words, and not short', () => {
    expect(foodwaysLineOf(town({ short: 0, lean: true }))).toBe('Its own food is the day\'s catch. Its food does not vary much.');
  });
  it('a place that meets its kinds, and an old town, print no new line', () => {
    expect(foodwaysLineOf(town({ short: 0, lean: false }))).toBe('Its own food is the day\'s catch.');
    expect(foodwaysLineOf(town(undefined))).toBe('Its own food is the day\'s catch.');
  });
});

describe('the record\'s own check admits the lowered band', () => {
  it('V-BAND-FOODSEC reads the food card\'s label against the gap and the shortfall', () => {
    const fs = generateFoodSecurity('village', [], { terrainType: 'mountain', nearbyResources: [], tradeRouteAccess: 'isolated', cultureProfileKey: 'germanic', _population: 150 });
    const out = recordInvariants(/** @type {any} */ ({ tier: 'village', economicState: { foodSecurity: fs } }));
    const failed = (Array.isArray(out) ? out : out?.failures || out?.violations || []).map((/** @type {any} */ v) => v?.id ?? v);
    const planted = recordInvariants(/** @type {any} */ ({ tier: 'village', economicState: { foodSecurity: { ...fs, label: FOOD_SECURITY_BANDS.surplus.label } } }));
    expect(planted.map((/** @type {any} */ v) => v.id), 'the same check names a Surplus label on a shortfall').toContain('V-BAND-FOODSEC');
    expect(JSON.stringify(failed)).not.toContain('V-BAND-FOODSEC'); // anchored: the same check names V-BAND-FOODSEC on the planted label above
  });
});
