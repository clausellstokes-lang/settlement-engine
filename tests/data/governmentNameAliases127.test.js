/**
 * governmentNameAliases127.test.js — CULTURE-TRUE 127, U6b (the thirteenth chair's rulings 127-5 and 127-7 of 2026-11-30,
 * option (g1)): THE BIRTH WRITES THE PLAIN NAME, AND EVERY READER GIVES THE NEW NAME THE OLD NAME'S ANSWER. "Church
 * Council" -> "Temple Council", "Ecclesiastical Council" -> "High Temple Council", "Council of Aldermen" -> "Council of
 * Notables" (data/governmentNameAliases.js, the one table). Each arm below is a reader that keys on a government's name; for
 * each pair, the NEW name must give the answer the OLD name gives today (RED before the rename: the readers did not know
 * the new names), and the OLD name must keep it (a saved town that holds it). The expected answers are literals, today's.
 */
import { describe, expect, test } from 'vitest';
import { currentGovernmentName, GOVERNMENT_NAME_RENAMES, isOldGovernmentName } from '../../src/data/governmentNameAliases.js';
import { formKindOf, pairLicense, SEAT_TABLE } from '../../src/domain/seat/seatTable.js';
import { officeFamilyOfForm, todayOfficeTitle } from '../../src/data/cultureOfficeTitles.js';
import { officeTitleFor } from '../../src/generators/people/representatives.js';
import { boughtHallOldName, BOUGHT_HALL_NAMES } from '../../src/data/boughtHallNames.js';
import { seatMintTitleFor } from '../../src/generators/people/mintTitles.js';

const PAIRS = /** @type {const} */ ([
  ['Church Council', 'Temple Council'],
  ['Ecclesiastical Council', 'High Temple Council'],
  ['Council of Aldermen', 'Council of Notables'],
]);

describe('127 U6b: the alias table', () => {
  test('an old name reads as the new; every other value passes unchanged', () => {
    for (const [oldName, name] of PAIRS) {
      expect(currentGovernmentName(oldName)).toBe(name);
      expect(currentGovernmentName(` ${oldName} `)).toBe(name);
      expect(currentGovernmentName(`${oldName} Ascendant`)).toBe(`${name} Ascendant`);
      expect(currentGovernmentName(name)).toBe(name);
      expect(isOldGovernmentName(oldName)).toBe(true);
      expect(isOldGovernmentName(name)).toBe(false);
    }
    expect(currentGovernmentName('Theocratic Council')).toBe('Theocratic Council');
    expect(currentGovernmentName('Corrupt Council')).toBe('Corrupt Council'); // the bought hall's own old name: boughtHallNames.js reads it
    expect(currentGovernmentName("The Abbot's Moot")).toBe("The Abbot's Moot"); // a DM's own name
    expect(currentGovernmentName(null)).toBe(null);
    expect(GOVERNMENT_NAME_RENAMES.map((r) => r.name)).toEqual(['Temple Council', 'High Temple Council', 'Council of Notables']);
  });
});

describe('127 U6b: every reader gives the new name the old name\'s answer, and keeps the old name\'s (today\'s literals)', () => {
  test('the seat table: the form reader and the pair check', () => {
    const kinds = { 'Church Council': 'religious', 'Ecclesiastical Council': 'religious', 'Council of Aldermen': 'criminal' };
    for (const [oldName, name] of PAIRS) {
      expect(formKindOf(name), name).toBe(kinds[oldName]);
      expect(formKindOf(oldName), oldName).toBe(kinds[oldName]);
      expect(formKindOf(`${name} Ascendant`)).toBe(kinds[oldName]);
      expect(pairLicense(kinds[oldName], name)).toEqual({ pair: 'own', circumstance: null });
      expect(pairLicense(kinds[oldName], oldName)).toEqual({ pair: 'own', circumstance: null });
    }
    // the birth's and the transfer's draw: the religious row holds the new names only, in today's places and weights
    const rel = SEAT_TABLE.religious;
    expect(rel.alt).toBe('High Temple Council');
    expect(rel.bands.small).toEqual({ 'Temple Council': 2, 'Priestly Guidance': 1 });
    expect(rel.bands.town).toEqual({ 'Theocratic Council': 2, 'Temple Council': 1 });
    expect(rel.bands.large).toEqual({ 'High Theocratic Council': 2, 'High Temple Council': 1 });
  });

  test('the office family and the office title (cultureOfficeTitles.js, representatives.js)', () => {
    const family = { 'Church Council': 'faith', 'Ecclesiastical Council': 'faith', 'Council of Aldermen': 'underboss' };
    const title = { 'Church Council': 'Warden of the Council', 'Ecclesiastical Council': 'Lord Warden', 'Council of Aldermen': 'Mayor' };
    for (const [oldName, name] of PAIRS) {
      for (const n of [name, oldName]) {
        expect(officeFamilyOfForm(n), n).toBe(family[oldName]);
        expect(todayOfficeTitle(n, 'town'), n).toBe(title[oldName]);
        expect(officeTitleFor(n, 'town'), n).toBe(title[oldName]);
      }
    }
  });

  test('the bought hall: the town\'s birth name is "Council of Notables", and both it and a saved "Council of Aldermen" read as "Corrupt Council"', () => {
    expect(BOUGHT_HALL_NAMES[0]).toEqual({ birthName: 'Council of Notables', oldName: 'Corrupt Council' });
    expect(boughtHallOldName('Council of Notables')).toBe('Corrupt Council');
    expect(boughtHallOldName('Council of Aldermen')).toBe('Corrupt Council');
    expect(boughtHallOldName('Council of Syndics')).toBe('Corrupt City Council'); // the control: untouched
  });

  test('the seat\'s mint title (mintTitles.js): the fixer is the hall\'s, by either name; the head of a renamed council prints the name it holds', () => {
    expect(seatMintTitleFor('Council of Notables')).toEqual({ title: "the council's fixer", fallback: false });
    expect(seatMintTitleFor('Council of Aldermen')).toEqual({ title: "the council's fixer", fallback: false });
    expect(seatMintTitleFor('Temple Council')).toEqual({ title: 'the head of Temple Council', fallback: true });
    expect(seatMintTitleFor('Church Council')).toEqual({ title: 'the head of Church Council', fallback: true }); // a saved town keeps its words
  });
});
