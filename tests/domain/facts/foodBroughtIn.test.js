/**
 * tests/domain/facts/foodBroughtIn.test.js: A LINE THAT SAYS FOOD IS BOUGHT OR CARTED IN IS NOT DRAWN WHERE NONE COMES. The printed sentence of the food tile and
 * of the food rung is read over enough places that every line of both pools comes up, once with food from outside and once with none.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { economyDeskRead } from '../../../src/components/new/economyDeskRead.js';
import { economicsDeskArgs } from '../../../src/components/new/deskHostArgs.js';
import { DOSSIER_STATE_PROSE_ECONOMY as CORPUS } from '../../../src/data/dossierStateProse/economy.generated.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { deriveViability } from '../../../src/domain/display/dossierViewModel.js';
import { atomHolds } from '../../../src/domain/facts/factVocabulary.js';
import { foodBroughtInOf } from '../../../src/domain/facts/foodBroughtIn.js';
import { factsOf } from '../../../src/domain/facts/factsOf.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';

const wire = (v) => JSON.parse(JSON.stringify(v));
const BOUGHT = /pays for food from outside|Bread here is bought|not enough comes in|What comes in helps/;
let off;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const s = wire(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'metropolis' }), null, { seed: 'gr-2', customContent: {} }));
  off = wire(applyTownChange({ id: 'save-1', settlement: s }, { kind: 'remove-import', label: 'Grain' }).town.settlement);
}, 600_000);

describe('the fact', () => {
  it('is the food record\'s own pounds, and unsaid where the record holds none', () => {
    const of = (importCoverage) => ({ economicState: { foodSecurity: { importCoverage } } });
    expect([foodBroughtInOf(of(12)), foodBroughtInOf(of(0)), foodBroughtInOf(of(undefined)), foodBroughtInOf(null)]).toEqual([true, false, undefined, undefined]);
    expect([atomHolds('food brought in', factsOf(of(12))), atomHolds('food brought in', factsOf(of(0)))]).toEqual([true, false]);
  });
});

describe('the printed sentences', () => {
  /** What the tile and the rung print of this place under many names, each its own draw. */
  const printed = (s, pounds) => {
    const said = { foodTile: new Set(), foodSecurityRung: new Set() };
    for (let i = 0; i < 160; i += 1) {
      const food = s.economicState.foodSecurity; // its fields give grain, which two lines of the pool name
      const town = { ...s, name: 'X', id: `food-${i}`, _seed: `food-${i}`, economicState: { ...s.economicState, foodSecurity: { ...food, importCoverage: pounds, foodRecord: { ...food.foodRecord, foodSources: ['grain'] } } } };
      const desk = economyDeskRead(town, { publicDossier: false, playerView: false, tier: town.tier, ...economicsDeskArgs(town) });
      for (const place of Object.keys(said)) if (desk[place]?.sentence) said[place].add(desk[place].sentence);
    }
    return said;
  };
  it('with none from outside no line says that food is bought or comes in; with some, every line of the pool is told', () => {
    const [none, some] = [printed(off, 0), printed(off, 900)];
    for (const place of ['foodTile', 'foodSecurityRung']) {
      expect(none[place].size, `${place}: a line stands where no food comes`).toBeGreaterThan(0);
      expect([...none[place]].filter((line) => BOUGHT.test(line)), place).toEqual([]);
      expect([...some[place]].filter((line) => BOUGHT.test(line)).length, `${place}: such a line stands where food comes`).toBeGreaterThan(0);
    }
    const pool = CORPUS['DS-ECO-2'].pools['FOOD: deficit'];
    expect(some.foodTile.size, 'every line of the pool came up').toBe(pool.length);
    expect(none.foodTile.size, 'and every one that says nothing of food from outside').toBe(pool.filter(({ marks = [] }) => !marks.includes('food brought in')).length);
  });
  it('the outlook says none where none comes', () => {
    const lines = Array.from({ length: 40 }, (_, i) => deriveViability({ ...off, id: `v-${i}`, _seed: `v-${i}`, name: `Place ${i}` })?.summary ?? '');
    expect(lines.some((line) => /no food/.test(line))).toBe(true);
    expect(lines.filter((line) => /little food/.test(line))).toEqual([]);
  });
});
