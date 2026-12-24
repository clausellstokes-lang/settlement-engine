/**
 * tests/domain/seat/hiddenPowersUnsaid.test.js: the page's half (domain/seat/readerFace.js) of migration 260. A POWER ITS MAKER HIDES IS
 * SPOKEN OF BY NO OTHER POWER'S LINE, and the house its own kind of government sits in leaves with it; every other sentence stands. The
 * server's half is tests/security/hiddenPowersUnsaid.pglite.test.js, which holds the two equal.
 */
import { describe, it, expect } from 'vitest';
import { readerFaceOf, BASE_NAMES, RIVAL_NOTES, HOLDERS_HOUSES } from '../../../src/domain/seat/readerFace.js';
import { annotateFactionStanding } from '../../../src/generators/power/factionStanding.js';
import { BASE_POWER_RENAMES } from '../../../src/data/basePowerNames.js';
import { GOVERNMENT_HOUSES } from '../../../src/data/governmentGrid.js';

/** The base powers the standing lines weigh, each beside the words a line may call it by. */
const POWERS = [
  { faction: 'Merchants', category: 'economy', says: /merchant (?:guild|interest|class)|the merchants\b/i },
  { faction: 'Artisans', category: 'economy', says: /craft guild/i },
  { faction: 'Religion', category: 'religious', says: /clergy|religious authorit/i },
  { faction: 'Mages', category: 'magic', says: /arcane orders/i },
  { faction: 'Military', category: 'military', says: /with the military|than the military|(?:watch|garrison) is far stronger/i },
  { faction: 'Organized Crime', category: 'criminal', says: /the guild\b|criminal network/i },
  { faction: 'Nobility', category: 'noble', says: /noble (?:house|famil)/i },
];

describe('a hidden power is spoken of by no other power\'s line', () => {
  it('of every line the generator writes of a rival, at every weight, none is left; and a line that speaks of nobody hidden stands byte for byte', () => {
    let told = 0;
    for (let n = 0; n < 400; n += 1) {
      const weight = (i) => 8 + ((n * 7 + i * i * 13 + i * n * 5) % 34);
      const rows = [{ faction: 'Officials', category: 'government', power: 45, isGoverning: true, desc: '' }, ...POWERS.map(({ faction, category }, i) => ({ faction, category, power: weight(i), desc: 'Own words.' }))].sort((a, b) => b.power - a.power);
      annotateFactionStanding(rows, { body: n % 2 ? 'watch' : 'garrison' });
      for (const p of POWERS) {
        const town = { tier: 'town', powerStructure: { governingName: 'Officials', factions: rows.map((f) => (f.faction === p.faction ? { ...f, hidden: true } : f)) } };
        const others = (s) => s.powerStructure.factions.filter((f) => f.faction !== p.faction);
        if (others(town).some((f) => p.says.test(f.desc.replaceAll(`the ${p.faction}`, '')))) told += 1;
        const now = others(readerFaceOf(town));
        now.forEach((f, i) => {
          const was = others(town)[i].desc;
          expect(p.says.test(f.desc.replaceAll(`the ${p.faction}`, '')), `${p.faction} in ${f.faction}: ${f.desc}`).toBe(false);
          // what is left is the row's own sentences, in their order, none written anew
          let from = 0;
          for (const part of f.desc.split(/(?<=[.!?]) /)) { const at = was.indexOf(part, from); expect(at, part).toBeGreaterThan(-1); from = at + part.length; }
        });
      }
      expect(readerFaceOf({ tier: 'town', powerStructure: { governingName: 'Officials', factions: rows } }).powerStructure.factions).toBe(rows);
    }
    expect(told, 'positive control').toBeGreaterThan(400);
  });

  it('where the base power itself is shown, the line is that power\'s, and stands', () => {
    // as a record made before 2026-12-24 says it, and as it is said today
    for (const traders of ['the merchant guilds', 'the merchants']) {
    const row = { faction: 'Artisans', category: 'economy', power: 12, desc: `Own words. Running close behind ${traders} in a sustained dispute over who sets the terms for finished goods.` };
    const town = (...more) => ({ tier: 'town', powerStructure: { factions: [row, { faction: 'Merchants', category: 'economy', hidden: true }, ...more] } });
    expect(readerFaceOf(town()).powerStructure.factions[0].desc).toBe('Own words.');
    for (const faction of ['The Trade Compact', 'The Merchant Bloc', 'The Salt Merchants']) expect(readerFaceOf(town({ faction, category: 'economy' })).powerStructure.factions[0].desc, faction).toBe('Own words.');
    // a bloc is hidden and the base power shown, by its new name or its old one
    for (const faction of ['Merchants', 'the merchants', 'Merchant Guilds']) {
      const beside = { tier: 'town', powerStructure: { factions: [row, { faction: 'The Trade Compact', category: 'economy', hidden: true }, { faction, category: 'economy' }] } };
      expect(readerFaceOf(beside), faction).toBe(beside);
    }
    // an older copy, whose own rows do not say which is hidden, is read beside the settlement that does
    const older = { tier: 'town', powerStructure: { factions: [row, { faction: 'Merchants', category: 'economy' }] } };
    expect(readerFaceOf(older, town()).powerStructure.factions[0].desc).toBe('Own words.');
    }
  });

  it('the houses that would tell a holder are the grid\'s own, power by power', () => {
    const grid = {};
    for (const [name, h] of Object.entries(GOVERNMENT_HOUSES)) if (h.power !== 'folk') (grid[{ merchants: 'merchant', artisans: 'craft' }[h.power] ?? h.power] ??= []).push(name);
    expect(Object.fromEntries(Object.entries(HOLDERS_HOUSES).filter(([k]) => k !== 'steward').map(([k, v]) => [k, [...v].sort()]))).toEqual(Object.fromEntries(Object.entries(grid).map(([k, v]) => [k, v.sort()])));
    expect(Object.values(RIVAL_NOTES).flat().every((p) => new RegExp(`^${p}$`))).toBe(true);
  });

  it('the base powers\' names are the one table\'s, each new name in one kind with the old names that became it', () => {
    expect(Object.values(BASE_NAMES).flat().sort()).toEqual([...new Set([...Object.entries(BASE_POWER_RENAMES).flat(), 'Mages'].map((n) => n.toLowerCase()))].sort());
    for (const [was, now] of Object.entries(BASE_POWER_RENAMES)) expect(Object.values(BASE_NAMES).some((l) => l.includes(was.toLowerCase()) && l.includes(now.toLowerCase())), was).toBe(true);
  });
});
