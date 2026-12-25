/**
 * tests/domain/organizedCrimePower.test.js: THE CRIMINALS' POWER IS "ORGANIZED CRIME" (the owner, 2026-12-22: "Thieves Guild
 * should not be a power. It should be Organized Crime"). Every reader that knew the power by the words "Thieves' Guild" reads
 * the new name as it read the old one: the power stays criminal, is no guild of trade, is floored and capped in the Realm and
 * keeps its kind through a rename. A thieves' guild is a HOUSE: a place with the power and no such house names no guild.
 */
import { describe, expect, test } from 'vitest';
import { factionArchetype, printedNameArchetypeOf } from '../../src/domain/factionArchetypes.js';
import { applyFactionRenameToSettlement } from '../../src/domain/factionRename.js';
import { crimeFactionNameOf, crimeHasThievesGuild, crimeSignalOf, isCriminalOrThievesPower, withTownsOwnUnderworld } from '../../src/domain/crimeSignal.js';
import { guildOf } from '../../src/domain/facts/guild.js';
import { criminalStructureKeyOf } from '../../src/domain/facts/criminalStructureKey.js';
import { kindFromName } from '../../src/domain/facts/powerKind.js';
import { criminalPowersOf } from '../../src/domain/people/allegiance.js';
import { applyGuildToSettlement, isGuildRow } from '../../src/domain/worldPulse/thievesGuild.js';
import { chainPrintName } from '../../src/domain/display/chainPrintName.js';
import { SUPPLY_CHAIN_NEEDS } from '../../src/data/supplyChainData.js';
import { inferFactionCategory } from '../../src/generators/power/factionCategories.js';

const OLD = "Thieves' Guild";
const NEW = 'Organized Crime';
const row = (/** @type {string} */ faction, more = {}) => ({ faction, power: 20, category: 'criminal', ...more });
const town = (/** @type {string} */ faction, institutions = /** @type {any[]} */ ([])) => ({
  name: 'Ashford', tier: 'town', institutions,
  powerStructure: { governingName: 'Town Council', government: 'Town Council', factions: [
    { faction: 'Town Council', power: 60, category: 'government', isGoverning: true }, row(faction),
    { faction: 'Religion', power: 20, category: 'religious' }] },
});

describe('the power of the criminals, read by its new name', () => {
  test('its kind: criminal by the name alone, by the row, by the birth\'s stamp and by the printed name', () => {
    for (const name of [OLD, NEW]) {
      expect(factionArchetype(name), name).toBe('criminal');
      expect(factionArchetype({ faction: name }), name).toBe('criminal');
      expect(printedNameArchetypeOf(name), name).toBe('criminal');
      expect(inferFactionCategory(name), name).toBe('criminal');
      expect(isCriminalOrThievesPower(row(name)), name).toBe(true);
      expect(crimeFactionNameOf([row(name)])).toBe(name);
      expect(criminalStructureKeyOf(town(name)), name).toBe('organized');
      expect(criminalPowersOf(town(name)).map((/** @type {any} */ p) => p.faction)).toEqual([name]);
    }
  });

  test('it is no guild of trade, by its row and by the kind a rename stores', () => {
    for (const name of [OLD, NEW]) {
      expect(guildOf(town(name)), name).toBe(false);
      const kind = kindFromName(name, { governing: false, label: name, body: null, face: [] });
      expect([kind.commerceGuild, kind.estate, kind.families], name).toEqual([false, false, false]);
    }
  });

  test('the Realm floors its power and caps its legitimacy as it did the guild\'s', () => {
    expect(isGuildRow(row(NEW))).toBe(true);
    const moved = (/** @type {string} */ name) => {
      const f = /** @type {any} */ (applyGuildToSettlement(/** @type {any} */ (town(name)), 0.9)).powerStructure.factions;
      return f.map((/** @type {any} */ r) => ({ ...r, faction: r.faction === name ? 'X' : r.faction }));
    };
    expect(moved(NEW)).toEqual(moved(OLD));
    expect(moved(NEW)).not.toEqual(town('X').powerStructure.factions);
  });

  test('renamed by the maker, it is still the Realm\'s guild row', () => {
    const settlement = /** @type {any} */ (town(NEW));
    expect(applyFactionRenameToSettlement(settlement, NEW, 'The Quiet Table', { storeKind: true }).changed).toBe(true);
    const after = settlement.powerStructure.factions.find((/** @type {any} */ f) => f.faction === 'The Quiet Table');
    expect(after.kind.dmGuild).toBe(true);
    expect(isGuildRow(after)).toBe(true);
  });
});

describe('a thieves\' guild is a house', () => {
  const LINE = "On the payroll of the thieves' guild, and tells it what they hear";
  test('the power alone names no guild; a guild house does; an old power of that name still does', () => {
    const said = (/** @type {any} */ t) => withTownsOwnUnderworld(LINE, crimeSignalOf({ seats: t.powerStructure.factions, estate: t.institutions }), crimeFactionNameOf(t.powerStructure.factions));
    expect(said(town(NEW))).toBe('On the payroll of the local underworld, and tells it what they hear');
    expect(said(town(NEW, [{ name: "Thieves' guild chapter", category: 'Criminal' }]))).toBe(LINE);
    expect(said(town(OLD))).toBe(LINE);
    expect(crimeHasThievesGuild(crimeSignalOf({ seats: [row(NEW)], estate: [] }), NEW)).toBe(false);
  });
});

test('the supply chain keeps the label it was stored with, and the page prints the power\'s spelling', () => {
  const chain = /** @type {any} */ (Object.values(SUPPLY_CHAIN_NEEDS).flatMap((/** @type {any} */ need) => need.chains || []).find((/** @type {any} */ c) => c.id === 'guild_crime'));
  expect(chain.label).toBe('Organised Crime');
  expect(chainPrintName(chain, town(NEW)).label).toBe(NEW);
  expect(chainPrintName({ label: 'Gaming' }, town(NEW)).label).toBe('Gaming');
});
