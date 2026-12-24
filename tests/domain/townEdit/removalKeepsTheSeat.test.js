/**
 * A REMOVAL NEVER MOVES THE SEAT (REMOVING 1, (d) and (e); the owner's order of 2026-12-22). Under a crown the crown goes to the ruler's
 * nearest kin, else the power's next first follows; a crisis removed takes along its council, its regent, its Occupiers and its rebels, and
 * the power that rules rules on. Through the one door, on towns born under the grid's law.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { seatCandidatesOf } from '../../../src/domain/dossier/seatHolder.js';
import { rulerWordsOf } from '../../../src/domain/seat/rulerTitleShown.js';
import { whyLineOf } from '../../../src/domain/seat/whyThisGovernment.js';
import { layBox, openBoxesOf } from '../../../src/domain/townEdit/governmentChoose.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';
import { expectAbsentWithAnchor } from '../../helpers/anchoredNegatives.js';

const copy = (x) => JSON.parse(JSON.stringify(x));
const forge = (settType, seed, crisis = null) => copy(generateSettlementPipeline({
  ...birthConfig({ settType, selectedStressesRandom: false, selectedStresses: crisis ? [crisis] : [] }), _seatLawVersion: 3,
}, null, { seed, customContent: {} }));
const change = (s, c) => {
  const done = applyTownChange({ id: 'r', name: s.name, settlement: copy(s) }, c);
  expect(done.ok, `${c.kind}: ${done.code} ${JSON.stringify(done.detail)}`).toBe(true);
  expect(unlistedDifferences(s, done.town.settlement, done.delta)).toEqual([]);
  return done;
};
const rowsOf = (s) => s.powerStructure.factions.map((f) => f.faction);
const marked = (s) => s.powerStructure.factions.filter((f) => f.isGoverning).map((f) => f.faction);
const ruler = (s) => seatCandidatesOf(s)[0];
beforeAll(loadGenerationLawPayloads);

/** A city whose ruler wears a crown: the choice of a government, laid as a maker's own. */
function crowned() {
  for (let n = 0; n < 12; n += 1) {
    const s = forge('city', `rm-crown-${n}`);
    const box = openBoxesOf(s).find((b) => b.way === 'crown');
    const power = s.powerStructure.governingName;
    if (!box || s.npcs.filter((p) => p.memberships?.some((m) => m.power === power)).length < 2) continue;
    layBox(s, box, s.powerStructure.seat, null);
    s.relationships = s.relationships.filter((t) => ![t.from, t.to].includes(ruler(s).id) || t.type !== 'family');
    return s;
  }
  throw new Error('no city here can wear a crown');
}

