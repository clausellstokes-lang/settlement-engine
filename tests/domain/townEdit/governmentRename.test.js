/**
 * governmentRename.test.js: THE GOVERNMENT AND THE POWER ARE TWO NAMES (GOVERNMENT ONE 8). A power renamed leaves its government's name; the
 * government renamed leaves the power, the way it rules and the reasons; one slider a power, and the government on none.
 */
import { describe, expect, test } from 'vitest';
import { applyFactionRenameToSettlement, factionRenameChanges, powerRenameOfAiCopy } from '../../../src/domain/factionRename.js';
import governmentRename from '../../../src/domain/townEdit/governmentRename.js';
import { houseBackPointsOf, listedPowersOf } from '../../../src/domain/dossier/powerSupport.js';
import { feedBacks } from '../../../src/domain/townEdit/backsFeed.js';
import { formatBacksPush } from '../../../src/domain/userEditLines.js';
import { applyUserEdit } from '../../../src/domain/userEdits.js';

const LINE = 'Military guards the gate, and the Military Council decides who passes. The Military Council meets at noon.';
const seat = { v: 1, from: 'folded', way: 'council', box: 'military.town.council', name: 'Military Council', title: null, desc: null, modifier: null, modifiers: [], verdicts: null, kind: 'military', sex: null, officePart: 0.5, crisis: null, standing: null, folk: { name: 'Town Council' }, why: { seat: 'strongest', way: [{ key: 'walls' }] }, vacant: false, captureState: null };
const town = () => ({
  id: 's', name: 'Keyburg', tier: 'town', npcs: [{ id: 'n1', name: 'Hild', memberships: [{ power: 'Military', rank: 1, share: 1 }] }], pressureSentence: LINE,
  powerStructure: { governingName: 'Military', government: 'Military Council', seat: structuredClone(seat),
    factions: [{ faction: 'Military', category: 'military', power: 40, isGoverning: true, desc: LINE }, { faction: 'Merchants', category: 'economy', power: 35 }, { faction: 'Religion', category: 'religious', power: 25 }],
    factionRelationships: [{ pair: ['Military', 'Merchants'], type: 'tense', narrative: LINE }] },
  institutions: [{ name: 'Barracks' }, { name: 'Market square' }, { name: 'Parish church' }],
});

describe('a power renamed', () => {
  test('the power moves everywhere, the government\'s name nowhere', () => {
    const s = town();
    applyFactionRenameToSettlement(s, 'Military', 'City Guard', { storeKind: true, keepFormer: true });
    const said = LINE.replace(/^Military/, 'City Guard');
    expect([s.pressureSentence, s.powerStructure.factions[0].desc, s.powerStructure.factionRelationships[0].narrative]).toEqual([said, said, said]);
    expect(s.powerStructure).toMatchObject({ governingName: 'City Guard', government: 'Military Council', seat });
    expect(s.npcs[0].memberships[0].power).toBe('City Guard');
  });
  test('the narrated copy holds the government\'s name aside too', () => {
    const copy = { ...town(), thesis: LINE };
    const moved = powerRenameOfAiCopy(town(), 'Military', 'City Guard')(copy, null);
    expect(moved.aiSettlement.thesis).toBe(LINE.replace(/^Military/, 'City Guard'));
  });
  test('a record that names no seat is renamed as before: the two names were one', () => {
    const s = town(); delete s.powerStructure.seat;
    Object.assign(s.powerStructure, { governingName: 'Military Council', government: 'Military Council' });
    s.powerStructure.factions[0].faction = 'Military Council';
    applyFactionRenameToSettlement(s, 'Military Council', 'The Quorum');
    expect(s.powerStructure).toMatchObject({ governingName: 'The Quorum', government: 'The Quorum' });
  });
});

describe('the government renamed', () => {
  test('its name and the sentences that say it; the power, the way and the reasons stay', () => {
    const s = town();
    const done = governmentRename.apply(s, { kind: 'rename-government', to: 'The Quorum of Swords' });
    expect(done.ok).toBe(true);
    expect(s.powerStructure).toMatchObject({ governingName: 'Military', government: 'The Quorum of Swords' });
    expect(s.powerStructure.seat).toEqual({ ...seat, name: 'The Quorum of Swords' });
    expect(s.powerStructure.factions.map((f) => f.faction)).toEqual(['Military', 'Merchants', 'Religion']);
    expect(s.pressureSentence).toContain('the Quorum of Swords decides who passes');
    expect(s.pressureSentence).toMatch(/^Military guards/);
  });
  test('a name that is the ruler\'s title too: the government is renamed, and the person keeps their title', () => {
    const s = town();
    Object.assign(s.powerStructure, { government: 'High Marshal', seat: { ...structuredClone(seat), way: 'office', name: 'High Marshal', title: 'High Marshal' } });
    s.npcs[0].role = 'High Marshal';
    s.pressureSentence = 'The High Marshal decides who passes.';
    expect(governmentRename.apply(s, { kind: 'rename-government', to: 'The Iron Hall' }).ok).toBe(true);
    expect(s.powerStructure).toMatchObject({ government: 'The Iron Hall', seat: { name: 'The Iron Hall', title: 'High Marshal' } });
    expect(s.npcs[0].role).toBe('High Marshal');
    expect(s.pressureSentence).toBe('The Iron Hall decides who passes.');
  });
  test('the Library\'s road is the same one', () => {
    const { changed, changes } = factionRenameChanges(town(), 'Military Council', 'The Quorum');
    expect(changed).toBe(true);
    expect(changes.powerStructure).toMatchObject({ governingName: 'Military', government: 'The Quorum', seat: { name: 'The Quorum', way: 'council' } });
  });
  test('refused, the record untouched: a power\'s name, a person\'s, its own, and a record with no seat', () => {
    for (const [to, code] of [['Merchants', 'name_held_power'], ['Hild', 'name_held_person'], ['Military Council', 'not_an_option'], ['  ', 'not_an_option']]) {
      const s = town();
      expect(governmentRename.apply(s, { kind: 'rename-government', to }), to).toMatchObject({ ok: false, code });
      expect(s).toEqual(town());
    }
    const none = town(); delete none.powerStructure.seat;
    expect(governmentRename.apply(none, { kind: 'rename-government', to: 'The Quorum' })).toMatchObject({ ok: false, code: 'not_an_option' });
  });
});

describe('one slider a power', () => {
  test('the government is on none, and its houses stand behind the power in the seat', () => {
    expect(listedPowersOf(town())).toEqual(['Merchants', 'Military', 'Religion']);
    const points = houseBackPointsOf(town(), 'Barracks');
    expect(points.listed).toEqual(['Merchants', 'Military', 'Religion']);
    expect(points.base.reduce((a, b) => a + b, 0)).toBe(100);
  });
  test('a push moves the power\'s own strength; the points its old office stood for stay', () => {
    const s = town();
    applyUserEdit(s.institutions[1], 'backs', formatBacksPush([['Merchants', -60], ['Military', 60], ['Religion', 0]]), { editedAt: '2026-01-01T00:00:00.000Z' });
    const fed = feedBacks(s);
    const row = fed.powerStructure.factions[0];
    expect(row.power).toBeGreaterThan(40);
    expect(row.power * fed.powerStructure.seat.officePart).toBeCloseTo(20, 6);
  });
});
