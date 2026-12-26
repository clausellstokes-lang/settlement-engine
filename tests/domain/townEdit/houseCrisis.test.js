/**
 * TOWN HOUSE 4: THE CRISIS KINDS (the town chair's TC-1 point 6 (d), narrowed by the owner's word: the settlement as it
 * stands, no tick). add-crisis and remove-crisis, each `{ type }`, worked by the working over the same roster and people;
 * the powers taken as the simulator re-weighs them (the town chair's way (a)); history and people held and listed.
 * Every change through the door, R1 by the proof, on the fourteen towns both ways.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { crisesOf } from '../../../src/domain/townEdit/houseCrisis.js';
import { CRISIS_WAS, withoutMemory } from '../../../src/domain/townEdit/firstPlace.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';
import { movedForNothing } from '../../helpers/linesOfAfter.js';
import { forgeTowns, frozenSave } from './townEditTowns.js';
import { expectPresentThenAbsent } from '../../helpers/anchoredNegatives.js';
import { STRESS_TO_TENSION } from '../../../src/generators/history/historyPolicyData.js';

let towns = [];
const town = (label) => towns.find((t) => t.label === label).settlement;
const types = (s) => crisesOf(s.stress).map((e) => e.type);
const change = (s, c, label = '') => {
  const save = frozenSave(s);
  const r = applyTownChange(save, c);
  expect(r.ok, `${label} ${c.kind} ${c.type}: ${r.code}`).toBe(true);
  expect(unlistedDifferences(save.settlement, r.town.settlement, r.delta), `${label} ${c.kind} ${c.type}`).toEqual([]);
  return r;
};
const powers = (s) => (s.powerStructure?.factions || []).map((f) => f.faction);
// RE-AIMED BY THE SECOND UNIT (TOWN HOUSE 5, the town chair's ruling of 04:26 UTC): the people move by the landing's
// difference and a gone power's people leave, each listed; every person no delta line names is held letter for letter
const named = (r) => new Set(r.delta.filter((l) => l.thing.kind === 'person').map((l) => l.thing.id));
const heldPeople = (s, next, r) => {
  const n = named(r);
  const kept = s.npcs.filter((p) => !n.has(p.id));
  expect(next.npcs.filter((p) => !n.has(p.id))).toEqual(kept);
};

// RE-AIMED 2026-12-24 (583d8aac5e, the owner's order of 2026-12-23): the past is held; of the tensions of today, those the crisis brings come
// with it and leave with it, and every other stands letter for letter
// RE-AIMED 2026-12-25 (round 2, the lane "after", class 3): of such a trouble the hooks alone are asked again, since a crisis moves what they lean on;
// one that the settlement still bears stays letter for letter (`movedForNothing`)
const pastOf = ({ currentTensions: _today, ...past }) => past;
const tensionsMoved = (s, next, type) => {
  const [was, now] = [s, next].map((x) => x.history.currentTensions);
  const bare = ({ plotHooks: _asked, ...rest }) => JSON.stringify(rest);
  const apart = (a, b) => a.filter((t) => !b.some((x) => bare(x) === bare(t)));
  const ofTheCrisis = (t) => t.type === STRESS_TO_TENSION[type] || !!t.specificIssue;
  return { now, came: apart(now, was), left: apart(was, now), ofTheCrisis };
};

beforeAll(() => { towns = forgeTowns(); }, 600_000);

describe('the crisis kinds', () => {
  it('add-crisis on each of the fourteen towns: the crisis stands with its cast, the settings carry it, history and people held, R1', () => {
    for (const t of towns) {
      const s = t.settlement;
      const type = types(s).includes('under_siege') ? 'famine' : 'under_siege';
      const r = change(s, { kind: 'add-crisis', type }, t.label);
      const next = r.town.settlement;
      expect(types(next), t.label).toEqual([...types(s), type]);
      expect(crisesOf(next.stress).find((e) => e.type === type).cast, t.label).toBeTruthy();
      expect(next.stressors, t.label).toEqual(next.stress);
      expect(next.config.stressTypes, t.label).toContain(type);
      for (const home of ['config', '_config']) expect(next[home].stressorEdits.added, t.label).toContainEqual({ type });
      expect(pastOf(next.history), t.label).toEqual(pastOf(s.history));
      const { came, left, ofTheCrisis } = tensionsMoved(s, next, type);
      expect(left, t.label).toEqual([]);
      expect(movedForNothing(s, next), t.label).toEqual([]);
      expect(came.filter((x) => !ofTheCrisis(x)), t.label).toEqual([]);
      expect(r.delta.filter((l) => l.op === 'add' && l.thing.kind === 'tension' && l.cause === 'crisis_added').length, t.label).toBe(came.length);
      heldPeople(s, next, r);
      expect(r.delta, t.label).toContainEqual({ op: 'add', thing: { kind: 'crisis', type }, cause: 'crisis_added' });
      expect(r.left, t.label).toContainEqual({ thing: { kind: 'part', name: 'npcs' }, cause: 'not_redealt' });
      for (const p of powers(next).filter((p) => !powers(s).includes(p))) {
        // a raised power the houses face has members by the landing; one only a mint could face is listed
        const faced = next.npcs.some((x) => (x.memberships || []).some((m) => m.power === p));
        const listed = r.left.some((l) => l.cause === 'power_faces_not_made' && l.thing.name === p);
        const leaderless = r.left.some((l) => l.cause === 'power_without_member' && l.thing.name === p);
        expect(faced || listed || leaderless, `${t.label} ${p}`).toBe(true);
      }
    }
  }, 600_000);

  it('remove-crisis on each town that holds one: gone from the container and the settings, history and people held, R1', () => {
    let n = 0;
    for (const t of towns) {
      const s = t.settlement;
      const type = types(s)[0];
      if (!type) continue;
      n += 1;
      const r = change(s, { kind: 'remove-crisis', type }, t.label);
      const next = r.town.settlement;
      expectPresentThenAbsent(types(s), types(next), type, t.label);
      expectPresentThenAbsent(s.config.stressTypes, next.config.stressTypes, type, t.label);
      for (const home of ['config', '_config']) expect(next[home].stressorEdits.resolved, t.label).toContain(type);
      // the founding's one line about the crisis of today leaves with it (REMOVING 1, (g)); the rest of the history is held
      expect(next.history.founding.stressNote, t.label).not.toBe(s.history.founding.stressNote);
      expect(pastOf({ ...next.history, founding: { ...next.history.founding, stressNote: s.history.founding.stressNote } }), t.label).toEqual(pastOf(s.history));
      const { now, came, left, ofTheCrisis } = tensionsMoved(s, next, type);
      expect(left.filter((x) => !ofTheCrisis(x)), t.label).toEqual([]);
      if (came.length) expect(now, `${t.label}: another comes only where the last one left`).toEqual(came);
      heldPeople(s, next, r);
    }
    expect(n).toBeGreaterThan(2);
  }, 600_000);

  it('the powers are taken as the simulator re-weighs them: a siege raises its War Council, its members listed', () => {
    const s = town('village/hills/river');
    const r = change(s, { kind: 'add-crisis', type: 'under_siege' });
    const next = r.town.settlement;
    expect(powers(next)).toContain('War Council');
    expect(next.powerStructure.factions.reduce((n, f) => n + f.power, 0)).toBe(100);
    expect(r.delta).toContainEqual({ op: 'add', thing: { kind: 'power', name: 'War Council' }, cause: 'crisis_worked' });
    expect(r.left).toContainEqual({ thing: { kind: 'power', name: 'War Council' }, cause: 'power_without_member' });
  });

  it('an add and its removal, and a removal and its add back, leave the settings letter for letter; only the way back is kept while the crisis stands', () => {
    const s = town('village/hills/river');
    const added = change(s, { kind: 'add-crisis', type: 'under_siege' }).town.settlement;
    const back = change(added, { kind: 'remove-crisis', type: 'under_siege' }).town.settlement;
    expect([back.config, back._config]).toEqual([s.config, s._config]);
    expect(types(back)).toEqual(types(s));
    const c = town('city/plains/crossroads');
    const removed = change(c, { kind: 'remove-crisis', type: 'under_siege' }).town.settlement;
    const again = change(removed, { kind: 'add-crisis', type: 'under_siege' }).town.settlement;
    expect(again._config[CRISIS_WAS]?.type).toBe('under_siege');
    expect([again.config, withoutMemory(again, CRISIS_WAS)._config]).toEqual([c.config, c._config]);
  });

  it('refusals by code', () => {
    const s = town('city/plains/crossroads');
    const save = frozenSave(s);
    expect(applyTownChange(save, { kind: 'add-crisis', type: 'dragons' })).toEqual({ ok: false, code: 'unknown_crisis' });
    expect(applyTownChange(save, { kind: 'add-crisis', type: 'under_siege' })).toEqual({ ok: false, code: 'crisis_held' });
    expect(applyTownChange(save, { kind: 'remove-crisis', type: 'famine' })).toEqual({ ok: false, code: 'crisis_not_held' });
    const { _seed, id, ...unseeded } = structuredClone(s);
    expect(applyTownChange(frozenSave(unseeded), { kind: 'add-crisis', type: 'famine' })).toEqual({ ok: false, code: 'no_seed' });
  });
});