describe('who follows a ruler who is removed', () => {
  test('under a crown, the nearest kin of the settlement: inseparable before close before distant, then A to Z', () => {
    const s = crowned();
    const old = ruler(s);
    const power = s.powerStructure.governingName;
    const kin = s.npcs.filter((p) => p.id !== old.id && !p.memberships?.some((m) => m.power === power)).slice(0, 4);
    const tie = (to, strength, i) => ({ id: `rel_kin_${i}`, type: 'family', strength, from: i % 2 ? to.id : old.id, to: i % 2 ? old.id : to.id, description: '', tension: '' });
    const [distant, close, ...near] = kin;
    s.relationships = s.relationships.filter((t) => ![close.id, near[1].id].includes(t.from)); // a person has one tie of their own
    s.relationships.push(tie(distant, 'distant', 0), tie(close, 'close', 1), tie(near[0], 'inseparable', 2), tie(near[1], 'inseparable', 3));
    const heir = [...near].sort((a, b) => (a.name < b.name ? -1 : 1))[0];
    const after = change(s, { kind: 'remove-person', id: old.id }).town.settlement;
    expect(ruler(after).id).toBe(heir.id);
    expect(marked(after)).toEqual([power]);
    // the crown's title is printed from the seat, in the heir's own form
    expect(rulerWordsOf(after, heir.name)).toBeTruthy();
    if (after.powerStructure.seat.sex) expect(after.powerStructure.seat.sex).toBe(heir.gender);
    const first = after.npcs.filter((p) => p.memberships?.some((m) => m.power === power && m.rank === 1));
    expect(first.map((p) => p.id)).toEqual([heir.id]);
  });

  test('with no kin here, and under every other way of ruling, the power\'s next first', () => {
    const s = crowned();
    const power = s.powerStructure.governingName;
    const second = s.npcs.find((p) => p.memberships?.some((m) => m.power === power && m.rank === 2));
    expect(ruler(change(s, { kind: 'remove-person', id: ruler(s).id }).town.settlement).id).toBe(second.id);
    // a council's first with a kinsman: the crown's rule is not asked
    layBox(s, openBoxesOf(s).find((b) => b.way === 'council'), s.powerStructure.seat, null);
    const kin = s.npcs.find((p) => !p.memberships?.some((m) => m.power === power));
    s.relationships.push({ id: 'rel_kin', type: 'family', strength: 'inseparable', from: ruler(s).id, to: kin.id, description: '', tension: '' });
    expect(ruler(change(s, { kind: 'remove-person', id: ruler(s).id }).town.settlement).id).toBe(second.id);
  });
});

