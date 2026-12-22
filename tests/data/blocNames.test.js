/** THE BLOCS AND MOVEMENTS (the governments, ONE 13): 71 new names, each row with the power it leans on. */
import { describe, expect, test } from 'vitest';
import { BLOCS, blocNameAtBirth, blocOldName, blocPlural, blocRowOf } from '../../src/data/blocNames.js';
import { FACTION_DESCRIPTORS, FACTION_DESCRIPTORS_EXTRA } from '../../src/data/powerData.js';
import { BASE_POWER_NEW_NAMES, bornNameOf, oldNamesOf } from '../../src/data/basePowerNames.js';
import { ALL_GOVERNMENT_NAMES, OLD_GOVERNMENT_NAMES } from '../../src/data/governmentGrid.js';
import { FACTION_ARCHETYPES, factionArchetype } from '../../src/domain/factionArchetypes.js';
import { pluralPowerName, powerNameWithArticle } from '../../src/data/people/powerSentenceName.js';
import { blocLeansOn, blocNameUnderLaw, blocsUnderTheirPowers, layBlocs, nameBlocs } from '../../src/domain/seat/blocRows.js';
import { getMirrorFactionLabel, getMundaneLoreFactionLabel, getOpposeFactionLabel } from '../../src/generators/neighbourGenerator.js';

const RENAMED = BLOCS.filter((r) => r.name);

describe('the table', () => {
  test('71 new names, each its own; every row leans on a power', () => {
    expect(RENAMED).toHaveLength(71);
    expect(new Set(RENAMED.map((r) => r.name)).size).toBe(71);
    expect(new Set(BLOCS.map((r) => r.was)).size).toBe(BLOCS.length);
    const kinds = ['noble', 'merchant', 'religious', 'military', 'arcane', 'craft', 'government', 'criminal'];
    for (const r of BLOCS) expect(kinds, r.was).toContain(r.of);
    for (const k of kinds) expect(Object.values(FACTION_ARCHETYPES)).toContain(k);
  });
  test("no new name is a government's, a power's or another bloc's old one", () => {
    const taken = new Set([...ALL_GOVERNMENT_NAMES, ...OLD_GOVERNMENT_NAMES, ...BASE_POWER_NEW_NAMES, ...BLOCS.map((r) => r.was)].map((n) => n.toLowerCase()));
    for (const r of RENAMED) expect(taken.has(r.name.toLowerCase()), r.name).toBe(false);
    expect(RENAMED.length).toBeGreaterThan(0);
    for (const r of RENAMED) expect(r.name, r.name).not.toMatch(/\b(?:Council|Assembly|Court|Board|Bench|Seat|Government|Office|Authority)\b/); // anchored: the renamed rows are found non-empty on the line above and each name is read there
  });
  test('every name the pools and the neighbours write has its row', () => {
    const pools = [...Object.values(FACTION_DESCRIPTORS), ...Object.values(FACTION_DESCRIPTORS_EXTRA)].flat();
    for (const n of pools) expect(blocRowOf(n), n).not.toBeNull();
    const types = ['military', 'economy', 'religious', 'government', 'criminal', 'magic'];
    let seen = 0;
    for (const rel of ['allied', 'trade_partner', 'patron', 'client', 'rival', 'cold_war', 'hostile']) {
      const said = types.flatMap((t) => [getMirrorFactionLabel(t, rel, 'Ashford'), getOpposeFactionLabel(t, rel, 'Ashford')])
        .concat([0, 1, 2, 3].flatMap((i) => [getMundaneLoreFactionLabel('mirror', rel, 'Ashford', i), getMundaneLoreFactionLabel('oppose', rel, 'Ashford', i)]));
      for (const n of said.filter(Boolean)) { expect(blocRowOf(n, 'Ashford'), n).not.toBeNull(); seen += 1; }
    }
    expect(seen).toBeGreaterThan(70);
  });
});

