/**
 * A HOUSE IS KNOWN BY ITS EARLIER NAMES TOO: the forms the door lists for a house keep every label it printed before the
 * second pass's new words, so a line written under an earlier one is still found.
 */
import { describe, expect, test } from 'vitest';
import { houseNameFormsOf } from '../../../src/domain/display/churchLinesElsewhere.js';
import { HOUSE_LABEL_WORDS, SERVICE_SPELLINGS, institutionDisplayName, institutionEarlierLabel } from '../../../src/domain/display/institutionDisplayName.js';
import { GOOD_NAMES_REWORDED, goodNamePrinted } from '../../../src/domain/display/goodNamesPrinted.js';
import { INSTITUTION_SERVICES } from '../../../src/data/institutionServices.js';
import { ALL_CATALOG_NAMES } from '../../../src/domain/institutions/institutionCategory.js';

describe('a house is known by its earlier names too', () => {
  test('for every name of the catalogue, the earlier label stands in the list', () => {
    const missing = [...ALL_CATALOG_NAMES].filter((name) => !houseNameFormsOf(name).includes(institutionEarlierLabel(name)));
    expect(missing).toEqual([]);
  });
  test('every label the new words replaced stands in the list of the house that printed it', () => {
    const forms = new Set([...ALL_CATALOG_NAMES].flatMap((name) => houseNameFormsOf(name)));
    expect(Object.keys(HOUSE_LABEL_WORDS).filter((earlier) => !forms.has(earlier))).toEqual([]);
  });
  test('a culture cell that changed its capitals keeps its earlier form', () => {
    expect(houseNameFormsOf('Druid Circle')).toEqual(expect.arrayContaining(['Grove Circle', 'Druid Circle']));
  });
});

describe('the services\' spellings and the reworded goods (rows 376, 415 and 422)', () => {
  test('two services print the word another is stored under, and no third', () => {
    const stored = new Set(Object.values(INSTITUTION_SERVICES).flatMap((menu) => Object.keys(menu)));
    expect(Object.values(SERVICE_SPELLINGS).filter((label) => stored.has(label)).sort()).toEqual(['Heavy labour', 'Labour hire']);
  });
  test('every service spelled here prints its word', () => {
    expect(Object.keys(SERVICE_SPELLINGS)).toContain('Labor hire');
    expect(Object.keys(SERVICE_SPELLINGS).map((stored) => institutionDisplayName(stored))).toEqual(Object.values(SERVICE_SPELLINGS));
  });
  test('a reworded good prints its one name', () => {
    expect(Object.entries(GOOD_NAMES_REWORDED).map(([stored, printed]) => [goodNamePrinted(stored), printed]))
      .toEqual([['Exotic goods', 'Exotic goods'], ['Milled timber', 'Milled timber'],
        ['Grain (beside its own harvest)', 'Grain (beside its own harvest)']]);
  });
});
