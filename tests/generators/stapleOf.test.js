/**
 * THE STAPLE READER (STAPLE BUILD 1, unit U1): `stapleOf`, the closed list of staple grains, the wild sources'
 * ceilings and the leanings, as the chair ruled them (E-143 point 5, E-144 point 3 (a) and (b)) on STAPLE MEASURE 1's
 * proposal (its REPORT.md (4)). Red on the reader's absence.
 */
import { describe, expect, it } from 'vitest';
import {
  STAPLE_GRAINS, STAPLE_LEANINGS, WILD_SOURCE_CEILINGS, EXPECTED_KINDS, STAPLE_OF_AN_OLD_TOWN, STAPLE_FIGURES,
  ceilingOf, isWetGround, stapleMixOf, stapleOf,
} from '../../src/generators/stapleOf.js';

const PLAINS = { terrain: 'plains', agricultureCapacity: 1.5, available: [] };
const base = (over = {}) => ({
  tier: 'thorp', foodSources: [], grownShareOfNeed: 1.1, land: PLAINS, culture: { key: 'germanic' },
  routeConnected: true, imports: [], normalImportPct: 0, roster: ['Subsistence farming'], ...over,
});

describe('the closed list and the tables', () => {
  it('holds three staple grains, frozen: bread grain, rice, maize (E-144 point 3 (b))', () => {
    expect(STAPLE_GRAINS).toEqual(['bread_grain', 'rice', 'maize']);
    expect(Object.isFrozen(STAPLE_GRAINS)).toBe(true);
  });
  it('leans the East-Asian and South-Asian profiles to rice and the Mesoamerican to maize', () => {
    expect(STAPLE_LEANINGS).toEqual({ east_asian: 'rice', south_asian: 'rice', mesoamerican: 'maize' });
    expect(Object.isFrozen(STAPLE_LEANINGS)).toBe(true);
  });
  it('gives each wild source its ceiling: game a thorp, herds a hamlet, fish a village where rich', () => {
    expect(WILD_SOURCE_CEILINGS).toEqual({ game: 'thorp', livestock: 'hamlet', fish: { rich: 'village', poor: 'hamlet' } });
    expect(ceilingOf('fish', ['river_fish'])).toBe('village');
    expect(ceilingOf('fish', ['fishing_grounds'])).toBe('village');
    expect(ceilingOf('fish', [])).toBe('hamlet');
    expect(ceilingOf('grain', [])).toBe(null);
  });
  it('holds its two starting figures: the leaning share 80%, workable ground at 60%', () => {
    expect(STAPLE_FIGURES).toEqual({ leaningSharePct: 80, workableAgriculturePct: 60 });
    expect(Object.isFrozen(STAPLE_FIGURES)).toBe(true);
  });
  it('expects one kind of a thorp, two of a hamlet, three of a village and above', () => {
    expect(EXPECTED_KINDS).toEqual({ thorp: 1, hamlet: 2, village: 3, town: 3, city: 3, metropolis: 3 });
  });
});

describe('the need: the one test on the small places', () => {
  it('frees a thorp on game, a hamlet on herds, a village on rich fish, where the land grows its need', () => {
    expect(stapleOf(base({ tier: 'thorp', foodSources: ['game'] }))).toMatchObject({ need: 'substitute', substitute: 'game' });
    expect(stapleOf(base({ tier: 'hamlet', foodSources: ['livestock', 'game'] }))).toMatchObject({ need: 'substitute', substitute: 'livestock' });
    expect(stapleOf(base({ tier: 'village', foodSources: ['fish'], land: { ...PLAINS, available: ['river_fish'] } })))
      .toMatchObject({ need: 'substitute', substitute: 'fish' });
  });
  it('does not free a place whose main source is above its ceiling', () => {
    expect(stapleOf(base({ tier: 'hamlet', foodSources: ['game'] })).need).toBe('farmed');
    expect(stapleOf(base({ tier: 'village', foodSources: ['livestock'] })).need).toBe('farmed');
    expect(stapleOf(base({ tier: 'village', foodSources: ['fish'] })).need).toBe('farmed'); // fish, but not rich
  });
  it('does not free a place that names grain or the mill, or names no source', () => {
    expect(stapleOf(base({ foodSources: ['grain', 'game'] })).need).toBe('farmed');
    expect(stapleOf(base({ foodSources: ['mill'] })).need).toBe('farmed');
    expect(stapleOf(base({ foodSources: [] })).need).toBe('farmed');
  });
  it('does not free a place whose land grows less than its need, read in whole per cent', () => {
    expect(stapleOf(base({ foodSources: ['game'], grownShareOfNeed: 0.994 })).need).toBe('farmed');
    expect(stapleOf(base({ foodSources: ['game'], grownShareOfNeed: 0.995 })).need).toBe('substitute');
  });
  it('never frees a town or above: farmed where a starch is named, else bought', () => {
    expect(stapleOf(base({ tier: 'town', foodSources: ['fish'], land: { ...PLAINS, available: ['river_fish'] } })))
      .toMatchObject({ need: 'bought', substitute: null });
    expect(stapleOf(base({ tier: 'city', foodSources: ['grain'] })).need).toBe('farmed');
  });
});

