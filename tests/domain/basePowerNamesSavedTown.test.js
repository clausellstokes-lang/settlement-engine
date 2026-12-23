/**
 * tests/domain/basePowerNamesSavedTown.test.js: A SAVED TOWN KEEPS THE NAMES IT WAS BORN WITH, AND READS THE SAME
 * (POWER LAW 5). Four towns stored with the old base names (`tests/fixtures/base-power-names/towns-born-before.json`,
 * born before the simpler names) and what each read as before the names changed (`readings-before.json`, taken by
 * `tests/helpers/basePowerNamesReadings.js` on the code before): its powers' kinds, its legitimacy, its income lines.
 * The readings after are the readings before, to the letter; nothing stored is rewritten.
 *
 * And the other half of the road: the same town with each old base name written as its new name reads, power for
 * power, the same kinds, the same legitimacy and the same income lines.
 */
import { describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { readingsOf } from '../helpers/basePowerNamesReadings.js';
import { BASE_POWER_RENAMES } from '../../src/data/basePowerNames.js';
import { everyRow } from '../helpers/everyRow.js';

const read = (/** @type {string} */ name) => JSON.parse(readFileSync(new URL(`../fixtures/base-power-names/${name}`, import.meta.url), 'utf8'));
const towns = read('towns-born-before.json');
const before = read('readings-before.json');
const OLD = Object.keys(BASE_POWER_RENAMES);

/** Every string of a value that is exactly an old base name, written as its new name (a power's name wherever it is copied). */
const renamed = (/** @type {any} */ v) => (typeof v === 'string' ? (Object.hasOwn(BASE_POWER_RENAMES, v) ? BASE_POWER_RENAMES[v] : v)
  : Array.isArray(v) ? v.map(renamed)
    : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [renamed(k), renamed(x)])) : v);
const VERDICTS = ['stamp', 'archetype', 'archetypeOfName', 'archetypeOfBareRow', 'printedArchetype', 'backing', 'backingOfBareRow', 'kind', 'families', 'crisisRow'];
const verdictsOf = (/** @type {any} */ r) => ({
  powers: r.powers.map((/** @type {any} */ p) => Object.fromEntries(VERDICTS.map((k) => [k, p[k]]))),
  guild: r.guild, rulerPlace: r.rulerPlace, legitimacy: r.legitimacy, incomeLines: r.incomeLines,
});

describe('a town stored with the old base names', () => {
  test('the stored towns hold every one of the eleven old names, and none of the new', () => {
    const names = new Set(towns.flatMap((/** @type {any} */ t) => t.settlement.powerStructure.factions.map((/** @type {any} */ f) => f.faction)));
    for (const old of OLD) expect(names.has(old), old).toBe(true);
    for (const fresh of Object.values(BASE_POWER_RENAMES)) expect(names.has(fresh), fresh).toBe(false);
  });

  test('%s reads the same before and after', () => everyRow(towns.map((/** @type {any} */ t, /** @type {number} */ i) => [t.label, t.settlement, before[i]]), (label, settlement, was) => {
    expect(was.label).toBe(label);
    const stored = JSON.stringify(settlement);
    expect(readingsOf(settlement)).toEqual(was.readings);
    expect(JSON.stringify(settlement)).toBe(stored);
  }));

  test('%s, its old names written as the new, reads the same kinds, legitimacy and income lines', () => everyRow(towns.map((/** @type {any} */ t, /** @type {number} */ i) => [t.label, t.settlement, before[i]]), (_label, settlement, was) => {
    expect(verdictsOf(readingsOf(renamed(settlement)))).toEqual(verdictsOf(was.readings));
  }));
});
