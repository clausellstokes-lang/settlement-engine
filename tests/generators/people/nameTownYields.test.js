/**
 * THE TOWN'S NAME YIELDS TO AN ORIGIN THE CAST BEARS (the nineteenth chair's N-27 point 5 (b), its second half, and N-33 point 4,
 * the one line granted in `steps/assembleSettlement.js`; NAME FORMS BUILD 3). The town's name is drawn after the cast: where a
 * person of the cast is said to come from a place of the drawn name, the town takes the next pair in its culture's own order,
 * with no draw more; the people keep their names; a culture with no row is named as today.
 *
 * ON A MADE CAST: the maker's choices are keyed hashes that spend no draw, so a birth's town name is the same whatever the row
 * holds. A first birth with no row reads the drawn name; a second birth of the same seed, handed a row whose every origin is that
 * name, must yield it and keep every card.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';

const handed = vi.hoisted(() => ({ rows: /** @type {Record<string, any>} */ ({}) }));
vi.mock('../../../src/data/people/nameFormRows.js', async (importOriginal) => {
  const real = /** @type {Record<string, unknown>} */ (await importOriginal());
  return { ...real, NAME_FORM_ROWS: handed.rows };
});

const { generateSettlementPipeline } = await import('../../../src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await import('../../../src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await import('../../../src/store/configSlice.js');
const { configOf } = await import('../../components/pageCensusWalk.shared.mjs');
const { NAMING_DATA } = await import('../../../src/data/namingData.js');
const { townNameYielding, originPlacesOf } = await import('../../../src/generators/people/nameMaker.js');
const { ROW } = await import('./nameFormFixture.js');

const rowWith = (/** @type {string[]} */ prefixes, /** @type {string[]} */ endings) => ({
  ...ROW,
  standings: { ...ROW.standings, middling: { origin: 1 }, country: { origin: 1 } },
  pools: { ...ROW.pools, originPrefixes: prefixes, originEndings: endings },
});

describe('NAME FORMS: the town\'s name yields to an origin the cast bears, on a handed row', () => {
  const rows = { testland: rowWith(['Stein', 'Wald'], ['bach', 'heim']) };
  const P = ['Stein', 'Wald']; const S = ['bach', 'heim'];

  it('the drawn name stands where no person is said to come from it, and where the culture has no row', () => {
    expect(townNameYielding(P, S, 0, 0, 'testland', [{ name: 'Konrad Waldheimer' }], rows)).toBe('Steinbach');
    expect(townNameYielding(P, S, 0, 0, 'norse', [{ name: 'Konrad Steinbacher' }], rows)).toBe('Steinbach');
    expect(townNameYielding(P, S, 0, 0, 'testland', null, rows)).toBe('Steinbach');
  });

  it('a man\'s, a woman\'s and a qualified origin each make the town take the next pair, in the suffix\'s order then the prefix\'s', () => {
    expect(townNameYielding(P, S, 0, 0, 'testland', [{ name: 'Konrad Steinbacher' }], rows)).toBe('Steinheim');
    expect(townNameYielding(P, S, 0, 0, 'testland', [{ name: 'Uta Steinbacherin' }], rows)).toBe('Steinheim');
    expect(townNameYielding(P, S, 0, 0, 'testland', [{ name: 'Konrad Steinbacher the Younger (the potter)' }], rows)).toBe('Steinheim');
    expect(townNameYielding(P, S, 0, 1, 'testland', [{ name: 'Konrad Steinheimer' }, { name: 'Ida Waldbacherin' }], rows)).toBe('Waldheim');
    expect(townNameYielding(P, S, 1, 1, 'testland', [{ name: 'Konrad Waldheimer' }], rows)).toBe('Steinbach');
  });

  it('reads the places a cast is said to come from, and nothing of another form', () => {
    expect([...originPlacesOf('testland', [{ name: 'Konrad Steinbacher' }, { name: 'Uta Waldheimerin' }, { name: 'Hans Weber' }], rows)].sort())
      .toEqual(['steinbach', 'waldheim']);
  });
});

describe('NAME FORMS: the town\'s name yields, on a made cast through the product\'s birth', () => {
  /** @type {any} */ let free; /** @type {any} */ let yielded; /** @type {{ p: string, s: string, i: number, j: number }} */ let drawn;
  const seed = 'nfy-germanic-city-0';
  const birth = () => generateSettlementPipeline({ ...configOf({ seed, size: 'city', crisis: null }, DEFAULT_CONFIG, birthConfig), culture: 'germanic' },
    null, { seed, customContent: {} });
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    delete handed.rows.germanic;
    free = birth();
    const prefixes = NAMING_DATA.germanic.settlementPrefixes; const suffixes = NAMING_DATA.germanic.settlementSuffixes;
    const i = prefixes.findIndex((/** @type {string} */ p) => free.name.startsWith(p) && suffixes.includes(free.name.slice(p.length)));
    drawn = { p: prefixes[i], s: free.name.slice(prefixes[i].length), i, j: suffixes.indexOf(free.name.slice(prefixes[i].length)) };
    handed.rows.germanic = rowWith([drawn.p], [drawn.s]);
    yielded = birth();
    delete handed.rows.germanic;
  }, 120000);

  it('the cast bears the drawn name as its origin, and the town takes the next pair, by the pure rule', () => {
    const origin = new RegExp(`^${free.name}e?r(in)?$`, 'i');
    expect(yielded.npcs.some((/** @type {any} */ n) => String(n.name).split(' ').some((w) => origin.test(w)))).toBe(true);
    expect(yielded.name).not.toBe(free.name);
    const { settlementPrefixes, settlementSuffixes } = NAMING_DATA.germanic;
    expect(yielded.name).toBe(townNameYielding(settlementPrefixes, settlementSuffixes, drawn.i, drawn.j, 'germanic', [{ name: `X ${free.name}er` }], { germanic: rowWith([drawn.p], [drawn.s]) }));
  });

  it('no draw more: the same cards, in the same order, of the same houses and titles', () => {
    const shape = (/** @type {any} */ t) => t.npcs.map((/** @type {any} */ n) => `${n.id}|${n.title}|${n.gender}`);
    expect(shape(yielded)).toEqual(shape(free));
    expect(yielded.institutions.map((/** @type {any} */ x) => x.name)).toEqual(free.institutions.map((/** @type {any} */ x) => x.name));
  });
});
