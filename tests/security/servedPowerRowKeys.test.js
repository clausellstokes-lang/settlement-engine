/**
 * tests/security/servedPowerRowKeys.test.js: A READER'S ROW OF A SHOWN POWER IS BUILT FROM A LIST OF KEYS.
 * What is guaranteed, by label:
 *   K1  at the page's door (plain and pressed) and in the twin, a shown power's row carries no key that is not on the list
 *       of keys a reader may have: a key this list does not name is not served, whatever wrote it.
 *   K2  every key a reader read of a power before stays read: a row that carries the listed keys is served with each of
 *       them, its value as stored.
 *   K3  the whole share serves the rows as before, without the carried figure of the maker's pushes.
 *   K4  the maker's own record is not written on.
 *   K5  a town that keeps a power hidden serves a reader the same line of the ruler's place as the same town made without
 *       that power.
 */
import { describe, it, expect } from 'vitest';
import { toPublicSafe, publicVeiledRecordOf, READER_POWER_KEYS } from '../../src/domain/display/publicSafe.js';
import { withRulerPlaceCut } from '../../src/domain/factions/legitimacyPlace.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

/** One value for each listed key, as a writer of that key writes it. */
const LISTED = {
  faction: 'Salt Ring', name: 'Salt Ring', id: 'faction.salt_ring', category: 'guild', kind: 'guild', power: 30,
  powerLabel: 'Strong', desc: 'Keeps its own.', description: 'Raised by the fishers.', isGoverning: false, hidden: false,
  modifier: 'patient', modifiers: ['occupier'], contestsNiche: 'the salt trade', legitimacyCrisis: false,
  crisisNote: 'Holds through the dearth.', source: 'neighbour', neighbourName: 'Gullhaven', status: 'active',
  impairments: [], internalSeats: {}, memberNpcIds: ['npc.a'], createdByEventId: 'ev.1', momentumBand: 'steady',
  rivals: ['Net Wardens'], controlledInstitutions: ['Salt Pans'], suppressedInstitutions: [], powerHighWater: 31,
  updatedByPulse: 4, legitimacy: 50, interregnumSinceTick: 2, materializedBy: 'density', materializedAtTick: 3,
  materializedCause: 'growth', own: true, institution: 'Salt Pans', person: 'Ana Reed', label: 'Salt Ring', type: 'guild',
  governmentPreference: 'council', controlsInstitutionIds: ['inst.salt_pans'], influence: 3, score: 3, weight: 1, strength: 2,
  seats: 11, vacancy: null, goals: ['Hold the pans.'],
  rawPower: 31.5, members: [{ id: 'npc.a', name: 'Ana Reed', role: 'Factor' }], _timePressure: { wealth: 1 },
  _userEdits: { desc: { value: 'Keeps its own.', originalValue: 'Kept its own.', editedAt: '2026-12-21T06:00:00.000Z' } }, _authored: true,
};
const NOT_LISTED = { backsShift: 7, tallyNobodyListed: 3, anotherNewFigure: { at: 2 } };
const TOWN = () => ({
  name: 'Gullhaven', tier: 'town',
  powerStructure: { factions: [
    { faction: 'Net Wardens', category: 'civic', power: 70, isGoverning: true, desc: 'The wardens meet at dawn.', backsShift: -7 },
    { ...structuredClone(LISTED), ...structuredClone(NOT_LISTED) },
  ] },
});
const rows = (rec) => rec.powerStructure.factions;
const DOORS = [
  ['the page\'s door', (t) => toPublicSafe(t)],
  ['the pressed door', (t) => toPublicSafe(t, { pressed: true })],
  ['the twin', (t) => publicVeiledRecordOf(t)],
];