describe('a crisis removed takes along what it brought', () => {
  test('its council: the government that stood behind it rules, the same power in the seat', () => {
    // 2026-12-23 (81215189b0, R128 to R132): in a plague the houses decide whom they back, and Religion takes the seat of about 1 town in 140
    // and of 1 village in 7, so the Quarantine Council is read in a village
    for (const [crisis, council, size] of [['under_siege', 'War Council', 'town'], ['plague_onset', 'Quarantine Council', 'village']]) {
      // a council is one power's (R89), so the town is one whose holder raises it
      let s = null;
      for (let n = 0; n < 60 && !s; n += 1) { const t = forge(size, n ? `rm-council-${crisis}-${n}` : `rm-council-${crisis}`, crisis); if (t.powerStructure.government === council) s = t; }
      expect(s, `a ${size} under a ${council}`).toBeTruthy();
      const after = change(s, { kind: 'remove-crisis', type: crisis }).town.settlement;
      expect([marked(after), after.powerStructure.governingName]).toEqual([marked(s), s.powerStructure.governingName]);
      expect(after.powerStructure.seat.crisis).toBeNull();
      expect(after.powerStructure.government).toBe(s.powerStructure.seat.name);
      expect(ruler(after).id).toBe(ruler(s).id);
      expectAbsentWithAnchor(JSON.stringify([after.npcs.map((p) => [p.goal, p.secret]), after.powerStructure.seat]), council, s.powerStructure.seat.name);
    }
  });

  test('its strength: the power it made stronger has the figure it has without it', () => {
    const s = forge('town', 'rm-council-under_siege', 'under_siege');
    const figure = (x) => x.powerStructure.factions.find((f) => f.faction === 'Military').power;
    expect(figure(change(s, { kind: 'remove-crisis', type: 'under_siege' }).town.settlement)).toBeLessThan(figure(s));
  });

  test('its regent: the crown rules again', () => {
    let s = null;
    for (let n = 0; n < 40 && !s; n += 1) { const t = forge('hamlet', `rm-regent-${n}`, 'succession_void'); if (t.powerStructure.seat.crisis?.government.name === 'Regency') s = t; }
    expect(s, 'a hamlet under a regent').toBeTruthy();
    const after = change(s, { kind: 'remove-crisis', type: 'succession_void' }).town.settlement;
    expect([after.powerStructure.seat.crisis, after.powerStructure.seat.way, after.powerStructure.seat.vacant, after.powerStructure.government])
      .toEqual([null, 'crown', false, s.powerStructure.seat.name]);
    expect(marked(after)).toEqual(marked(s));
  });

  test('the Occupiers: the power that ruled before them has the seat, and none of theirs is left', () => {
    const s = forge('town', 'rm-occupied', 'occupied');
    expect(marked(s)).toEqual(['The Occupiers']);
    const before = s.powerStructure.seat.standing;
    const after = change(s, { kind: 'remove-crisis', type: 'occupied' }).town.settlement;
    expect([marked(after), after.powerStructure.seat.way, after.powerStructure.government]).toEqual([[before.power], before.government.way, before.government.name]);
    expectAbsentWithAnchor(rowsOf(after), 'The Occupiers', before.power);
    expectAbsentWithAnchor(JSON.stringify(after.npcs), 'Occupiers', '"name"');
    expectAbsentWithAnchor(JSON.stringify(after.economicState), 'taxed by occupation', '"safetyProfile"');
    expect(ruler(after)).toBeTruthy();
  });

  test('an occupation that came and went: the same person holds the seat, for the same reason', () => {
    let told = 0;
    for (const size of ['hamlet', 'village', 'town', 'city', 'metropolis']) for (const n of [0, 1, 2]) {
      const s = forge(size, `rm-came-and-went-${n}`);
      const there = copy(change(s, { kind: 'add-crisis', type: 'occupied' }).town.settlement);
      expect(marked(there)).toEqual(['The Occupiers']);
      expect([there.townPlaces.seats.map((e) => e.id), there.powerStructure.seat.standing.why]).toEqual([[ruler(s).id], s.powerStructure.seat.why]);
      const back = change(there, { kind: 'remove-crisis', type: 'occupied' }).town.settlement;
      expect([marked(back), ruler(back).id, back.powerStructure.seat.why, back.powerStructure.seat.standing], `${size} ${n}`).toEqual([marked(s), ruler(s).id, s.powerStructure.seat.why, null]);
      expect(whyLineOf(back)).toBe(whyLineOf(s));
      if (whyLineOf(back)) told += 1;
    }
    expect(told).toBeGreaterThan(8);
  }, 120000);

  test('and the one a settlement was forged under: whoever rules after it has a reason', () => {
    for (const size of ['hamlet', 'village', 'town', 'city']) {
      const s = forge(size, 'rm-occupied', 'occupied');
      const after = change(s, { kind: 'remove-crisis', type: 'occupied' }).town.settlement;
      const { why } = after.powerStructure.seat;
      expect(why.way, size).toEqual(s.powerStructure.seat.standing.why.way);
      expect(why.seat === null || !!whyLineOf(after), `${size}: ${why.seat}`).toBe(true); // the facts give the reason, or there is none
    }
  });

  test('a revolt\'s rebels', () => {
    const s = forge('town', 'rm-revolt', 'slave_revolt');
    const rebels = rowsOf(s).filter((n) => /rebel|revolt/i.test(n));
    expect(rebels.length).toBeGreaterThan(0);
    const after = change(s, { kind: 'remove-crisis', type: 'slave_revolt' }).town.settlement;
    expect(rowsOf(after).filter((n) => rebels.includes(n))).toEqual([]);
    expect(marked(after)).toEqual(marked(s));
    expect(after.npcs.filter((p) => p.memberships?.some((m) => rebels.includes(m.power)))).toEqual([]);
  });

  test('after it an institution added keeps one ruler: the mark, the name and the government agree', () => {
    const s = forge('town', 'rm-council-under_siege', 'under_siege');
    const free = change(s, { kind: 'remove-crisis', type: 'under_siege' }).town.settlement;
    const after = change(free, { kind: 'add-institution', name: ['Glassblower', 'Bathhouse', 'Bakers', 'Cooper'].find((n) => !free.institutions.some((i) => i.name === n)) }).town.settlement;
    expect([marked(after), after.powerStructure.governingName, after.powerStructure.government]).toEqual([marked(free), free.powerStructure.governingName, free.powerStructure.government]);
  });
});
