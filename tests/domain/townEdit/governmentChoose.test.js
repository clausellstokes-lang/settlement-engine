/**
 * governmentChoose.test.js: THE MAKER CHOOSES THE GOVERNMENT (R82). The way, the name, the line, the ruler's title and the verdicts move;
 * who rules and every institution stay; the reasons for the old way go; under a crisis the choice waits for it to pass. The powers are weighed
 * again under the new way (choiceWeighed.js), where the settlement can be worked over: the hand-made ones here cannot, and keep their figures.
 */
import { describe, expect, test } from 'vitest';
import choose, { governmentChoicesOf } from '../../../src/domain/townEdit/governmentChoose.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { GOVERNMENT_BOXES, boxFor, folkBoxFor, governmentOfBox, governmentOfCrisis, verdictsOfBox } from '../../../src/data/governmentGrid.js';
import { withoutCrisis } from '../../../src/domain/seat/governmentRecord.js';

const seatOf = (kind, tier, way, more = {}) => ({ v: 1, from: 'born', ...governmentOfBox(boxFor({ kind, tier, way })), kind, sex: null, officePart: 0.25, crisis: null, standing: null,
  folk: governmentOfBox(folkBoxFor({ tier, way })), why: { seat: 'strongest', way: [{ key: 'walls' }] }, vacant: false, captureState: null, ...more });
const town = (seat = seatOf('arcane', 'town', 'council'), tier = 'town', gender = 'female') => ({
  id: 's', name: 'Keyburg', tier, population: 900, npcs: [{ id: 'n1', name: 'Hild', gender, memberships: [{ power: 'Mages', rank: 1, share: 1 }] }],
  pressureSentence: `The ${seat.name} sits late.`, institutions: [{ name: 'Market square', category: 'Economy' }],
  powerStructure: { governingName: 'Mages', government: seat.crisis?.government.name ?? seat.name, seat,
    factions: [{ faction: 'Merchants', category: 'economy', power: 45 }, { faction: 'Mages', category: 'magic', power: 30, isGoverning: true }, { faction: 'Religion', category: 'religious', power: 25 }] },
});
const change = (s, name) => choose.apply(s, { kind: 'choose-government', name });

describe('what is offered', () => {
  test('every open box of the power in the seat at this size, once each; a closed one is not', () => {
    for (const [kind, power] of [['arcane', 'mages'], ['craft', 'artisans'], ['religious', 'religion']]) for (const tier of ['village', 'town', 'city']) {
      const s = town(seatOf(kind, tier, 'council'), tier);
      const open = GOVERNMENT_BOXES.filter((b) => b.power === power && (b.tiers.includes(tier) || b.handTiers?.includes(tier)));
      expect(governmentChoicesOf(s).map((c) => c.id)).toEqual(open.map((b) => b.name));
    }
    expect(governmentChoicesOf(town(seatOf('craft', 'village', 'council'), 'village')).map((c) => c.id)).toEqual(['Guild Warden', 'Guild Council', 'Guild Stewardship']);
  });
  test('a name that stands by a fact, only where the fact does', () => {
    const s = town(seatOf('military', 'town', 'council'));
    const names = () => governmentChoicesOf(s).map((c) => c.id);
    expect(names().length).toBeGreaterThan(0);
    expect(names()).not.toContain('Garrison Command'); // anchored: the same choices are found to offer other names on the line above
    expect(names()).not.toContain("Soldiers' Assembly"); // anchored: the same choices are found to offer other names above
    s.institutions.push({ name: 'Garrison', category: 'Defense' });
    expect(names()).toEqual(expect.arrayContaining(['Garrison Command', "Soldiers' Assembly"]));
  });
  test('in the ruler\'s form, and the one that stands is marked, a maker\'s own name too', () => {
    const s = town();
    expect(governmentChoicesOf(s).filter((c) => c.on).map((c) => c.name)).toEqual([s.powerStructure.seat.name]);
    s.powerStructure.seat.name = 'The Lantern Table';
    expect(governmentChoicesOf(s).filter((c) => c.on).length).toBe(1);
    expect(governmentChoicesOf(s).map((c) => c.name)).toContain('Wizard Lady');
    expect(governmentChoicesOf(town(undefined, 'town', 'male')).map((c) => c.name)).toContain('Wizard Lord');
    const none = town(); delete none.powerStructure.seat;
    expect(governmentChoicesOf(none)).toEqual([]);
  });
});

