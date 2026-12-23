/**
 * ONE 1: THE LEAF. One power in the seat, one marked row, the government a name beside it (`domain/seat/governmentRecord.js`).
 */
import { describe, expect, it } from 'vitest';
import {
  decisionOf, governmentNameOf, layGovernment, rulerTitleOf, seatPowerOf, seatVacantOf, standingGovernmentOf, wayOf, weighedRows,
  weighedRecord, withCrisis, withOwnMoved, withStandingBack, withoutCrisis,
} from '../../../src/domain/seat/governmentRecord.js';
import { expectAbsentWithAnchor } from '../../helpers/anchoredNegatives.js';
import { everyRow } from '../../helpers/everyRow.js';

const copy = (value) => JSON.parse(JSON.stringify(value));
const government = (over = {}) => ({
  way: 'council', box: 'military.town.council', name: 'Military Council', title: null, desc: 'Officers rule.', modifier: null, modifiers: [],
  verdicts: { ruler: 'council', body: true, office: null, form: { row: 'military' } }, ...over,
});
const folk = government({ box: 'government.town.council', name: 'Town Council', desc: 'A council governs.' });
const decision = (over = {}) => ({
  ...government(), from: 'born', power: 'Military', kind: 'military', sex: null, officePart: 0.4, crisis: null, standing: null, folk,
  why: { seat: null, way: [{ key: 'walls' }] }, vacant: false, captureState: null, ...over,
});
const row = (faction, power, category, powerLabel, over = {}) => ({ faction, power, desc: `${faction} stand here.`, category, rawPower: power, powerLabel, ...over });
/** A place saved while the government was a row: Military 41 and Military Council 38 of a hundred. */
const oldTown = () => ({
  factions: [
    row('Military', 41, 'military', 'Dominant'),
    { ...row('Military Council', 38, 'government', 'Strong', { modifiers: ['emergency_powers'] }), isGoverning: true, legitimacyCrisis: true, crisisNote: 'No one obeys.' },
    row('Merchants', 12, 'economy', 'Minor'),
    row('Mages', 9, 'magic', 'Suppressed'),
  ],
  governingName: 'Military Council', government: 'Military Council', stability: 'Stable',
  factionRelationships: [
    { pair: ['Military Council', 'Military'], type: 'symbiotic' },
    { pair: ['Military Council', 'Merchants'], type: 'tense', narrative: 'of the council' },
    { pair: ['Military', 'Merchants'], type: 'competitive', narrative: 'of the power' },
    { pair: ['Mages', 'Military Council'], type: 'dependent' },
  ],
  conflicts: [{ parties: ['Military Council', 'Military'], issue: 'a' }, { parties: ['Military Council', 'Mages'], issue: 'b' }],
});
/** A place forged under the new law: a first answer, one marked row, no council and no seat. */
const newTown = () => ({
  factions: [{ ...row('Military', 30, 'military', 'Strong'), isGoverning: true }, row('Merchants', 25, 'economy', 'Strong'), row('Mages', 25, 'magic', 'Strong')],
  governingName: 'Military', government: null, factionRelationships: [], conflicts: [],
});
const sum = (ps) => ps.factions.reduce((all, each) => all + each.power, 0);
const seated = (ps) => ps.factions.filter((each) => each.isGoverning);
const folded = () => layGovernment(oldTown(), decision({ from: 'folded', officePart: 38 / 79, why: null }));

