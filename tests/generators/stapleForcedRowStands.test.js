/**
 * A ROW THE MAKER FORCED ON IS NEVER WITHHELD (STAPLE BUILD 7, unit 2; N-26 point 2 (e)). THE STAPLE WITHHOLDS ONLY A ROW
 * THE DRAW GAVE: a row whose source is `forced` (a maker's toggle) or `custom` (a maker's own row) stands, whatever the
 * place eats. The chair's find, by reading the third cut (`13998c4a85`): the roster step's test of the Bakers read no
 * source, so a Bakers row a maker forced on was withdrawn by the bread share as a drawn row is.
 * The seeds: each a town where the Bakers forced on by a toggle were withdrawn at `405b1c22f8` (two that eat maize whole,
 * two whose first grain is rice, at bread .2), and a maker's own row of that name in one of them.
 * Red on `405b1c22f8`.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { censusPlan, configOf } from '../components/pageCensusWalk.shared.mjs';
import { everyRow } from '../helpers/everyRow.js';

const B = 'Bakers (5-15)';
const plan = new Map(censusPlan('r2').map((row) => [row.seed, row]));
const forced = (seed) => generateSettlementPipeline(
  { ...configOf(plan.get(seed), DEFAULT_CONFIG, birthConfig), _institutionToggles: { [`town::Crafts::${B}`]: { allow: true, require: true } } },
  null,
  { seed, customContent: {} },
);
const custom = (seed) => generateSettlementPipeline(
  configOf(plan.get(seed), DEFAULT_CONFIG, birthConfig),
  null,
  { seed, customContent: { institutions: [{ localUid: 'maker-bakers', name: B, category: 'Crafts', essential: true }] } },
);
const rowsOf = (s) => s.institutions.filter((i) => i.name === B);
const mixOf = (s) => s.economicState.foodSecurity.foodRecord.staple.mix;

beforeAll(async () => { await loadGenerationLawPayloads(); });

describe('the Bakers a maker forced on by a toggle stand, whatever the place eats', () => {
  it('every row: %s', () => everyRow([
    ['r2r-town-36', { bread_grain: 0, rice: 0, maize: 1 }],
    ['r2r-town-41', { bread_grain: 0, rice: 0, maize: 1 }],
    ['r2r-town-4', { bread_grain: 0.2, rice: 0.8, maize: 0 }],
    ['r2r-town-25', { bread_grain: 0.2, rice: 0.8, maize: 0 }],
  ], (seed, mix) => {
    const s = forced(seed);
    expect(mixOf(s)).toEqual(mix);
    expect(rowsOf(s).map((i) => [i.name, i.source, i.forcedByToggle])).toEqual([[B, 'forced', true]]);
  }), 60_000);
});

// N-30 point 4 (c): A REQUIRED ROW THAT A MAKER'S TOGGLE REQUIRES STANDS; a toggle that only allows a row requires nothing
// and changes nothing. The births are the seat's two (STAPLE BUILD 7, unit 2's find): red on `52a8e842b7`.
const M = 'Mills (2-5)';
const toggled = (seed, tier, toggle) => generateSettlementPipeline(
  { ...configOf(plan.get(seed), DEFAULT_CONFIG, birthConfig), _institutionToggles: { [`${tier}::Crafts::${M}`]: toggle } },
  null,
  { seed, customContent: {} },
);
const millsOf = (s) => s.institutions.filter((i) => i.name === M).map((i) => [i.name, i.source]);

describe('a required mill row a maker\'s toggle requires stands where the place eats maize whole', () => {
  it('every row: %s', () => everyRow([['r2r-town-36', 'town'], ['r2r-city-16', 'city']], (seed, tier) => {
    const s = toggled(seed, tier, { allow: true, require: true });
    expect(mixOf(s)).toEqual({ bread_grain: 0, rice: 0, maize: 1 });
    expect(millsOf(s)).toEqual([[M, 'required']]);
  }), 60_000);
  it('%s: a toggle that only allows the row changes nothing', () => everyRow([['r2r-town-36', 'town'], ['r2r-city-16', 'city']], (seed, tier) => {
    expect(millsOf(toggled(seed, tier, { allow: true, require: false }))).toEqual([]);
  }), 60_000);
});

describe("a maker's own row of the Bakers' name stands where the place eats maize whole", () => {
  it('r2r-town-36', () => {
    const s = custom('r2r-town-36');
    expect(mixOf(s)).toEqual({ bread_grain: 0, rice: 0, maize: 1 });
    expect(rowsOf(s).map((i) => [i.name, i.source])).toEqual([[B, 'custom']]);
  }, 60_000);
});