describe('the choice', () => {
  test('the way, the name, the line, the title and the verdicts move; who rules and the houses stay; the old reasons go', () => {
    const s = town();
    const was = structuredClone(s);
    expect(change(s, 'Wizard Lord').ok).toBe(true);
    const box = GOVERNMENT_BOXES.find((b) => b.name === 'Wizard Lord' && b.tiers.includes('town'));
    expect(s.powerStructure).toMatchObject({ governingName: 'Mages', government: 'Wizard Lady' });
    expect(s.powerStructure.seat).toMatchObject({ way: 'crown', box: 'mages.town.crown', name: 'Wizard Lady', title: 'Wizard Lady', desc: box.line, sex: 'female',
      officePart: 0.25, verdicts: verdictsOfBox(box), why: { seat: 'strongest', way: [] }, folk: { way: 'office' } });
    expect(s.powerStructure.factions).toEqual(was.powerStructure.factions);
    expect([s.institutions, s.npcs]).toEqual([was.institutions, was.npcs]);
    expect(s.pressureSentence).toBe('The Wizard Lady sits late.');
  });
  test('while a crisis\'s council governs it is laid on the government that comes back', () => {
    const plain = seatOf('military', 'town', 'council');
    const besieged = () => ({ ...town({ ...plain, crisis: { ...governmentOfCrisis(['under_siege'], plain, 'military'), part: 0 } }), stress: [{ type: 'under_siege' }] });
    const s = besieged();
    const office = boxFor({ kind: 'military', tier: 'town', way: 'office' }).name;
    expect(change(s, office).ok).toBe(true);
    expect(s.powerStructure).toMatchObject({ government: 'War Council', seat: { way: 'office', crisis: { government: { name: 'War Council', way: 'council' } } } });
    expect(withoutCrisis(s.powerStructure).government).toBe(office);
    // R89: a crowned ruler keeps the crown in a siege
    const crowned = besieged();
    expect(change(crowned, boxFor({ kind: 'military', tier: 'town', way: 'crown' }).name).ok).toBe(true);
    expect(crowned.powerStructure.seat).toMatchObject({ way: 'crown', crisis: null });
  });
  test('a crisis that no longer stands lifts its government at the next choice', () => {
    const plain = seatOf('military', 'town', 'council');
    const s = town({ ...plain, crisis: { ...governmentOfCrisis(['under_siege'], plain, 'military'), part: 0 } });
    const office = boxFor({ kind: 'military', tier: 'town', way: 'office' }).name;
    expect(change(s, office).ok).toBe(true);
    expect(s.powerStructure).toMatchObject({ government: office, seat: { crisis: null } });
  });
  test('a regency ends with the crown it stood for', () => {
    const crown = seatOf('arcane', 'town', 'crown');
    const s = { ...town({ ...crown, crisis: { ...governmentOfCrisis(['succession_void'], crown, 'arcane'), part: 0 } }), stress: [{ type: 'succession_void' }] };
    const council = boxFor({ kind: 'arcane', tier: 'town', way: 'council' }).name;
    expect(change(s, council).ok).toBe(true);
    expect(s.powerStructure).toMatchObject({ government: council, seat: { crisis: null } });
    // and a crown given while the heir is still not agreed has its regent
    expect(change(s, 'Wizard Lord').ok).toBe(true);
    expect(s.powerStructure).toMatchObject({ government: 'Regency', seat: { name: 'Wizard Lady', crisis: { kind: 'succession_void', part: 0 } } });
  });
  test('through the one door; refused, the record untouched, for a closed box, the one that stands and a power\'s own name', () => {
    const row = { id: 'r', name: 'Keyburg', settlement: town() };
    const done = applyTownChange(row, { kind: 'choose-government', name: 'Wizard Lord' });
    expect(done).toMatchObject({ ok: true, town: { settlement: { powerStructure: { government: 'Wizard Lady' } } } });
    expect(row.settlement).toEqual(town());
    for (const name of ['Royal Authority', town().powerStructure.seat.name, 'No Such Rule']) {
      const s = town();
      expect(change(s, name), name).toEqual({ ok: false, code: 'not_an_option' });
      expect(s).toEqual(town());
    }
    const s = town();
    s.powerStructure.factions[2].faction = 'Wizard Lady';
    expect(change(s, 'Wizard Lord')).toEqual({ ok: false, code: 'name_held_power' });
  });
});
