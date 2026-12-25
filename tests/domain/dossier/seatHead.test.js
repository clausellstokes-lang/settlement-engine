/**
 * seatHead.test.js: the head of the Power page as the record tells it (GOVERNMENT ONE 6), and the doors its names open.
 */
import { describe, expect, test } from 'vitest';
import { layGovernment, withCrisis } from '../../../src/domain/seat/governmentRecord.js';
import { boxFor, governmentOfBox } from '../../../src/data/governmentGrid.js';
import { seatHeadOf } from '../../../src/domain/dossier/seatHead.js';
import { governmentNamesOf } from '../../../src/domain/dossier/governmentNames.js';
import { buildDossierEntityIndex } from '../../../src/domain/dossier/entityLinks.js';
import { searchDossier } from '../../../src/domain/dossier/dossierSearch.js';
import { derivePowerStrata } from '../../../src/domain/dossier/powerStrata.js';
import { factionIdFromName } from '../../../src/lib/entities.js';
import { toPublicSafe } from '../../../src/domain/display/publicSafe.js';

const folk = governmentOfBox(boxFor({ kind: 'folk', tier: 'city', way: 'council' }));
const SEATED = { from: 'born', sex: null, officePart: 0.4, crisis: null, standing: null, folk, why: null, vacant: false, captureState: null, verdicts: null };
const town = (power, kind, way, more = {}, rows = null) => {
  const ps = {
    factions: rows || [
      { faction: 'Military', category: 'military', power: 30, powerLabel: 'Strong', desc: 'The soldiers.' },
      { faction: 'Religion', category: 'religious', power: 20, powerLabel: 'Significant', desc: 'The clergy.' },
      { faction: 'Mages', category: 'magic', power: 12, powerLabel: 'Minor', desc: 'The mages.' },
    ],
    factionRelationships: [], conflicts: [],
  };
  const box = boxFor({ kind, tier: 'city', way });
  return { id: 's', name: 'Keyburg', tier: 'city', institutions: [], config: {},
    npcs: [{ id: 'n1', name: 'Hild Bodmodsdottir', role: 'watch captain', title: 'watch captain', memberships: [{ power, rank: 1, share: 1 }] }],
    powerStructure: layGovernment(ps, { ...governmentOfBox(box, { sex: more.sex }), ...SEATED, ...more, power, kind }) };
};