describe('layGovernment: one marked row, the government beside it', () => {
  it('folds an old council into its power: one mark, one sum, no row under the government\'s name', () => {
    const before = oldTown();
    const ps = layGovernment(before, decision({ from: 'folded', officePart: 38 / 79, why: null }));
    expect(before).toEqual(oldTown());
    expect(seated(ps).map((each) => [each.faction, each.power, each.powerLabel])).toEqual([['Military', 79, 'Dominant']]);
    expect(ps.governingName).toBe('Military');
    expect(ps.government).toBe('Military Council');
    expect(ps.factions.map((each) => each.faction)).toEqual(['Military', 'Merchants', 'Mages']);
    expect(sum(ps)).toBe(100);
    expect(seated(ps)[0]).toMatchObject({ rawPower: 79, legitimacyCrisis: true, crisisNote: 'No one obeys.', desc: 'Military stand here.' });
    expect(ps.seat).toMatchObject({ v: 1, from: 'folded', kind: 'military', name: 'Military Council' });
    expect('power' in ps.seat).toBe(false);
  });

  it('leaves no tie and no quarrel of a power with itself, and one tie a pair', () => {
    const ps = folded();
    expect(ps.factionRelationships).toEqual([
      { pair: ['Military', 'Merchants'], type: 'competitive', narrative: 'of the power' },
      { pair: ['Mages', 'Military'], type: 'dependent' },
    ]);
    expect(ps.conflicts).toEqual([{ parties: ['Military', 'Mages'], issue: 'b' }]);
  });

  it('gives the same bytes when the same decision is laid twice, for an old place and for a new one', () => {
    const old = decision({ from: 'folded', officePart: 38 / 79, why: null });
    const first = layGovernment(oldTown(), old);
    expect(JSON.stringify(layGovernment(first, old))).toBe(JSON.stringify(first));
    expect(JSON.stringify(layGovernment(first, decisionOf(first)))).toBe(JSON.stringify(first));
    for (const officePart of [0, 0.1, 1 / 3, 0.4, 0.77]) {
      const born = layGovernment(newTown(), decision({ officePart }));
      expect(JSON.stringify(layGovernment(born, decision({ officePart })))).toBe(JSON.stringify(born));
      expect(sum(born)).toBe(100);
    }
  });

  it('weighs the seat at a birth: its own weight and the office\'s', () => {
    // 30 own and 20 the office's: 50 of 100
    const ps = layGovernment(newTown(), decision());
    expect(ps.factions.map((each) => each.power)).toEqual([50, 25, 25]);
  });

  it('adds no law marker and changes nothing else of the structure', () => {
    const { factions: _f, governingName: _n, government: _g, seat: _s, factionRelationships: _r, conflicts: _c, ...rest } = folded();
    expect(rest).toEqual({ stability: 'Stable' });
    expectAbsentWithAnchor(JSON.stringify(folded()), 'LawVersion', '"stability":"Stable"');
  });

  it('makes the row of a power that has none, by its kind, and touches no other row\'s category', () => {
    for (const [power, kind, category] of [['Officials', 'government', 'government'], ['Elders', 'government', 'government'], ['Mages of the Tower', 'arcane', 'magic'], ['Artisans', 'craft', 'economy'], ['The Occupiers', 'occupation', 'military']]) {
      const ps = layGovernment(oldTown(), decision({ from: 'folded', power, kind, officePart: 1, why: null }));
      expect(seated(ps).map((each) => [each.faction, each.category, each.power])).toEqual([[power, category, 38]]);
      expect(ps.factions.filter((each) => each.faction !== power).map((each) => each.category)).toEqual(['military', 'economy', 'magic']);
      expect(sum(ps)).toBe(100);
    }
    const kept = layGovernment(oldTown(), decision({ from: 'folded', power: 'Merchants', kind: 'craft', officePart: 0.76, why: null }));
    expect(seated(kept)[0].category).toBe('economy');
  });
});

