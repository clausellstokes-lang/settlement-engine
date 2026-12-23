/**
 * houseNameCellsWhole.test.js - THE TABLE WHOLE BY TEST (NAMES ROWS BUILD 1, unit 3 of the names' order: CN-2 and CN-3;
 * the chair's N-8 point 4 (d), N-18 point 4 (f), N-20 point 11, N-23 point 6).
 *
 * REDS WHEN: a catalogue name lacks a declared cell in one of the cultures the table declares, the five and the six
 * (`houseNameCells.data.js`), or the data
 * declares a name the catalogue does not hold; a NEW or RULED cell that is built does not print its name through the door;
 * a cell of any other kind, or one that waits, prints anything but today's label, or the door's table holds a cell for it
 * (a gap is never a rule); the door's table holds a cell in one of the five that the data does not declare built; two
 * houses that can stand in one town (one tier of the catalogue) print one name in one culture or in a blend; A CULTURE WITH
 * NO CELL PRINTS AS TODAY: a culture not yet built (`NOT_YET_BUILT`) or a record that names no culture prints anything but
 * today's label; a NEW or RULED cell of the six does not name the entry that ruled it (`SIX_RULED_BY`).
 *
 * NAMES ROWS BUILD 5 (2026-12-13; START-NAMES-ROWS-BUILD-4 point 4): the six's columns joined, every cell waiting; the case
 * that said the six print as today because the table held no cell of theirs now says it of every culture with no cell
 * built, the property kept.
 */
import { describe, expect, test } from 'vitest';
import { INSTITUTION_TIERS, institutionalCatalog } from '../../../src/data/institutionalCatalog.js';
import { houseNameShownIn, HOUSE_NAMES_BY_CULTURE } from '../../../src/domain/display/churchLinesElsewhere.js';
import { institutionHouseLabel } from '../../../src/domain/display/institutionDisplayName.js';
import { CHURCH_WORD_CULTURES } from '../../../src/domain/display/churchWordCultures.js';
import { BUILT_AT_SEAM, CELL_CULTURES, CELL_KINDS, HOUSE_NAME_CELLS, NOT_YET_BUILT, SIX_RULED_BY, WAITING } from './houseNameCells.data.js';
import { everyRow } from '../../helpers/everyRow.js';

const town = (/** @type {string} */ culture) => ({ config: { culture } });

/** Every catalogue name, with the tiers it stands at. @type {Map<string, Set<string>>} */
const TIERS_OF = new Map();
for (const tier of INSTITUTION_TIERS) for (const block of Object.values(institutionalCatalog[tier] || {})) {
  for (const name of Object.keys(block)) {
    if (!TIERS_OF.has(name)) TIERS_OF.set(name, new Set());
    /** @type {Set<string>} */ (TIERS_OF.get(name)).add(tier);
  }
}
const NAMES = [...TIERS_OF.keys()];

/** Whether a cell prints a name of its own today: NEW or RULED, its name not today's label, and built.
 * @param {string} stored @param {string} culture */
const printsItsName = (stored, culture) => {
  const cell = HOUSE_NAME_CELLS[stored][culture];
  if (cell.kind !== 'NEW' && cell.kind !== 'RULED') return false;
  if (cell.name === institutionHouseLabel(stored)) return false;
  if (BUILT_AT_SEAM.includes(stored)) return !NOT_YET_BUILT.includes(culture);
  return !NOT_YET_BUILT.includes(culture) && !Object.hasOwn(WAITING[culture] || {}, stored);
};

