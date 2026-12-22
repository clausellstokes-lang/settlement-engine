/**
 * A CRISIS ADDED BY HAND RAISES ITS OWN POWER (R123, the owner's word of 2026-12-22): on a settlement of today the row and its one
 * speaker come with the crisis and leave with it, the seat stays with whoever holds it, and every difference is listed. A settlement
 * of an older law is worked as before.
 * @guards src/domain/townEdit/houseCrisis.js, src/domain/townEdit/addPerson.js :: joinsTheTown, src/generators/people/castPowers.js :: mintedFaceOf
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { bornNameOf } from '../../../src/data/basePowerNames.js';
import { isPowerOfACrisis } from '../../../src/data/governmentGrid.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { membersByRank } from '../../../src/domain/people/membership.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { crisesOf } from '../../../src/domain/townEdit/houseCrisis.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';

beforeAll(loadGenerationLawPayloads);

/** A saved settlement. @param {string} settType @param {string[]} [crises] @param {number} [law] @param {string} [seed] */
const saved = (settType, crises = [], law = 3, seed = `raised-by-hand-${settType}`) => JSON.parse(JSON.stringify({ settlement: generateSettlementPipeline(
  { ...birthConfig({ settType, selectedStresses: crises, selectedStressesRandom: false }), _seatLawVersion: law }, null, { seed, customContent: {} }) }));
/** One change through the door, every difference listed. @param {any} save @param {any} c */
const change = (save, c) => {
  const r = applyTownChange(structuredClone(save), c);
  expect(r.ok, `${c.kind} ${c.type}: ${r.code}`).toBe(true);
  expect(unlistedDifferences(save.settlement, r.town.settlement, r.delta), `${c.kind} ${c.type}`).toEqual([]);
  return r;
};
const own = (/** @type {any} */ s) => s.powerStructure.factions.filter((/** @type {any} */ f) => isPowerOfACrisis(String(bornNameOf(f.faction))));
const ruler = (/** @type {any} */ s) => s.powerStructure.factions.find((/** @type {any} */ f) => f.isGoverning).faction;
const voices = (/** @type {any} */ s, /** @type {string} */ home, /** @type {string} */ type) => (crisesOf(s[home]).find((e) => e.type === type)?.cast.roles ?? []).filter((r) => r.role === 'voice');

describe('a crisis added by hand on a settlement of today', () => {
  for (const type of ['famine', 'indebted', 'religious_conversion', 'mass_migration', 'slave_revolt', 'insurgency']) {
    it(`brings its own power, and takes it away: ${type}`, () => {
      for (const size of ['hamlet', 'town', 'city']) {
        const save = saved(size);
        expect(own(save.settlement)).toEqual([]);
        const added = change(save, { kind: 'add-crisis', type });
        const s = added.town.settlement;
        const [row, ...more] = own(s);
        expect([size, more.length, row?.power > 0, row?.isGoverning === true, ruler(s)]).toEqual([size, 0, true, false, ruler(save.settlement)]);
        const [first] = membersByRank(s.npcs, row.faction);
        if (first?.institution.kind === 'power') {
          expect([first.institution.key, first.memberships.find((m) => m.power === row.faction)?.rank]).toEqual([row.faction, 1]);
          expect(added.delta).toContainEqual({ op: 'add', thing: { kind: 'person', id: first.id }, cause: 'raised_by_crisis' });
          expect(s.relationships.some((t) => t.from === first.id || t.to === first.id)).toBe(true);
          expect(first.goal?.short).toBeTruthy();
          expect(first.structuralPosition ?? '').not.toMatch(/in the trade/); // anchored: the same card is found with its goal on the line above
        } else expect([size, type, ['The Old Faith', "The People's Cause"].includes(row.faction)]).toEqual([size, type, true]);
        if (['famine', 'indebted', 'mass_migration'].includes(type)) {
          for (const home of ['stress', 'stressors']) expect([home, voices(s, home, type).map((r) => r.id)]).toEqual([home, [first.id]]);
        }
        expect(added.left.filter((l) => l.thing.name === row.faction)).toEqual([]); // nothing of it is left for the maker to do

        const back = change(added.town, { kind: 'remove-crisis', type }).town.settlement;
        expect([size, own(back), ruler(back)]).toEqual([size, [], ruler(save.settlement)]);
        expect(back.npcs.filter((p) => p.institution?.key === row.faction || (p.memberships || []).some((m) => m.power === row.faction))).toEqual([]);
      }
    }, 120000);
  }

  it('leaves the people another crisis brought named where they stand', () => {
    const save = saved('town', ['succession_void']);
    const before = voices(save.settlement, 'stress', 'succession_void').map((r) => r.id);
    expect(before.length).toBeGreaterThan(0);
    const s = change(save, { kind: 'add-crisis', type: 'famine' }).town.settlement;
    expect(voices(s, 'stress', 'succession_void').map((r) => r.id)).toEqual(before.filter((id) => s.npcs.some((p) => p.id === id)));
    expect(voices(s, 'stress', 'famine')).toHaveLength(1);
  }, 60000);
});

describe('a settlement of an older law', () => {
  it('is worked as before: the row by its old name, and nobody made for it', () => {
    const save = saved('metropolis', [], 2);
    const r = change(save, { kind: 'add-crisis', type: 'indebted' });
    const s = r.town.settlement;
    expect(own(s).map((f) => f.faction)).toEqual(["Creditor's Representative"]);
    expect(s.npcs.filter((p) => p.institution?.key === "Creditor's Representative")).toEqual([]);
    expect(r.left).toContainEqual({ thing: { kind: 'power', name: "Creditor's Representative" }, cause: 'power_faces_not_made' });
  }, 60000);

  it("a lady is of the lord's line: a claimants' body with her among its members is not said to be without an NPC", () => {
    const save = saved('city', [], 2, 'lady-26');
    /** The one member of the body that claims the empty seat bears this face and this title. @param {string} face @param {string} title */
    const without = (face, title) => {
      const s = structuredClone(save); const card = s.settlement.npcs.find((p) => p.title === 'the miller');
      Object.assign(card, { title }); card.institution.title = face;
      return change(s, { kind: 'add-crisis', type: 'succession_void' }).left.filter((l) => l.cause === 'power_faces_not_made').map((l) => l.thing.name);
    };
    expect([without('the miller', 'the miller'), without('the lord', 'the lord'), without('the lord', 'the lady')]).toEqual([['The Highborn Circle'], [], []]);
  }, 60000);
});