describe('the office is a part of the seat\'s own row', () => {
  it('stands through a rescale of all rows, and withOwnMoved sets it anew', () => {
    const ps = layGovernment(newTown(), decision());
    const rescaled = { ...ps, factions: ps.factions.map((each) => ({ ...each, power: each.power / 2 })) };
    expect(rescaled.seat.officePart).toBe(ps.seat.officePart);
    const moved = withOwnMoved(ps, 10);
    expect(seated(moved)[0].power).toBe(60);
    expect(moved.seat.officePart * 60).toBeCloseTo(20, 9);
    expect(moved.factions.slice(1)).toEqual(ps.factions.slice(1));
    // the power's own weight never falls below nothing, and the office stays
    const emptied = withOwnMoved(ps, -90);
    expect(seated(emptied)[0].power).toBe(20);
    expect(emptied.seat.officePart).toBe(1);
  });

  it('a crisis brings its part and takes it away again', () => {
    const ps = layGovernment(newTown(), decision());
    const war = { kind: 'siege', part: 0.2, government: government({ way: null, box: null, name: 'War Council', title: null }) };
    const pressed = withCrisis(ps, war);
    // 50 is four fifths of 62.5; of 112.5 that is 56
    expect(pressed.factions.map((each) => each.power)).toEqual([56, 22, 22]);
    expect(pressed.government).toBe('War Council');
    expect(pressed.seat.officePart).toBeCloseTo(0.32, 9);
    const over = withoutCrisis(pressed);
    expect(over.factions.map((each) => each.power)).toEqual([50, 25, 25]);
    expect(over.government).toBe('Military Council');
    expect(over.seat.crisis).toBe(null);
    expect(over.seat.officePart).toBeCloseTo(ps.seat.officePart, 9);
  });

  it('a crisis over an office that holds itself adds its part to the office\'s points', () => {
    const ps = layGovernment({ ...newTown(), factions: [{ ...row('Officials', 50, 'government', 'Dominant'), isGoverning: true }, row('Merchants', 50, 'economy', 'Dominant')] }, decision({ power: 'Officials', kind: 'government', officePart: 1 }));
    expect(ps.factions.map((each) => each.power)).toEqual([50, 50]);
    const pressed = withCrisis(ps, { kind: 'siege', part: 0.5, government: government({ name: 'War Council' }) });
    expect(pressed.factions.map((each) => each.power)).toEqual([67, 33]);
    expect(withoutCrisis(pressed).factions.map((each) => each.power)).toEqual([50, 50]);
  });

  it('an occupation keeps the standing power, its kind and its part, and gives them back', () => {
    const before = layGovernment(newTown(), decision({ sex: 'female', way: 'crown', name: 'Warrior Queen', title: 'Warrior Queen' }));
    const own = decisionOf(before);
    const standing = { power: own.power, kind: own.kind, sex: own.sex, officePart: own.officePart, government: standingGovernmentOf({ powerStructure: before }) };
    const held = layGovernment({ ...before, factions: [...before.factions, row('The Occupiers', 30, 'military', 'Strong')] }, {
      ...decision({ power: 'The Occupiers', kind: 'occupation', way: 'office', name: 'Occupation Authority', title: 'Military Governor', officePart: 0.3, why: null }), standing,
    });
    expect(seatPowerOf({ powerStructure: held })).toBe('The Occupiers');
    expect(JSON.stringify(held.seat.standing)).toBe(JSON.stringify(standing));
    expect(standingGovernmentOf({ powerStructure: held }).name).toBe('Warrior Queen');
    const back = withStandingBack(held);
    const now = decisionOf(back);
    expect(seated(back).map((each) => each.faction)).toEqual(['Military']);
    expect(JSON.stringify({ power: now.power, kind: now.kind, sex: now.sex, officePart: now.officePart, government: standingGovernmentOf({ powerStructure: back }) })).toBe(JSON.stringify(standing));
    expect(now.standing).toBe(null);
    expect(now.why).toBe(null);
    expect(sum(back)).toBe(100);
  });

  it('the seat goes back to an office that held itself with the office\'s points', () => {
    const start = layGovernment({ ...newTown(), factions: [{ ...row('Officials', 50, 'government', 'Dominant'), isGoverning: true }, row('Merchants', 50, 'economy', 'Dominant')] }, decision({ power: 'Officials', kind: 'government', officePart: 1 }));
    const taken = layGovernment(start, decision({ power: 'Merchants', kind: 'merchant', officePart: 0.5 }));
    // the office left the Officials with nothing and stands with the Merchants
    expect(taken.factions.map((each) => each.power)).toEqual([0, 100]);
    const back = layGovernment(taken, decision({ power: 'Officials', kind: 'government', officePart: 1 }));
    expect(back.factions.map((each) => each.power)).toEqual([50, 50]);
  });
});

