// TOWN FIT 1, unit F5: THE LIST A MAKER PICKS FROM (src/domain/townEdit/institutionChoices.js).
// H3: nothing is left out for not fitting: every catalogue name the town does not hold is offered, fitting or not.
// H1: it draws nothing and changes nothing (a deep-frozen forged town; Math.random made to fail). The groups follow the
// Compendium's classes in its order; the size filter and the search narrow as the page's do.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { institutionChoices } from '../../../src/domain/townEdit/institutionChoices.js';
import { allInstitutionSizes, institutionSizes } from '../../../src/domain/townEdit/institutionSizes.js';
import { institutionFit } from '../../../src/domain/townEdit/institutionFit.js';
import { distinctInstitutions } from '../../../src/components/compendium/institutionSearchEntries.js';
import { everyRow } from '../../helpers/everyRow.js';

const forge = (settType, seed) => generateSettlementPipeline(
  { settType, terrainOverride: 'hills', tradeRouteAccess: 'river', culture: 'germanic', monsterThreat: 'moderate' },
  null, { seed, customContent: {} },
);
const VILLAGE = forge('village', 'amend-m2-2');
const CITY = forge('city', 'amend-m2-9');
const namesOf = (list) => list.groups.flatMap((g) => g.rows.map((r) => r.name));

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const v of Object.values(value)) deepFreeze(v);
  }
  return value;
}
const afterRow = () => { vi.restoreAllMocks(); };
afterEach(afterRow);

describe('H3: nothing is left out for not fitting', () => {
  it('%s: every catalogue name it does not hold is offered', () => everyRow([['a village', VILLAGE], ['a city', CITY]], (_label, town) => {
    const held = new Set(town.institutions.map((i) => i.name));
    const list = institutionChoices(town);
    const want = allInstitutionSizes().map((s) => s.name).filter((n) => !held.has(n));
    expect(namesOf(list).sort()).toEqual(want.sort());
    expect(list.count).toBe(want.length);
    const misfits = list.groups.flatMap((g) => g.rows).filter((r) => !r.fit.fits);
    expect(misfits.length).toBeGreaterThan(0);
  }, afterRow));
  it('each row carries its fit, sizes, facts and what it would take in, as the separate functions give them', () => {
    const row = institutionChoices(CITY).groups.flatMap((g) => g.rows).find((r) => r.name === "Furrier's district" || r.fit.sizeSteps > 0);
    expect(row.fit).toEqual(institutionFit(CITY, row.name));
    expect(row.sizes).toEqual(institutionSizes(row.name));
    expect(row.facts).toBeTruthy();
    expect(row.absorbs.name).toBe(row.name);
  });
});

describe('the Compendium\'s groups, filter and search', () => {
  it('the classes in the page\'s order, the rows in the page\'s order', () => {
    const page = distinctInstitutions().filter((i) => !VILLAGE.institutions.some((h) => h.name === i.name));
    expect(namesOf(institutionChoices(VILLAGE))).toEqual(page.map((i) => i.name));
    const classes = [...new Set(page.map((i) => i.category))];
    expect(institutionChoices(VILLAGE).groups.map((g) => g.category)).toEqual(classes);
  });
  it('a size keeps each entry the catalogue lists at it', () => {
    const list = institutionChoices(VILLAGE, { size: 'metropolis' });
    expect(list.count).toBeGreaterThan(0);
    expect(namesOf(list).every((n) => institutionSizes(n).sizes.includes('metropolis'))).toBe(true);
  });
  it('the search narrows by name, printed name, text, class or tag, and with the size', () => {
    const list = institutionChoices(VILLAGE, { search: 'Guild' });
    expect(list.count).toBeGreaterThan(0);
    const both = institutionChoices(VILLAGE, { search: 'guild', size: 'metropolis' });
    expect(both.count).toBeLessThan(list.count);
    expect(namesOf(both).every((n) => namesOf(list).includes(n))).toBe(true);
  });
});

describe('H1: it draws nothing and changes nothing', () => {
  it('a deep-frozen town, Math.random made to fail', () => {
    const town = forge('town', 'amend-m2-4');
    const before = JSON.stringify(town);
    deepFreeze(town);
    vi.spyOn(Math, 'random').mockImplementation(() => { throw new Error('Math.random asked'); });
    institutionChoices(town);
    institutionChoices(town, { size: 'city', search: 'market' });
    expect(JSON.stringify(town)).toBe(before);
  });
});
