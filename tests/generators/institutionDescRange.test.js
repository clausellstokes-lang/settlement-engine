/**
 * tests/generators/institutionDescRange.test.js — THE HOUSE DESCRIPTIONS' ADDED LINES AT BIRTH (point 125, RANGE; the
 * twelfth chair's ruling of 2026-11-29: "the original at the head", applied at birth).
 *
 * THIS FILE REDS WHEN
 *   · a line planted in the range table (`data/institutionDescRange.js`) never prints, or prints where it does not
 *     outrank the key's frozen lines, or a born house moves anywhere but TO a planted line (between two old lines), or
 *     the share of holders it takes is far from k / (n + k) (red before the draw ranked the range table: the planted
 *     lines never printed);
 *   · a planted line whose declaration the record refuses prints;
 *   · a key's frozen pool (the catalogue line and its variants in `institutionDescVariants.js`) changes its count: a
 *     line appended there re-deals every holder; a new line goes to the range table (the register beside this file,
 *     `institutionDescRange.frozenCounts.json`, is never edited to admit one);
 *   · the range table names a key the variant table does not hold, repeats an id within a key, or takes an original's
 *     reserved id (`@<n>`).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect, vi, afterEach } from 'vitest';

vi.mock('../../src/data/institutionDescRange.js', async (importOriginal) => {
  const real = /** @type {Record<string, unknown>} */ (await importOriginal());
  return { ...real, get INSTITUTION_DESC_RANGE() { return /** @type {any} */ (globalThis).__RANGE_PLANT__ ?? real.INSTITUTION_DESC_RANGE; } };
});

const { drawInstitutionDesc } = await import('../../src/generators/steps/institutionDescDraw.js');
const { INSTITUTION_DESC_VARIANTS } = await import('../../src/data/institutionDescVariants.js');
const { INSTITUTION_DESC_RANGE } = await import('../../src/data/institutionDescRange.js');
const { factsOf } = await import('../../src/domain/facts/factsOf.js');

const KEY = 'village|Crafts|Brickmaker';
const POOL = ['the catalogue line', ...INSTITUTION_DESC_VARIANTS[KEY]];
const SEEDS = Array.from({ length: 1200 }, (_, i) => `range-${i}:Brickmaker`);
const PLANT = Object.freeze([
  { id: 'R1', text: 'PLANTED one.' }, { id: 'R2', text: 'PLANTED two.' },
  { id: 'R3', text: 'PLANTED three.' }, { id: 'R4', text: 'PLANTED four.' },
]);
/** @param {unknown} plant */
const plantWith = (plant) => { /** @type {any} */ (globalThis).__RANGE_PLANT__ = plant; };
afterEach(() => plantWith(undefined));

describe('the birth draw keeps its pick unless an added line outranks the frozen pool', () => {
  it('a planted line prints only as a move TO it, in about 4 of every 7 holders', () => {
    const before = SEEDS.map((k) => drawInstitutionDesc(POOL, k, null, KEY));
    plantWith({ [KEY]: PLANT });
    const after = SEEDS.map((k) => drawInstitutionDesc(POOL, k, null, KEY));
    const moved = SEEDS.filter((_, i) => after[i] !== before[i]);
    expect(SEEDS.filter((_, i) => after[i] !== before[i] && !PLANT.some((l) => l.text === after[i])), 'a move to anything but a planted line').toEqual([]);
    expect(before.every((t) => POOL.includes(/** @type {string} */ (t)))).toBe(true);
    expect(Math.abs(moved.length / SEEDS.length - 4 / 7), `moved ${moved.length} of ${SEEDS.length}`).toBeLessThan(0.05);
    // and a fifth line moves only holders TO it
    plantWith({ [KEY]: [...PLANT, { id: 'R5', text: 'PLANTED five.' }] });
    SEEDS.forEach((k, i) => { const t = drawInstitutionDesc(POOL, k, null, KEY); if (t !== after[i]) expect(t).toBe('PLANTED five.'); });
  });

  it('the share is ranked against the KEY\'s frozen count, whatever subset the site draws from', () => {
    plantWith({ [KEY]: PLANT });
    const one = SEEDS.filter((k) => PLANT.some((l) => l.text === drawInstitutionDesc([POOL[0]], k, null, KEY))).length;
    expect(Math.abs(one / SEEDS.length - 4 / 7)).toBeLessThan(0.05);
  });

  it('a planted line prints only where the record admits its declaration', () => {
    plantWith({ [KEY]: [{ id: 'R1', text: 'PLANTED under siege.', needs: ['crisis: under_siege'] }] });
    const calm = factsOf({ stress: [] });
    const siege = factsOf({ stress: [{ type: 'under_siege' }] });
    const printed = (/** @type {object} */ facts) => SEEDS.filter((k) => drawInstitutionDesc(POOL, k, () => facts, KEY) === 'PLANTED under siege.').length;
    expect(printed(calm)).toBe(0);
    expect(Math.abs(printed(siege) / SEEDS.length - 1 / 4)).toBeLessThan(0.05);
  });
});

describe('the pools are frozen; new lines go to the range table', () => {
  const register = JSON.parse(readFileSync(join(__dirname, 'institutionDescRange.frozenCounts.json'), 'utf8')).counts;
  it('every key of the variant table keeps its frozen count, and no key is added or lost', () => {
    const live = Object.fromEntries(Object.keys(INSTITUTION_DESC_VARIANTS).sort().map((k) => [k, 1 + INSTITUTION_DESC_VARIANTS[k].length]));
    expect(live).toEqual(register);
  });
  it('the range table names real keys, unique ids, and no original\'s id', () => {
    for (const [key, rows] of Object.entries(INSTITUTION_DESC_RANGE)) {
      expect(Object.hasOwn(INSTITUTION_DESC_VARIANTS, key), key).toBe(true);
      const ids = /** @type {Array<{ id: string }>} */ (rows).map((r) => r.id);
      expect(new Set(ids).size, key).toBe(ids.length);
      for (const id of ids) expect(id, key).toMatch(/^R\d+$/);
    }
  });
});
