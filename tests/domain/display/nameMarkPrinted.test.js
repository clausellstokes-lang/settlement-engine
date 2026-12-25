/**
 * nameMarkPrinted.test.js: AN INSTITUTION'S NAME IS PRINTED WITH THE CURLED MARK (the second pass, sheet 4, row 336), the
 * stored one keeps the straight mark, and a name printed so is found by whatever looks a name up: one case for each.
 */
import { describe, expect, it } from 'vitest';
import { institutionalCatalog } from '../../../src/data/institutionalCatalog.js';
import { HOUSE_NAMES_BY_CULTURE } from '../../../src/data/houseNamesByCulture.js';
import { INSTITUTION_SERVICES } from '../../../src/data/institutionServices.js';
import { institutionDisplayName, institutionHouseLabel, nameMarkPrinted } from '../../../src/domain/display/institutionDisplayName.js';
import { institutionDisplayNameShownIn, institutionHouseLabelShownIn } from '../../../src/domain/display/institutionDisplayNameShown.js';
import { linkMentions } from '../../../src/domain/dossier/linkMentions.js';
import { foldSearchText, matchScore } from '../../../src/domain/dossier/dossierSearch.js';
import { institutionChoices } from '../../../src/domain/townEdit/institutionChoices.js';
import { matchCompendium } from '../../../src/components/compendium/compendiumSearchList.js';
import { searchCompendium } from '../../../src/domain/compendium/searchIndex.js';
import { housesFound } from '../../../src/components/generate/searchWords.js';
import { houseNamePrinted } from '../../../src/components/generate/formNames.js';

const CURLED = 'Mages\u2019 guild';
const names = [...new Set([...Object.values(institutionalCatalog).flatMap((size) => Object.values(size).flatMap((rows) => Object.keys(rows))),
  ...Object.keys(INSTITUTION_SERVICES), ...Object.values(INSTITUTION_SERVICES).flatMap((rows) => Object.keys(rows))])];

describe('row 336', () => {
  it('every name of the catalogue is printed with no straight mark; the seams that are stored and compared keep it', () => {
    const marked = names.filter((n) => n.includes("'"));
    expect(marked.length).toBeGreaterThan(30);
    for (const name of marked) {
      for (const label of [institutionDisplayName(name), institutionHouseLabel(name)]) {
        expect(label).toContain("'");
        expect(nameMarkPrinted(label)).toBe(label.replace(/'/g, '\u2019'));
      }
    }
    expect([institutionHouseLabelShownIn("Mages' guild", null), institutionDisplayNameShownIn("Mages' guild", null), houseNamePrinted("Mages' guild")]).toEqual([CURLED, CURLED, CURLED]);
  });

  it('and every name by a settlement\'s tradition', () => {
    const own = [...new Set(Object.values(HOUSE_NAMES_BY_CULTURE).flatMap((row) => Object.values(row)))].filter((n) => n.includes("'"));
    expect(own.length).toBeGreaterThan(40);
    for (const name of own) expect(nameMarkPrinted(name)).toBe(name.replace(/'/g, '\u2019'));
  });

  it('a maker\'s own name is never changed', () => {
    expect(nameMarkPrinted("Old Tam's hall")).toBe("Old Tam's hall");
  });

  it('the links in a settlement\'s prose find it under either mark, and leave the text as it is written', () => {
    const index = { institutions: [{ id: 'institution.mages', type: 'institution', currentName: "Mages' guild", identity: { interactive: true } }] };
    for (const written of ["Mages' guild", CURLED]) {
      expect(linkMentions(`Ask at the ${written}.`, /** @type {any} */ (index)).find((s) => s.type === 'link')).toMatchObject({ value: written, id: 'institution.mages' });
    }
  });

  it('the search of a settlement finds it, typed either way', () => {
    for (const typed of ["mages' guild", CURLED]) {
      for (const name of ["Mages' guild", CURLED]) expect(matchScore({ names: [name], text: [] }, foldSearchText(typed))).toBeGreaterThan(0);
    }
  });

  it('the Compendium\'s search and the form\'s find it, typed either way', () => {
    for (const typed of ["mages' guild", CURLED]) {
      expect(matchCompendium(typed, [{ term: CURLED, category: 'Institutions' }])).toHaveLength(1);
      expect(searchCompendium(typed, { index: /** @type {any} */ ([{ term: CURLED, category: 'Institutions', keywords: '' }]) })).toHaveLength(1);
      expect(housesFound({ Economy: { [CURLED]: { desc: '' } } }, typed).matches.has(CURLED)).toBe(true);
    }
  });

  it('the choices of the edit pages find it, typed either way', () => {
    const town = { name: 'A town', tier: 'city', config: { tradeRouteAccess: 'road' }, institutions: [] };
    const found = (search) => institutionChoices(town, { search: search.toLowerCase() }).groups.flatMap((g) => g.rows).map((r) => r.name);
    expect(found("Mages' guild")).toContain("Mages' guild");
    expect(found(CURLED)).toEqual(found("Mages' guild"));
  });
});