describe('the readers', () => {
  it('answer from the seat, and from an old record without one', () => {
    const s = { powerStructure: layGovernment(newTown(), decision({ way: 'crown', name: 'Warrior Queen', title: 'Warrior Queen', vacant: true })) };
    expect([governmentNameOf(s), wayOf(s), seatPowerOf(s), rulerTitleOf(s), seatVacantOf(s)]).toEqual(['Warrior Queen', 'crown', 'Military', 'Warrior Queen', true]);
    const pressed = { powerStructure: withCrisis(s.powerStructure, { kind: 'siege', part: 0.1, government: government({ way: null, box: null, name: 'War Council' }) }) };
    expect([governmentNameOf(pressed), rulerTitleOf(pressed), standingGovernmentOf(pressed).name]).toEqual(['War Council', 'Warrior Queen', 'Warrior Queen']);
    const old = { powerStructure: oldTown() };
    expect([governmentNameOf(old), wayOf(old), seatPowerOf(old), rulerTitleOf(old), standingGovernmentOf(old), seatVacantOf(old)]).toEqual(['Military Council', null, 'Military Council', null, null, false]);
    expect([governmentNameOf(null), seatPowerOf({}), weighedRows(undefined)]).toEqual(['', '', []]);
  });
});

describe('weighedRows: a saved place is weighed as it was born', () => {
  it('hands back the old rows, byte for byte in what a figure reads', () => {
    const s = { powerStructure: folded() };
    expect(weighedRows(s)).toEqual(oldTown().factions);
    expect(weighedRows(copy(s))).toEqual(oldTown().factions);
  });

  it('hands back the council alone where the office held itself', () => {
    const s = { powerStructure: layGovernment(oldTown(), decision({ from: 'folded', power: 'Officials', kind: 'government', officePart: 1, why: null })) };
    expect(weighedRows(s)).toEqual(oldTown().factions);
  });

  it('a new place is weighed as it stands, and an old one with no seat too', () => {
    const s = { powerStructure: layGovernment(newTown(), decision()) };
    expect(weighedRows(s)).toEqual(s.powerStructure.factions);
    expect(weighedRows({ powerStructure: oldTown() })).toEqual(oldTown().factions);
  });

  it('after a push the office keeps its points and the power\'s own part has moved', () => {
    const rows = weighedRows({ powerStructure: withOwnMoved(folded(), -11) });
    expect(rows.map((each) => [each.faction, each.power])).toEqual([['Military', 30], ['Military Council', 38], ['Merchants', 12], ['Mages', 9]]);
    expect(rows[0].powerLabel).toBe('Strong');
  });

  it('a folded place whose seat passes on is still weighed with the office apart', () => {
    const next = layGovernment(folded(), decision({ from: 'folded', power: 'Merchants', kind: 'merchant', name: 'Merchant Council', officePart: 38 / 50, why: null }));
    const s = { powerStructure: next };
    expect(seated(next).map((each) => each.power)).toEqual([50]);
    expect(weighedRows(s).map((each) => [each.faction, each.power, each.category])).toEqual([
      ['Military', 41, 'military'], ['Merchant Council', 38, 'merchant'], ['Merchants', 12, 'economy'], ['Mages', 9, 'magic'],
    ]);
  });
});

