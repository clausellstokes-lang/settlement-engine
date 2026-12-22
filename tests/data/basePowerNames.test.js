/**
 * tests/data/basePowerNames.test.js: THE BASE POWERS' NAMES (POWER LAW 5). The closed list letter for letter, the
 * readers' door, and the birth's category stamp: no new name is stamped 'other', each is stamped as its old name is.
 */
import { describe, expect, test } from 'vitest';
import { BASE_POWER_NEW_NAMES, BASE_POWER_RENAMES, basePowerNameAtBirth, bornNameOf, isBasePower } from '../../src/data/basePowerNames.js';
import { inferFactionCategory } from '../../src/generators/power/factionCategories.js';

describe('the base powers\' names', () => {
  test('the closed list, letter for letter', () => {
    expect(BASE_POWER_RENAMES).toEqual({
      'Religious Authorities': 'Religion', 'Merchant Guilds': 'Merchants', 'Craft Guilds': 'Artisans',
      'Military/Guard': 'Military', 'Military Party': 'Military', 'Arcane Orders': 'Arcane', 'Noble Houses': 'Nobility',
      'Noble Families': 'Nobility', 'Landed Gentry': 'Gentry', 'Manor Household': 'Manor',
      "Thieves' Guild": 'Organized Crime',
    });
    expect([...BASE_POWER_NEW_NAMES].sort()).toEqual(['Arcane', 'Artisans', 'Gentry', 'Manor', 'Merchants', 'Military', 'Nobility', 'Organized Crime', 'Religion']);
  });

  test('the power "Thieves\' Guild" is "Organized Crime" (the owner, 2026-12-22), by its exact capitals; a house keeps its name', () => {
    expect(basePowerNameAtBirth("Thieves' Guild")).toBe('Organized Crime');
    expect(bornNameOf('Organized Crime')).toBe("Thieves' Guild");
    expect(bornNameOf("Thieves' Guild")).toBe("Thieves' Guild");
    for (const other of ['Organized crime', 'organized crime', 'Organised Crime', "Thieves' guild chapter", "Thieves' guild (powerful)"]) {
      expect(bornNameOf(other)).toBe(other);
      expect(basePowerNameAtBirth(other)).toBe(other);
    }
  });

  test('the readers\' door: a new name reads as one old name of its own; an old name and any other value read as they are', () => {
    for (const fresh of BASE_POWER_NEW_NAMES) expect(BASE_POWER_RENAMES[bornNameOf(fresh)]).toBe(fresh);
    for (const old of Object.keys(BASE_POWER_RENAMES)) { expect(bornNameOf(old)).toBe(old); expect(basePowerNameAtBirth(old)).toBe(BASE_POWER_RENAMES[old]); }
    for (const other of ['Elder Council', 'The Religion', 'Mages Guild', 'religion', '', null, undefined, 7]) expect(bornNameOf(other)).toBe(other);
    expect(isBasePower('Nobility', 'Noble Houses')).toBe(true);
    expect(isBasePower('Noble Houses', 'Noble Houses')).toBe(true);
    expect(isBasePower('Noble Families', 'Noble Houses')).toBe(false);
    expect(isBasePower('Gentry', 'Noble Houses')).toBe(false);
  });

  test('the category stamp knows each new name: never \'other\', and as its old name is stamped', () => {
    for (const [old, fresh] of Object.entries(BASE_POWER_RENAMES)) {
      expect(inferFactionCategory(fresh), fresh).not.toBe('other');
      expect(inferFactionCategory(fresh), fresh).toBe(inferFactionCategory(old));
    }
    expect(inferFactionCategory('Religion')).toBe('religious');
    expect(inferFactionCategory('Nobility')).toBe('noble');
  });
});
