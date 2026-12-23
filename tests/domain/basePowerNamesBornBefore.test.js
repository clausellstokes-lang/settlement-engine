/**
 * tests/domain/basePowerNamesBornBefore.test.js: A TOWN STORED BEFORE THE SIMPLER NAMES READS AS IT DID (BIRTHS 1). The
 * births now write the base powers' simpler names; a town stored before is never born again. Opened through the
 * store's own doors (the migration chain, the normaliser), each of the four towns stored with the old names keeps every
 * power's name letter for letter, and nothing new is written on it. A maker's own name for a power, where one is stored,
 * is never replaced: on a town stored before, and on a town born now whose maker gave a power an old base name.
 */
import { describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { migrateSettlementToLatest } from '../../src/domain/settlementMigrations.js';
import { normalizeSettlement } from '../../src/domain/normalizeSettlement.js';
import { applyFactionRenameToSettlement } from '../../src/domain/factionRename.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { BASE_POWER_NEW_NAMES } from '../../src/data/basePowerNames.js';
import { everyRow } from '../helpers/everyRow.js';

const towns = JSON.parse(readFileSync(new URL('../fixtures/base-power-names/towns-born-before.json', import.meta.url), 'utf8'));
const namesOf = (/** @type {any} */ s) => s.powerStructure.factions.map((/** @type {any} */ f) => f.faction);
const opened = (/** @type {any} */ s) => /** @type {any} */ (normalizeSettlement(/** @type {any} */ (migrateSettlementToLatest(structuredClone(s)))));
const newNameIn = (/** @type {unknown} */ v) => BASE_POWER_NEW_NAMES.some((n) => JSON.stringify(v).includes(`"${n}"`));

describe('a town stored with the old base names, opened now', () => {
  test('%s keeps every power\'s name, and no new name is written on it', () => everyRow(towns.map((/** @type {any} */ t) => [t.label, t.settlement]), (_label, settlement) => {
    const stored = JSON.stringify(settlement);
    const town = opened(settlement);
    expect(namesOf(town)).toEqual(namesOf(settlement));
    expect(newNameIn(settlement)).toBe(false);
    expect(newNameIn(town)).toBe(false);
    expect(JSON.stringify(settlement)).toBe(stored);
  }));

  test('a maker\'s own name for a base power, stored on a town born before, is kept', () => {
    const settlement = structuredClone(towns[0].settlement);
    const old = namesOf(settlement).find((/** @type {string} */ n) => n === 'Religious Authorities' || n === 'Merchant Guilds');
    expect(old).toBeTruthy();
    expect(applyFactionRenameToSettlement(settlement, old, 'The Lantern Synod').changed).toBe(true);
    const town = opened(settlement);
    expect(namesOf(town)).toEqual(namesOf(settlement));
    expect(namesOf(town)).toContain('The Lantern Synod');
  });
});

describe('a town born now whose maker gives a power an old base name', () => {
  test('the maker\'s name is kept as the maker wrote it', () => {
    const born = generateSettlementPipeline({ settType: 'town' }, null, { seed: 'c24-town-1', customContent: {} });
    const settlement = structuredClone(born);
    expect(namesOf(settlement)).toContain('Religion');
    expect(applyFactionRenameToSettlement(settlement, 'Religion', 'Religious Authorities').changed).toBe(true);
    const town = opened(settlement);
    expect(namesOf(town)).toEqual(namesOf(settlement));
    expect(namesOf(town)).toContain('Religious Authorities');
    expect(namesOf(town)).not.toContain('Religion'); // anchored: the same names are found to hold "Religious Authorities" on the line above
  });
});
