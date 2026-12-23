/**
 * tests/domain/display/basePowerHouseLink.test.js: A BASE POWER'S NEW NAME FINDS ITS HOUSE (POWER LAW 5).
 *
 * `resolveInstitutionByName` (domain/display/houseByName.js) matched a power's name word for word to a house, so
 * on a town born now the power 'Merchants' no longer found "Merchant guilds (3-8)" and 'Artisans' no longer found
 * "Craft guilds (5-15)", and the Power tab printed the name with no link. A new name that finds nothing is read as the
 * old name it stands for (`bornNameOf`). A town stored before keeps its old names and resolves exactly as before: the
 * oracle below is the resolver as it stood before this cure, letter for letter.
 */
import { describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { resolveInstitutionByName } from '../../../src/domain/display/houseByName.js';

const towns = JSON.parse(readFileSync(new URL('../../fixtures/base-power-names/towns-born-before.json', import.meta.url), 'utf8'));

/** The resolver before the cure (the oracle for a stored town). */
const norm = (/** @type {unknown} */ name) => String(name || '').toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
function resolvedBefore(/** @type {any} */ name, /** @type {any} */ settlement) {
  if (!name) return null;
  const insts = settlement?.institutions;
  if (!Array.isArray(insts)) return null;
  const lower = String(name).toLowerCase();
  for (const inst of insts) if (inst && String(inst.name || '').toLowerCase() === lower) return inst;
  const n = norm(name);
  if (!n) return null;
  for (const inst of insts) if (inst && norm(inst.name) === n) return inst;
  return null;
}

describe('a town born now: its Merchants and Artisans find their houses', () => {
  // RE-KEYED 2026-12-23 (RUN 19; 3d53e4737e, what stands where): c24-town-2 keeps no merchant guilds house now; c24-town-4 is the lowest that keeps both houses and both powers
  const town = generateSettlementPipeline({ settType: 'town' }, null, { seed: 'c24-town-4', customContent: {} });
  const names = town.powerStructure.factions.map((/** @type {any} */ f) => f.faction);

  test('premise: both guild houses stand', () => {
    for (const house of [/^Merchant guilds \(/, /^Craft guilds \(/]) expect(town.institutions.some((/** @type {any} */ i) => house.test(i.name)), String(house)).toBe(true);
  });

  test('the born town holds the new names and the guild houses (the case stands on a real birth)', () => {
    expect(names).toContain('Merchants');
    expect(names).toContain('Artisans');
    expect(names).not.toContain('Merchant Guilds'); // anchored: the same names are found to hold "Merchants" above
    expect(names).not.toContain('Craft Guilds'); // anchored: the same names are found to hold "Artisans" above
  });

  test('Merchants resolves to the merchant guilds house', () => {
    expect(resolveInstitutionByName('Merchants', town)?.name).toMatch(/^Merchant guilds \(/);
  });

  test('Artisans resolves to the craft guilds house', () => {
    expect(resolveInstitutionByName('Artisans', town)?.name).toMatch(/^Craft guilds \(/);
  });
});

describe('a town stored with the old names resolves exactly as before', () => {
  test.each(towns.map((/** @type {any} */ t) => [t.label, t.settlement]))('%s: every power resolves to the house it resolved to before', (_label, settlement) => {
    const names = settlement.powerStructure.factions.map((/** @type {any} */ f) => f.faction);
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) expect([name, resolveInstitutionByName(name, settlement)]).toEqual([name, resolvedBefore(name, settlement)]);
  });

  test('the stored towns hold at least one old guild name that finds its house (the case is not vacuous)', () => {
    const hits = towns.flatMap((/** @type {any} */ t) => t.settlement.powerStructure.factions
      .map((/** @type {any} */ f) => f.faction).filter((/** @type {string} */ n) => /^(Merchant|Craft) Guilds$/.test(n) && resolvedBefore(n, t.settlement)));
    expect(hits.length).toBeGreaterThan(0);
  });
});