describe('the mix: culture leans, the land decides', () => {
  it('reads bread 1 on dry ground for a bread-leaning or a rice-leaning culture', () => {
    expect(stapleMixOf({ key: 'germanic' }, false)).toEqual({ bread_grain: 1, rice: 0, maize: 0 });
    expect(stapleMixOf({ key: 'east_asian' }, false)).toEqual({ bread_grain: 1, rice: 0, maize: 0 });
  });
  it('reads rice .8 for a rice-leaning culture on wet ground, rice .2 for another', () => {
    expect(stapleMixOf({ key: 'south_asian' }, true)).toEqual({ bread_grain: 0.2, rice: 0.8, maize: 0 });
    expect(stapleMixOf({ key: 'latin' }, true)).toEqual({ bread_grain: 0.8, rice: 0.2, maize: 0 });
  });
  // MOVED 2026-12-13 (STAPLE BUILD 4, U5's first cut; the nineteenth chair's N-12 point 5 (c), which overrules E-147 point 2
  // for this key alone): THE MAIZE KEY READS MAIZE ALONE, ON ANY GROUND. Old: dry ground bread .2 and maize .8, wet ground
  // rice .2 and maize .8; new: maize 1 on both. The rice keys keep their eight parts in ten.
  it('reads maize whole for the maize-leaning key, on dry and wet ground alike', () => {
    expect(stapleMixOf({ key: 'mesoamerican' }, false)).toEqual({ bread_grain: 0, rice: 0, maize: 1 });
    expect(stapleMixOf({ key: 'mesoamerican' }, true)).toEqual({ bread_grain: 0, rice: 0, maize: 1 });
  });
  it('averages a blend over its keys, and reads bread 1 with no culture', () => {
    expect(stapleMixOf({ key: 'mixed', sourceKeys: ['east_asian', 'germanic'] }, true)).toEqual({ bread_grain: 0.5, rice: 0.5, maize: 0 });
    // MOVED 2026-12-13 (N-12 point 5 (c)): old bread .6 and maize .4; new the maize key's whole maize averaged with bread 1
    expect(stapleMixOf({ key: 'mixed', sourceKeys: ['mesoamerican', 'norse'] }, false)).toEqual({ bread_grain: 0.5, rice: 0, maize: 0.5 });
    expect(stapleMixOf(null, true)).toEqual({ bread_grain: 1, rice: 0, maize: 0 });
  });
  it('reads wet ground as a floodplain, a riverside, or a coastal lowland with marshlands', () => {
    expect(isWetGround('plains', ['fertile_floodplain'])).toBe(true);
    expect(isWetGround('riverside', [])).toBe(true);
    expect(isWetGround('coastal', ['marshlands'])).toBe(true);
    expect(isWetGround('coastal', [])).toBe(false);
    expect(isWetGround('plains', ['marshlands'])).toBe(false);
  });
  it('reads an old town, with no staple stored, as bread grain, farmed', () => {
    expect(STAPLE_OF_AN_OLD_TOWN).toEqual({ need: 'farmed', substitute: null, mix: { bread_grain: 1, rice: 0, maize: 0 } });
  });
});

describe('the kinds', () => {
  it('counts the field row on workable ground as a starch, and not on unworkable ground (E-144 point 3 (a))', () => {
    expect(stapleOf(base()).kinds.starch).toBe(true);
    expect(stapleOf(base({ land: { terrain: 'mountain', agricultureCapacity: 0.4, available: [] } })).kinds.starch).toBe(false);
  });
  it('marks a thorp with its one kind lean and not short', () => {
    // U4 (STAPLE BUILD 2): a place on a route buys the kinds it lacks, so the one-kind thorp is one with no route.
    const s = stapleOf(base({ roster: [], land: { terrain: 'plains', agricultureCapacity: 1.5, available: [] }, routeConnected: false }));
    expect(s).toMatchObject({ expected: 1, short: 0, lean: true });
  });
  it('counts a village short of the kinds it lacks, and bought kinds only where a route reaches it', () => {
    const land = { terrain: 'mountain', agricultureCapacity: 0.4, available: [] };
    // U4 (STAPLE BUILD 2): on a route the plants it lacks are bought too (was 1 short, the plants).
    expect(stapleOf(base({ tier: 'village', roster: [], land, imports: ['Grain', 'Dried fish'] })).short).toBe(0);
    expect(stapleOf(base({ tier: 'village', roster: [], land, imports: ['Grain', 'Dried fish'], routeConnected: false })).short).toBe(3);
  });
  it('counts a flowing hinterland share as bought staple from a town up', () => {
    const s = stapleOf(base({ tier: 'town', foodSources: ['fish'], roster: [], normalImportPct: 12 }));
    expect(s.kinds.bought).toEqual(['starch']);
    expect(s.short).toBe(0);
  });
});