describe('the power in the seat need not be the strongest', () => {
  const rows = (names) => names.map(([name, power, category]) => row(name, power, category, 'Significant'));
  const seatedAt = (place) => {
    const factions = rows([['Mages', 40, 'magic'], ['Military', 30, 'military'], ['Merchants', 18, 'economy'], ['Religion', 12, 'religious']]);
    factions[place].isGoverning = true;
    return { factions, governingName: factions[place].faction, government: null };
  };
  const holds = (place, officePart) => decision({
    power: ['Mages', 'Military', 'Merchants'][place], kind: ['arcane', 'military', 'merchant'][place], name: 'Merchant Council', officePart,
  });

  it('a holder in place %i with an office of %f keeps its place, its mark and its part', () => everyRow([[1, 0], [1, 0.05], [2, 0], [2, 0.05], [2, 0.25]], (place, officePart) => {
    const ps = layGovernment(seatedAt(place), holds(place, officePart));
    const s = { powerStructure: ps };
    const power = ['Mages', 'Military', 'Merchants'][place];
    expect(ps.factions.map((each) => each.faction)).toEqual(['Mages', 'Military', 'Merchants', 'Religion']);
    expect(seatPowerOf(s)).toBe(power);
    expect(ps.factions.findIndex((each) => each.isGoverning)).toBe(place);
    expect(sum(ps)).toBe(100);
    if (officePart === 0) expect(ps.factions.map((each) => each.power)).toEqual([40, 30, 18, 12]);
    expect(ps.seat.officePart).toBe(officePart);
    expect(JSON.stringify(layGovernment(ps, holds(place, officePart)))).toBe(JSON.stringify(ps));
    // weighed as it stands: a holder that is not first is not lifted
    expect(weighedRows(s)).toEqual(ps.factions);
    // the power's own weight moves; the row stays in its place, and no other row moves
    const moved = withOwnMoved(ps, 40);
    expect(moved.factions.map((each) => each.faction)).toEqual(['Mages', 'Military', 'Merchants', 'Religion']);
    expect(moved.factions[place].power).toBe(ps.factions[place].power + 40);
    expect(moved.factions.filter((_each, i) => i !== place)).toEqual(ps.factions.filter((_each, i) => i !== place));
    expect(moved.seat.officePart * moved.factions[place].power).toBeCloseTo(officePart * ps.factions[place].power, 9);
  }));

  it('a folded holder in place %i beside a council of %i is weighed in the order it was born with', () => everyRow([[1, 7], [2, 0], [2, 9]], (place, office) => {
    const old = seatedAt(place);
    delete old.factions[place].isGoverning;
    old.factions[0].power -= office;
    old.factions.push({ ...row('Merchant Council', office, 'government', 'Suppressed'), isGoverning: true });
    old.governingName = 'Merchant Council';
    old.government = 'Merchant Council';
    const own = old.factions[place].power;
    const ps = layGovernment(old, { ...holds(place, office / (own + office)), from: 'folded', why: null });
    expect(ps.factions.map((each) => each.faction)).toEqual(['Mages', 'Military', 'Merchants', 'Religion']);
    expect(seatPowerOf({ powerStructure: ps })).toBe(old.factions[place].faction);
    expect(ps.factions[place].power).toBe(own + office);
    expect(weighedRows({ powerStructure: ps })).toEqual(old.factions);
    expect(weighedRecord({ powerStructure: ps }).powerStructure.governingName).toBe('Merchant Council');
  }));

  it('at a birth the decision may name another power than the first answer: the mark moves, no row goes and no figure moves', () => {
    const first = seatedAt(0);
    const ps = layGovernment(first, holds(2, 0));
    expect(ps.factions.map((each) => [each.faction, each.power, !!each.isGoverning])).toEqual([['Mages', 40, false], ['Military', 30, false], ['Merchants', 18, true], ['Religion', 12, false]]);
    expect(ps.governingName).toBe('Merchants');
    expect(ps.seat.born).toBe(undefined);
  });

  it('no mark, no seat: neither the first row nor the strongest is read for one', () => {
    const { factions } = seatedAt(0);
    delete factions[0].isGoverning;
    expect(seatPowerOf({ powerStructure: { factions, governingName: 'Mages' } })).toBe('');
  });
});
