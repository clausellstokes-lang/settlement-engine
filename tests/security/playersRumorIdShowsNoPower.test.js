/**
 * tests/security/playersRumorIdShowsNoPower.test.js — NOTHING MADE FOR PLAYERS CARRIES A HIDDEN POWER'S NAME IN THE FORM AN
 * IDENTIFIER GIVES IT, by a rumour's id.
 *
 * The players' projection of a rumour (`domain/display/settlementRumors.js :: settlementRumors`, `includeGroundTruth: false`)
 * takes an id made from what the telling itself shows: unique in its list and stable for it. The DM's projection keeps its
 * ledger key as its id and its `truth.eventRef`. A campaign of this test's own: one power, hidden from players, captures a
 * hall, and two tellings show the same thing.
 */
import { describe, expect, test } from 'vitest';
import { settlementRumors } from '../../src/domain/display/settlementRumors.js';
import { rumorEventKey } from '../../src/domain/spatial/rumorNetwork.js';
import { playerSafeBrief } from '../../src/domain/briefs/composers.js';
import { namesIn } from '../fixtures/hiddenNameForms.js';

const HIDDEN = 'The Velvet Hand';
const HOME = 'save-feedcure5-home';
const ref = (n) => `pulse-${n}-capture-the-velvet-hand`;
const telling = (n, extra = {}) => ({
  eventRef: ref(n), eventTick: 3, arrivalTick: 4, hopCount: 1, completeness01: 0.6, accuracy01: 0.9, significance: 'notable',
  provenance: { originId: 'save-feedcure5-far', relayIds: [] }, lineageIds: [], corroborationRoots: ['r1'], framing: [],
  content: { what: 'faction_capture', whereId: 'save-feedcure5-far', partyIds: ['save-feedcure5-far'], magnitude: 2, causeClass: 'covert' },
  ...extra,
});
/** Two tellings that show exactly the same thing, and a third that shows another. */
const worldAt = (tick) => ({
  tick,
  spatialLedgers: { rumorLedgers: { [HOME]: {
    [rumorEventKey(ref(1))]: telling(1),
    [rumorEventKey(ref(2))]: telling(2, { eventRef: ref(1) }),
    [rumorEventKey(ref(3))]: telling(3, { completeness01: 0.9, content: { what: 'plague_arrival', whereId: HOME, partyIds: [HOME], magnitude: 1 } }),
  } } },
});
const players = (tick = 6) => settlementRumors({ worldState: worldAt(tick), settlementId: HOME, includeGroundTruth: false });

describe('a players\' rumour carries no hidden power\'s name in any identifier form', () => {
  test('the case is not vacuous: the DM\'s projection holds the name, in the id it keeps', () => {
    const dm = settlementRumors({ worldState: worldAt(6), settlementId: HOME, includeGroundTruth: true });
    expect(dm.length).toBe(3);
    expect(dm.map((r) => r.id).sort()).toEqual([1, 2, 3].map((n) => rumorEventKey(ref(n))).sort());
    expect(dm.map((r) => r.truth?.eventRef).sort()).toEqual([ref(1), ref(1), ref(3)]);
    expect(namesIn(JSON.stringify(dm), [HIDDEN])).toEqual([HIDDEN]);
  });

  test('the players\' projection and the players\' brief hold the name in no form', () => {
    const list = players();
    expect(list.length).toBe(3);
    expect(list.filter((r) => namesIn(JSON.stringify(r), [HIDDEN]).length).map((r) => r.id)).toEqual([]);
    const brief = playerSafeBrief({ settlement: { id: HOME, name: 'Home' }, worldState: worldAt(6), tick: 6 });
    expect(namesIn(JSON.stringify(brief), [HIDDEN])).toEqual([]);
  });

  test('the players\' ids are unique in their list and stable for it, the clock moving included', () => {
    const ids = players(6).map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(players(6).map((r) => r.id)).toEqual(ids);
    expect(players(9).map((r) => r.id)).toEqual(ids);
  });
});