describe('the government, the seat, the ruler', () => {
  test('a council: the government by name, the power with its strength, the person by the title of its first', () => {
    const s = town('Military', 'military', 'council');
    const head = seatHeadOf(s);
    expect(head.government).toBe(s.powerStructure.government);
    expect(head.seat).toEqual({ name: 'Military', strength: s.powerStructure.factions.find((f) => f.isGoverning).powerLabel });
    expect(head.ruler).toEqual({ name: 'Hild Bodmodsdottir', title: 'First Captain' });
    s.npcs[0].institution = { kind: 'house', key: 'Town watch', title: 'the watch captain' };
    s.npcs[0].title = 'the watch captain';
    expect(seatHeadOf(s).ruler.title).toBe('First Captain');
    expect(head.line).toBe(s.powerStructure.seat.desc);
    expect(head.why).toBe('');
  });
  test('a crown: the title is the seat\'s, and the person\'s card says nothing of it', () => {
    const s = town('Mages', 'arcane', 'crown', { sex: 'female' });
    expect(seatHeadOf(s).ruler).toEqual({ name: 'Hild Bodmodsdottir', title: 'Wizard Queen' });
    expect(JSON.stringify(s.npcs)).not.toContain('Wizard'); // anchored: the head's title is read on this record
  });
  test('one power, one row: the government is no row and the ruler is the power, by the seat\'s own kind', () => {
    const s = town('Artisans', 'craft', 'council', {}, [{ faction: 'Artisans', category: 'economy', power: 40 }, { faction: 'Religion', category: 'religious', power: 30 }]);
    const { powers, roster } = derivePowerStrata(s);
    expect(powers[0]).toMatchObject({ name: 'Artisans', role: 'ruler', archetype: 'craft' });
    expect(powers[0]).not.toHaveProperty('seatOf'); // anchored: the same row is found to hold its name, role and kind on the line above
    expect(roster.map((r) => r.name)).toEqual(['Artisans', 'Religion']);
    expect(roster.map((r) => r.name)).not.toContain(s.powerStructure.government); // anchored: the same names are read as the two powers on the line above
  });
  test('a crisis rules: its government is printed, its line, and the standing ruler keeps the title', () => {
    const s = town('Military', 'military', 'office');
    const crisis = { way: 'council', box: null, name: 'War Council', title: null, desc: 'Until the siege ends, a few people decide everything.', modifier: null, modifiers: [], verdicts: null };
    s.powerStructure = withCrisis(s.powerStructure, { kind: 'under_siege', part: 0.1, government: crisis });
    const head = seatHeadOf(s);
    expect(head.government).toBe('War Council');
    expect(head.line).toBe(crisis.desc);
    expect(head.ruler.title).toBe(s.powerStructure.seat.title);
    expect(governmentNamesOf(s)).toEqual(['War Council', s.powerStructure.seat.name]);
  });
  test('an empty seat says so, and one nobody is named for says "No one is named to the seat."', () => {
    const none = town('Military', 'military', 'council');
    none.npcs = [];
    expect(seatHeadOf(none)).toMatchObject({ ruler: null, absence: 'No one is named to the seat.' });
    const empty = town('Military', 'military', 'office', { vacant: true });
    expect(seatHeadOf(empty).ruler).toBe(null);
    expect(seatHeadOf(empty).absence).toMatch(/^Stands empty;/);
  });
  test('a reader is told a veiled power\'s seat by its plain face alone; the maker by its own name', () => {
    const s = town('Organized Crime', 'criminal', 'council', {}, [{ faction: 'Organized Crime', category: 'criminal', power: 50 }, { faction: 'Religion', category: 'religious', power: 30 }]);
    const maker = seatHeadOf(s);
    expect(maker.seat.name).toBe('Organized Crime');
    const reader = seatHeadOf(s, { reader: true });
    expect(reader).toMatchObject({ government: folk.name, seat: null, line: '', modifier: '', why: '' });
    expect(JSON.stringify(reader)).not.toMatch(/Organized Crime|Syndics/); // anchored: the plain government, the line above
    // the ruler as a shared copy names them, and nobody where they are gone: no other member of the veiled power stands in
    expect(reader.ruler).toEqual(seatHeadOf(toPublicSafe(s), { reader: true }).ruler);
    expect(reader.ruler.title).toBe('First Councillor');
    const gone = { ...s, npcs: [{ ...s.npcs[0], id: 'n2', name: 'Tosti', memberships: [{ power: 'Organized Crime', rank: 2, share: 1, veiled: true }] }] };
    expect(seatHeadOf(gone, { reader: true })).toMatchObject({ ruler: null, absence: 'No one is named to the seat.' });
  });
  test('a record that names no seat is told to a reader as a shared copy of it is: the government, the ruler and what stands in their place', () => {
    const old = (/** @type {any[]} */ npcs) => ({ tier: 'town', name: 'Old Ford', npcs, powerStructure: { government: 'Council of Notables', governingName: 'Council of Notables',
      factions: [{ faction: 'Council of Notables', category: 'criminal', power: 60, isGoverning: true, modifier: 'corruption-riddled' }, { faction: 'Religion', category: 'religious', power: 40 }] } });
    const ada = { id: 'npc_a', name: 'Ada', role: 'the council\'s fixer', title: 'the council\'s fixer', category: 'criminal', institution: { kind: 'power', key: 'Council of Notables', title: 'the council\'s fixer', veiled: true }, memberships: [{ power: 'Council of Notables', rank: 1, share: 1, veiled: true }] };
    for (const s of [old([ada]), old([])]) {
      const reader = seatHeadOf(s, { reader: true });
      const shared = seatHeadOf(toPublicSafe(s), { reader: true });
      expect(reader).toEqual({ ...shared, modifier: '', line: '', seat: null, why: '' });
      expect(reader.government).toBe('Town Council');
      expect(JSON.stringify(reader)).not.toMatch(/Notables|fixer/i); // anchored: the maker's own head, below
    }
    expect(seatHeadOf(old([ada]))).toMatchObject({ government: 'Council of Notables', ruler: { name: 'Ada', title: 'the council\'s fixer' } });
  });
  test('a record that names no seat is read as before: its government, and the power only where it is known apart', () => {
    const s = { tier: 'town', npcs: [], powerStructure: { government: 'Merchant oligarchy', factions: [{ faction: 'Merchant oligarchy', category: 'economy', power: 60, isGoverning: true }, { faction: 'Religion', category: 'religious', power: 40 }] } };
    expect(seatHeadOf(s)).toMatchObject({ government: 'Merchant Oligarchy', seat: null });
    const apart = { tier: 'town', npcs: [], powerStructure: { government: 'Town Council', factions: [{ faction: 'Merchant Guild', powerLabel: 'Dominant', category: 'economy', power: 60, isGoverning: true }] } };
    expect(seatHeadOf(apart)).toMatchObject({ government: 'Town Council', seat: { name: 'Merchant Guild', strength: 'Dominant' } });
  });
});

describe('the doors', () => {
  const s = town('Military', 'military', 'council');
  const name = s.powerStructure.government;
  test('the government\'s name stands on the holder\'s entry alone, and an old link to the council opens it', () => {
    const index = buildDossierEntityIndex(s);
    expect(index.factions.filter((e) => e.printedNames).map((e) => [e.currentName, e.printedNames])).toEqual([['Military', [name]]]);
    expect(index.resolve(factionIdFromName(name)).currentName).toBe('Military');
    expect(index.resolve('faction.no_such_council')).toBe(null);
  });
  test('typed in search, the government\'s name finds the power that rules by it', () => {
    const { groups } = searchDossier(s, name);
    const powers = groups.flatMap((g) => g.objects).filter((o) => o.type === 'faction');
    expect(powers.map((o) => o.id)).toEqual([factionIdFromName('Military')]);
  });
  test('a name that a power bears is that power\'s', () => {
    const own = { ...s, powerStructure: { ...s.powerStructure, factions: [...s.powerStructure.factions, { faction: name, category: 'other', power: 1 }] } };
    expect(governmentNamesOf(own)).toEqual([]);
  });
});