describe('at a birth', () => {
  test('a name, with the neighbour in it where it holds one', () => {
    expect(blocNameAtBirth('The Governing Council')).toBe('The Old Hands');
    expect(blocNameAtBirth('Ashford Trading House', 'Ashford')).toBe('The Ashford Traders');
    expect(blocNameAtBirth('Trade Liaison Office', 'Ashford')).toBe('The Ashford Trade Agents');
    expect(blocNameAtBirth('Trade Liaison Office')).toBe('Trade Liaison Office');
    expect(blocNameAtBirth('The Peerage')).toBe('The Peerage');
    expect(blocNameAtBirth('Merchants')).toBe('Merchants');
  });
  test('the rows: a name, the power it leans on, twice the same; the ruler and a power are untouched', () => {
    const rows = [
      { faction: 'Noble Houses', isGoverning: true }, { faction: 'Merchants' }, { faction: "People's Council", name: "People's Council" },
      { faction: 'Trade Liaison Office', neighbourName: 'Ashford' }, { faction: 'The Peerage' },
    ];
    layBlocs(rows);
    expect(rows).toEqual([
      { faction: 'Noble Houses', isGoverning: true }, { faction: 'Merchants' },
      { faction: "The People's Cause", name: "The People's Cause", of: 'government', movement: true },
      { faction: 'The Ashford Trade Agents', neighbourName: 'Ashford', of: 'government' }, { faction: 'The Peerage', of: 'noble' },
    ]);
    const once = structuredClone(rows);
    layBlocs(rows);
    expect(rows).toEqual(once);
  });
  test('a place of an older law keeps every row, byte for byte', () => {
    for (const config of [{}, { _seatLawVersion: 2 }]) {
      const rows = [{ faction: 'The Governing Council' }];
      nameBlocs(rows, config);
      expect(rows).toEqual([{ faction: 'The Governing Council' }]);
      expect(blocNameUnderLaw('The Governing Council', config)).toBe('The Governing Council');
    }
  });
});

describe('the readers', () => {
  test('a new name reads as its old name, in the kind too', () => {
    for (const r of RENAMED.filter((x) => !x.name.includes('{n}'))) {
      expect(blocOldName(r.name)).toBe(r.was);
      expect(bornNameOf(r.name)).toBe(r.was);
      if (!r.was.includes('{n}')) expect(factionArchetype(r.name), r.name).toBe(factionArchetype(r.was));
      expect(oldNamesOf(r.name)).toEqual([r.name, r.was]);
    }
    expect(bornNameOf('Military')).toBe('Military Party');
    expect(bornNameOf('Silver Hand')).toBe('Silver Hand');
  });
  test('the power a row leans on: stored, or told by an old name; a power leans on nobody', () => {
    expect(blocLeansOn({ faction: 'Silver Hand', of: 'noble' })).toBe('noble');
    expect(blocLeansOn({ faction: 'The Shadow Compact' })).toBe('criminal');
    expect(blocLeansOn({ faction: 'Merchants' })).toBeNull();
    expect(blocLeansOn({ faction: 'The Governing Council', isGoverning: true })).toBeNull();
    expect(blocLeansOn({ faction: 'The Harbour Traders' })).toBeNull();
    expect(blocLeansOn({ faction: 'Ashford Trading House', neighbourName: 'Ashford' })).toBe('merchant');
    expect(blocLeansOn({ faction: 'Trade Liaison Office', neighbourName: 'Ashford' }, { occupied: true })).toBe('occupation');
  });
  test('a renamed Artisans keeps its blocs under it: the stored verdict parts it from the Merchants, not the new name', () => {
    const rows = [{ faction: 'The Long Table', category: 'economy', kind: { families: false, craftPower: true } }, { faction: 'Merchants', category: 'economy' }, { faction: 'Any Hands', of: 'craft' }, { faction: 'Any Traders', of: 'merchant' }];
    expect(blocsUnderTheirPowers(rows).map((r) => r.faction)).toEqual(['The Long Table', 'Any Hands', 'Merchants', 'Any Traders']);
  });
  test('the number of a name in a sentence', () => {
    expect(pluralPowerName('The Undecided')).toBe(true);
    expect(pluralPowerName('The Commons for Reform')).toBe(true);
    expect(pluralPowerName('The Agents of Ashford')).toBe(true);
    expect(pluralPowerName('The Defence Compact with Thebes')).toBe(false);
    expect(pluralPowerName('The Old Hands')).toBe(true);
    expect(pluralPowerName("The People's Cause")).toBe(false);
    expect(blocPlural('Merchants')).toBeNull();
    expect(powerNameWithArticle('The Undecided')).toBe('the Undecided');
  });
});
