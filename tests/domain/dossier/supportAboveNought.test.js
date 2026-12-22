/**
 * "INSTITUTIONS BEHIND THIS POWER" (the powers chair's ruling of 2026-12-21): a house whose share for a power stands at
 * nought does not back it, so the list behind a power, and its count, read only backs above nought. The one home is
 * `deriveFactionSupport`, which serves the Power tab and the strata alike. A house nothing landed on still answers to the
 * seat (the default), and the backs page still shows every power as a slider: neither is changed.
 */
import { describe, expect, test } from 'vitest';
import { deriveFactionSupport, houseBacksOf } from '../../../src/domain/dossier/powerSupport.js';
import { applyUserEdit } from '../../../src/domain/userEdits.js';

/** @param {string[]} crises */
const TOWN = (crises) => ({
  name: 'Orderby', tier: 'town', stress: crises.map((type) => ({ type })),
  institutions: [{ name: 'Docks/port facilities' }, { name: 'Parish church' }],
  powerStructure: { factions: [
    { faction: 'Town Council', category: 'government', power: 30, isGoverning: true },
    { faction: 'Merchant Guilds', category: 'economy', power: 20 },
    { faction: 'Military/Guard', category: 'military', power: 20 },
    { faction: 'Noble Families', category: 'noble', power: 15 },
    { faction: 'Religious Authorities', category: 'religious', power: 15 },
  ] },
});
/** @param {any} town @returns {Record<string, string[]>} the houses listed behind each power */
const behind = (town) => Object.fromEntries([...deriveFactionSupport(town)].map(([power, list]) => [power, list.map((e) => e.name)]));

describe('the list behind a power reads only backs above nought', () => {
  test('in peace each house is listed behind the powers its row names', () => {
    expect(behind(TOWN([]))).toEqual({
      'Town Council': ['Docks/port facilities'], 'Merchant Guilds': ['Docks/port facilities'], 'Military/Guard': [],
      'Noble Families': [], 'Religious Authorities': ['Parish church'],
    });
  });

  test('a base part of nought: crises that lean the whole house away leave it unlisted and uncounted behind its own kinds', () => {
    const town = TOWN(['occupied', 'succession_void', 'under_siege']);
    // the premise: the reading of support holds the houses' own kinds at nought
    expect(houseBacksOf(town).get('Docks/port facilities')?.filter((b) => b.share === 0).map((b) => b.faction))
      .toEqual(['Merchant Guilds', 'Town Council']);
    const listed = behind(town);
    expect(listed).toEqual({
      // the chair, 2026-12-22: nor does a crisis's lean alone list it behind the powers the crises raise
      'Town Council': [], 'Merchant Guilds': [], 'Military/Guard': [], 'Noble Families': [], 'Religious Authorities': [],
    });
    expect(listed['Merchant Guilds'].length).toBe(0);
  });

  test('a slider saved at nought: the house is not listed and not counted behind that power', () => {
    const town = TOWN([]);
    applyUserEdit(town.institutions[0], 'backs', 'Merchant Guilds -100 · Town Council +100', { editedAt: '2026-12-21T06:00:00.000Z' });
    const listed = behind(town);
    expect(listed['Merchant Guilds']).toEqual([]);
    expect(listed['Town Council']).toEqual(['Docks/port facilities']);
  });
});
