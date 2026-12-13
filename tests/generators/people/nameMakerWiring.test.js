/**
 * THE MAKER, WIRED (NAME FORMS BUILD 2, unit 4b and 4c): the product's draw with a HANDED row for one culture (by a module
 * mock of the table), so that the wiring is proved before any culture's rows are offered. Over births of the cast, the seam's
 * mints and the stand-in: no whole name twice in a town at the draw; each noble power its own seat; a noble power's face bears
 * its power's seat; one name alone never twice; and a culture with no row named as today.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';

vi.mock('../../../src/data/people/nameFormRows.js', async (importOriginal) => {
  const real = await importOriginal();
  const { ROW } = await import('./nameFormFixture.js');
  return { ...real, NAME_FORM_ROWS: { germanic: ROW } };
});

const { generateSettlementPipeline } = await import('../../../src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await import('../../../src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await import('../../../src/store/configSlice.js');
const { configOf } = await import('../../components/pageCensusWalk.shared.mjs');
const { readNameParts } = await import('../../../src/data/people/nameParts.js');

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const birth = (culture, size, i) => generateSettlementPipeline({ ...configOf({ seed: `nfw-${culture}-${size}-${i}`, size, crisis: null }, DEFAULT_CONFIG, birthConfig), culture },
  null, { seed: `nfw-${culture}-${size}-${i}`, customContent: {} });
const bare = (name) => String(name).replace(/\s+\([^()]*\)$/, '');

/** @type {Array<Record<string, any>>} */ let towns = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  towns = SIZES.flatMap((size) => Array.from({ length: size === 'metropolis' || size === 'city' ? 8 : 4 }, (_, i) => birth('germanic', size, i)));
  // three census seeds whose metropolis holds three noble powers or more, the culture set to the handed row's
  for (const seed of ['r2r-metropolis-6', 'r2r-metropolis-8', 'r2r-metropolis-33']) {
    towns.push(generateSettlementPipeline({ ...configOf({ seed, size: 'metropolis', crisis: null }, DEFAULT_CONFIG, birthConfig), culture: 'germanic' }, null, { seed, customContent: {} }));
  }
}, 240000);

describe('NAME FORMS: the maker wired into the draw, on a handed row', () => {
  it('the handed row is read: the forms print in the births', () => {
    const names = towns.flatMap((t) => t.npcs.map((p) => p.name));
    expect(names.some((n) => / von /.test(n))).toBe(true);
    expect(names.some((n) => !/\s/.test(n))).toBe(true);
  });

  it('NO WHOLE NAME TWICE IN A TOWN: no card takes the last net\'s qualifier or a veiled epithet for a name drawn twice', () => {
    const twice = [];
    for (const t of towns) {
      const seen = new Map();
      for (const p of t.npcs) { const k = bare(p.name).replace(/ the (Younger|Elder|Eldest)( [IVX]+)?$/, ''); seen.set(k, (seen.get(k) || 0) + 1); }
      for (const [k, n] of seen) if (n > 1 && !/ von /.test(k)) twice.push(`${t.tier}: ${k} x${n}`);
    }
    expect(twice).toEqual([]);
  });

  it('A HOUSE\'S NAME IS ONE POWER\'S: the noble powers\' faces bear seats of their own', () => {
    let lords = 0;
    for (const t of towns) {
      const seatOf = new Map();
      for (const p of t.npcs) {
        const parts = readNameParts(bare(p.name));
        if (parts.reads !== 'house' || p.institution?.kind !== 'power') continue;
        lords += 1;
        const power = p.institution.key;
        for (const [other, seat] of seatOf) if (other !== power) expect(seat).not.toBe(parts.second);
        seatOf.set(power, parts.second);
      }
    }
    expect(lords).toBeGreaterThan(towns.length / 4);
    expect(towns.some((t) => t.npcs.filter((p) => p.institution?.kind === 'power' && readNameParts(bare(p.name)).reads === 'house').length >= 3)).toBe(true);
  });

  it('a culture with no row is named by today\'s rule: a Norse-inspired town draws no form of the handed row', () => {
    const norse = birth('norse', 'city', 0);
    expect(norse.npcs.every((p) => /^\S+ \S+/.test(p.name) && !/ von /.test(p.name))).toBe(true);
  });
});
