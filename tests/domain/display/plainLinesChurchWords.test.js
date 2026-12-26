/**
 * A PLAIN LINE SPEAKS NO CHURCH'S WORDS WHERE THE CULTURE HAS NONE (round 1 of 2026-12-25, the second reading of the place): the line that takes
 * a refused line's place (`data/institutionDescNeeds.js`) goes through the culture's step as every other, on each page that prints a house.
 */
import { describe, expect, test } from 'vitest';
import { DESC_NEEDS } from '../../../src/data/institutionDescNeeds.js';
import { institutionalCatalog } from '../../../src/data/institutionalCatalog.js';
import { INSTITUTION_DESC_VARIANTS } from '../../../src/data/institutionDescVariants.js';
import { institutionDescShown } from '../../../src/domain/display/institutionDescShown.js';
import { printRecordOf } from '../../../src/domain/display/printRecord.js';
import { buildViewModel } from '../../../src/pdf/lib/viewModel.js';
import { buildJournalPages } from '../../../src/foundry/journalPages.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { births } from '../coherence/round1PlaceBirths.js';

const FIVE = ['arabic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe'];
const CHURCH = /\bsacraments?\b|\btith(?:e|es|ing)\b|\bparish(?:es)?\b|\bmass\b|\bbells?\b|\bchurch(?:es)?\b|\bchapels?\b|\bcathedrals?\b|\bbishops?\b|\babb(?:ot|ey|ess)\b|\bfriar/i;
/** @param {string} culture @param {string} tier @param {{ name: string, desc: string }} inst */
const town = (culture, tier, inst) => ({ id: 's', name: 'Ford', tier, population: { village: 300, town: 2200, city: 14000 }[tier], config: { culture, terrainType: 'plains', tradeRouteAccess: 'road' }, institutions: [inst] });

describe('the resident priest of a village grown to a town', () => {
  const lines = [institutionalCatalog.village.Religious['Priest (resident)'].desc, ...INSTITUTION_DESC_VARIANTS['village|Religious|Priest (resident)']];
  test.each(FIVE)('%s: the owner\'s page and a reader\'s say the rites and the offerings', (culture) => {
    for (const desc of lines) for (const audience of /** @type {const} */ (['owner', 'reader'])) {
      const inst = { name: 'Priest (resident)', desc: String(desc) };
      expect(institutionDescShown(inst, town(culture, 'town', inst), { audience }), audience).toBe('Performs the rites and receives the offerings.');
    }
  });
  test('a culture that has the church\'s words keeps them', () => {
    const inst = { name: 'Priest (resident)', desc: String(lines[0]) };
    expect(institutionDescShown(inst, town('germanic', 'town', inst), { audience: 'owner' })).toBe('Says the sacraments and takes the tithe.');
  });
  test('the PDF and the Foundry export print the same line, after the change itself', async () => {
    const villages = await births('priest', 14, { culture: 'south_asian' }, ['village']);
    const born = villages.map(({ s }) => s).find((s) => s.institutions.some((/** @type {any} */ i) => i.name === 'Priest (resident)'));
    expect(born, 'a village with a resident priest').toBeTruthy();
    const grown = /** @type {any} */ (applyTownChange(/** @type {any} */ ({ id: 'save-1', settlement: born }), /** @type {any} */ ({ kind: 'change-place', size: 'town', population: 2200 })));
    expect(grown.ok).toBe(true);
    const s = grown.town.settlement;
    expect(s.institutions.some((/** @type {any} */ i) => i.name === 'Priest (resident)'), 'the priest stays').toBe(true);
    for (const audience of /** @type {const} */ (['owner', 'reader'])) {
      const record = /** @type {any} */ (printRecordOf(s, { audience })); // the record the exports are handed
      const vm = buildViewModel({ settlement: record });
      const journal = JSON.stringify(buildJournalPages(vm, { settlement: record }).find((/** @type {any} */ p) => p.name === 'Institutions'));
      for (const [where, page] of [['the Journal', journal], ['the PDF', JSON.stringify(vm.services.detailed)]]) {
        expect(page, `${where}, ${audience}`).toContain('Performs the rites and receives the offerings.');
        expect(page, `${where}, ${audience}`).not.toContain('Says the sacraments');
      }
    }
  }, 120000);
});

test('no plain line of the table says a church\'s word in a town of the five', () => {
  const plains = DESC_NEEDS.flatMap((row) => row.plain.map((p) => ({ plain: p.text, line: row.lines[0] })));
  expect(plains.length).toBeGreaterThan(30);
  const wrong = plains.flatMap(({ plain, line }) => FIVE.flatMap((culture) => ['village', 'town', 'city'].flatMap((tier) => /** @type {const} */ (['owner', 'reader']).flatMap((audience) => {
    const inst = { name: 'House', desc: plain };
    const said = institutionDescShown({ ...inst, desc: line }, /** @type {any} */ (town(culture, tier, inst)), { audience });
    const alone = institutionDescShown(inst, /** @type {any} */ (town(culture, tier, inst)), { audience });
    return [said === plain ? said : '', alone].filter((x) => CHURCH.test(x)).map((x) => `${culture} ${tier} ${audience}: ${x}`);
  }))));
  expect([...new Set(wrong)]).toEqual([]);
});