describe('THE TABLE WHOLE BY TEST (CN-2)', () => {
  test('every catalogue name has a declared cell, of the seven kinds, in each culture the table declares, and no other name is declared', () => {
    expect(NAMES.length).toBeGreaterThan(0);
    expect(Object.keys(HOUSE_NAME_CELLS).filter((n) => !TIERS_OF.has(n))).toEqual([]);
    const gaps = [];
    for (const name of NAMES) for (const culture of CELL_CULTURES) {
      const cell = HOUSE_NAME_CELLS[name]?.[culture];
      if (!cell || !CELL_KINDS.includes(cell.kind)) gaps.push(`${culture}: ${name}`);
      else if ((cell.kind === 'NEW' || cell.kind === 'RULED') !== (typeof cell.name === 'string' && cell.name.length > 0)) gaps.push(`${culture}: ${name} (a name only with NEW or RULED)`);
    }
    expect(gaps).toEqual([]);
  });

  test('a waiting cell names its reason, and stands only on a NEW or RULED cell', () => {
    const bad = [];
    for (const [culture, cells] of Object.entries(WAITING)) for (const [stored, why] of Object.entries(cells)) {
      const cell = HOUSE_NAME_CELLS[stored]?.[culture];
      if (!cell || (cell.kind !== 'NEW' && cell.kind !== 'RULED') || typeof why !== 'string' || !why) bad.push(`${culture}: ${stored}`);
    }
    expect(bad).toEqual([]);
  });

  test('%s: a built NEW or RULED cell prints its name through the door; every other cell prints as today, by its rule', () => everyRow(CELL_CULTURES, (culture) => {
    const wrong = [];
    for (const name of NAMES) {
      const cell = HOUSE_NAME_CELLS[name][culture];
      const want = printsItsName(name, culture) ? /** @type {string} */ (cell.name) : institutionHouseLabel(name);
      const got = houseNameShownIn(name, town(culture));
      if (got !== want) wrong.push(`${name} [${cell.kind}]: prints "${got}", declared "${want}"`);
    }
    expect(wrong).toEqual([]);
  }));

  test('%s: the door\'s table holds a cell only where the data declares one built', () => everyRow(CELL_CULTURES, (culture) => {
    const undeclared = Object.entries(HOUSE_NAMES_BY_CULTURE)
      .filter(([stored, row]) => Object.hasOwn(row, culture) && !(Object.hasOwn(HOUSE_NAME_CELLS, stored) && (printsItsName(stored, culture)
        // a cell declared with the very word the house is now labelled by (rows 388 and 393) moves nothing
        || (HOUSE_NAME_CELLS[stored][culture].name === row[culture] && row[culture] === institutionHouseLabel(stored)))))
      .map(([stored, row]) => `${stored}: ${row[culture]}`);
    expect(undeclared).toEqual([]);
  }));

  test('A CULTURE WITH NO CELL PRINTS AS TODAY: every culture not yet built, and a record that names no culture, print every name as today', () => {
    expect(NOT_YET_BUILT.every((c) => CELL_CULTURES.includes(c))).toBe(true);
    const moved = [];
    for (const name of NAMES) {
      const label = institutionHouseLabel(name);
      for (const culture of NOT_YET_BUILT) if (houseNameShownIn(name, town(culture)) !== label) moved.push(`${culture}: ${name}`);
      if (houseNameShownIn(name, {}) !== label) moved.push(`no culture: ${name}`);
    }
    expect(moved).toEqual([]);
  });

  test('every NEW or RULED cell of the six names the entry that ruled it', () => {
    const bad = [];
    for (const culture of CHURCH_WORD_CULTURES) {
      const by = SIX_RULED_BY[culture];
      if (!by || !/^N-\d+ point /.test(by.default)) { bad.push(`${culture}: no entry`); continue; }
      for (const stored of Object.keys(by.cells)) if (!['NEW', 'RULED'].includes(HOUSE_NAME_CELLS[stored]?.[culture]?.kind) || !/^N-\d+ point /.test(by.cells[stored])) bad.push(`${culture}: ${stored}`);
    }
    expect(bad).toEqual([]);
  });

  test('a blended town prints the plain column: the door\'s plain cell where its table holds one (N-20 point 11 (f) rules the rest), else as today', () => {
    const wrong = [];
    for (const name of NAMES) {
      const row = Object.hasOwn(HOUSE_NAMES_BY_CULTURE, name) ? HOUSE_NAMES_BY_CULTURE[name] : null;
      const want = row && typeof row.plain === 'string' ? row.plain : institutionHouseLabel(name);
      if (houseNameShownIn(name, town('mixed')) !== want) wrong.push(name);
    }
    expect(wrong).toEqual([]);
    expect(houseNameShownIn('Druid Circle', town('mixed'))).toBe('Grove circle');
  });
});

describe('NO TWO HOUSES THAT CAN STAND IN ONE TOWN PRINT ONE NAME IN ONE CULTURE (CN-3)', () => {
  test('%s: within each tier of the catalogue, every printed name is one house\'s', () => everyRow([...new Set([...CELL_CULTURES, 'mixed', ...CHURCH_WORD_CULTURES])], (culture) => {
    const clashes = [];
    for (const tier of INSTITUTION_TIERS) {
      /** @type {Map<string, string>} */ const seen = new Map();
      for (const name of NAMES) {
        if (!(/** @type {Set<string>} */ (TIERS_OF.get(name))).has(tier)) continue;
        const printed = houseNameShownIn(name, town(culture));
        if (seen.has(printed)) clashes.push(`${tier}: ${name} and ${seen.get(printed)} print "${printed}"`);
        seen.set(printed, name);
      }
    }
    expect(clashes).toEqual([]);
  }));
});
