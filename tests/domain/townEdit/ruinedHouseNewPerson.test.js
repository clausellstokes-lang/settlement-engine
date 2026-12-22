/**
 * ruinedHouseNewPerson.test.js - TOWN SECOND 1, T9 (the chair's ruling of 05:25 UTC on 2026-12-20, point 5): A RUINED HOUSE
 * DOES NOT COUNT FOR A NEW PERSON. When a person is added, given a tie, or removed (so that another draws a new tie), the
 * tie writer (`people/ties.js :: drawTies`, and through it `getInstFlags` and `seatHouseOf`) is handed the STANDING houses
 * alone, filtered at the call site in addPerson.js, personAttribute.js and removePerson.js (no generator file changes).
 * A person born whole (`addDrawnPerson`, an institution's own face) is the add that draws a tie; the door's own add of a person is
 * blank (PB) and draws none.
 * REDS WHEN: a house in ruins reaches the tie writer: a watch in ruins still makes the town one that has a watch; a seat
 * house in ruins is still the seat.
 */
import { describe, expect, test, vi, beforeAll } from 'vitest';

const handed = vi.hoisted(() => ({ rosters: [] }));
vi.mock('../../../src/generators/people/ties.js', async (orig) => {
  const m = await orig();
  return { ...m, drawTies: (cards, place, ...rest) => { handed.rosters.push(place?.institutions); return m.drawTies(cards, place, ...rest); } };
});

import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { getInstFlags } from '../../../src/generators/priorityHelpers.js';
import { seatHouseOf } from '../../../src/generators/people/representatives.js';
import { addablePersonRoles, addDrawnPerson } from '../../../src/domain/townEdit/addPerson.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { frozenSave } from './townEditTowns.js';

let town;
beforeAll(() => {
  town = generateSettlementPipeline({ settType: 'town', terrainOverride: 'plains', tradeRouteAccess: 'road', culture: 'germanic', monsterThreat: 'moderate' },
    null, { seed: 'ruin-new-person-1', customContent: {} });
}, 600_000);

/** The town with the named houses in ruins (the calamity's own stamp). */
const ruin = (t, names) => ({ ...t, institutions: t.institutions.map((i) => (names.includes(i.name) ? { ...i, status: 'ruined', _worldPulseInactive: true } : i)) });
const names = (roster) => (roster || []).map((i) => i.name);
/** A person born whole, as an institution's own face is born (houseAdd.js; the door's add of a person is blank and draws no tie). */
const add = (t) => addDrawnPerson(structuredClone({ _seed: 'ruin-new-person-1', ...t }), { kind: 'add-person', role: addablePersonRoles()[0], institution: null });

describe('a ruined house does not count for a new person (T9)', () => {
  test('a watch in ruins: the tie writer is handed no watch, and the town is not one that has a watch', () => {
    const watches = town.institutions.filter((i) => /watch/i.test(i.name)).map((i) => i.name);
    expect(getInstFlags(town.config, town.institutions).inst.hasWatch).toBe(true); // anchored: the town has a watch standing
    const ruined = ruin(town, watches);
    handed.rosters = [];
    expect(add(ruined).ok).toBe(true);
    expect(handed.rosters.length).toBeGreaterThan(0);
    for (const roster of handed.rosters) {
      expect(names(roster).filter((n) => watches.includes(n))).toEqual([]);
      expect(getInstFlags(ruined.config, roster).inst.hasWatch).toBe(false);
    }
  });
  test('a seat house in ruins: the tie writer is handed no seat house in ruins, so it is not the seat', () => {
    const seat = seatHouseOf(town.institutions)?.house?.name;
    expect(seat).toBeTruthy();
    const ruined = ruin(town, [seat]);
    handed.rosters = [];
    expect(add(ruined).ok).toBe(true);
    expect(handed.rosters.length).toBeGreaterThan(0);
    for (const roster of handed.rosters) {
      expect(names(roster).length).toBeGreaterThan(0);
      expect(names(roster)).not.toContain(seat); // anchored: the same roster is found to hold houses on the line above
      expect(seatHouseOf(roster)?.house?.name).not.toBe(seat);
    }
  });
  test('a tie set again (personAttribute.js) and a person removed (removePerson.js): the tie writer is handed the standing houses alone', () => {
    const seat = seatHouseOf(town.institutions)?.house?.name;
    const ruined = ruin(town, [seat]);
    const [a, b] = ruined.npcs;
    handed.rosters = [];
    const tie = applyTownChange(frozenSave(ruined), { kind: 'set-person-attribute', id: String(a.id), attribute: 'tie', value: String(b.id) });
    expect(tie.ok).toBe(true);
    const target = ruined.relationships.find((r) => r.from !== r.to)?.to;
    const gone = applyTownChange(frozenSave(ruined), { kind: 'remove-person', id: String(target) });
    expect(gone.ok).toBe(true);
    expect(handed.rosters.length).toBeGreaterThanOrEqual(2);
    for (const roster of handed.rosters) {
      expect(names(roster).length).toBeGreaterThan(0);
      expect(names(roster)).not.toContain(seat); // anchored: the same roster is found to hold houses on the line above
    }
  });
  test('the record itself keeps the ruined house: the filter is a reading, never a write', () => {
    const seat = seatHouseOf(town.institutions)?.house?.name;
    const r = add(ruin(town, [seat]));
    expect(names(r.settlement.institutions)).toContain(seat);
  });
});