describe('a reader\'s row of a shown power is built from a list of keys', () => {
  it('the list names each key once', () => {
    expect(new Set(READER_POWER_KEYS).size).toBe(READER_POWER_KEYS.length);
    for (const key of Object.keys(NOT_LISTED)) expect(READER_POWER_KEYS).not.toContain(key); // anchored: the same list is found to hold every listed key on the line below
    for (const key of Object.keys(LISTED)) expect(READER_POWER_KEYS, key).toContain(key);
  });

  for (const [name, road] of DOORS) {
    it(`K1 ${name} serves no key the list does not name`, () => {
      const served = rows(road(TOWN()));
      expect(served).toHaveLength(2);
      for (const row of served) {
        expect(Object.keys(row).filter((k) => !READER_POWER_KEYS.includes(k)), String(row.faction)).toEqual([]);
        for (const key of Object.keys(NOT_LISTED)) expect(Object.hasOwn(row, key), key).toBe(false);
      }
      // and the carried figure's key stands nowhere in the whole served copy
      expectAbsentWithAnchor(JSON.stringify(road(TOWN())), 'backsShift', 'faction');
    });

    it(`K2 ${name} serves every listed key a row carries`, () => {
      const row = rows(road(TOWN()))[1];
      // the figures the twin prints are its own reading of the shares (the born figure is the maker's): not compared here
      const printed = new Set(['power', 'powerLabel']);
      // as each road already serves them: the born figure is the maker's in the twin (its printed figures take it out);
      // the door serves the ledger as the bare fact of the edit
      const twin = name === 'the twin';
      for (const [key, value] of Object.entries(LISTED)) {
        if (key === 'rawPower' && twin) { expect(Object.hasOwn(row, key), key).toBe(false); continue; }
        expect(Object.hasOwn(row, key), key).toBe(true);
        if (key === '_userEdits' && !twin) { expect(row[key], key).toEqual({ desc: {} }); continue; }
        if (!printed.has(key)) expect(row[key], key).toEqual(value);
      }
      expect(Object.keys(LISTED).filter((k) => !READER_POWER_KEYS.includes(k)), 'the set is of listed keys').toEqual([]);
      expect(READER_POWER_KEYS.filter((k) => !Object.hasOwn(LISTED, k)), 'the set holds every listed key').toEqual([]);
    });
  }

  it('K3 the whole share serves the rows as before, without the carried figure', () => {
    const served = rows(toPublicSafe(TOWN(), { full: true }));
    for (const row of served) expect(Object.hasOwn(row, 'backsShift')).toBe(false);
    expectAbsentWithAnchor(JSON.stringify(toPublicSafe(TOWN(), { full: true })), 'backsShift', 'faction');
    expect(served[1]).toEqual({ ...LISTED, tallyNobodyListed: 3, anotherNewFigure: { at: 2 } });
  });

  it('K4 the maker\'s own record is not written on', () => {
    const town = TOWN();
    for (const [, road] of [...DOORS, ['whole', (t) => toPublicSafe(t, { full: true })]]) road(town);
    expect(town).toEqual(TOWN());
  });

  it('K5 a town that keeps a power hidden serves the same line of the ruler\'s place as the same town without it', () => {
    const open = (power) => [
      { faction: 'Net Wardens', category: 'civic', power: 20, isGoverning: true },
      { faction: 'Salt Ring', category: 'guild', power, desc: 'Keeps its own.' },
      { faction: 'Rope Walk', category: 'craft', power: 22 },
    ];
    for (const rival of [10, 30, 60]) {
      for (const kept of [5, 40, 90]) {
        const town = (rows) => withRulerPlaceCut({ name: 'Gullhaven', tier: 'town', powerStructure: { publicLegitimacy: { score: 60, label: 'Approved', breakdown: { base: 10 } }, factions: rows } });
        const withHidden = town([...open(rival), { faction: 'Thornwood Compact', category: 'guild', power: kept, hidden: true }]);
        const without = town(open(rival));
        for (const [name, road] of DOORS) {
          const at = `${name}, rival ${rival}, kept ${kept}`;
          expect(road(withHidden).powerStructure.publicLegitimacy, at).toEqual(road(without).powerStructure.publicLegitimacy);
        }
      }
    }
    // the line is there to compare: a ruler outranked in the open carries it
    expect(toPublicSafe(withRulerPlaceCut({ name: 'G', tier: 'town', powerStructure: { publicLegitimacy: { score: 60, label: 'Approved', breakdown: { base: 10 } }, factions: open(60) } })).powerStructure.publicLegitimacy.breakdown.place).toBeLessThan(0);
  });
});
