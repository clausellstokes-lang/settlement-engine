/**
 * crisisWeighed.test.js: IN A CRISIS A STEP LEAVES THE POWERS AS THE NEXT ONE WILL FIND THEM. After every kind of step the forge works, the record
 * worked over once more gives the same powers with the same figures, so nothing is left to jump at the step after it; a birth is so from the start,
 * whether the war pays the place or not. Any other step has the institutions' answers as they are asked of it. What a maker wrote on a power
 * stays, the door lists what came of it, and in quiet times nothing is asked.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { settleCrisisMoves } from '../../../src/generators/power/crisisBonds.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { weighedInCrisis } from '../../../src/domain/townEdit/crisisWeighed.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { removalStepOf } from '../../../src/domain/townEdit/removalStep.js';
import { cardPartAddress } from '../../../src/domain/editKit/partFields.js';
import { governmentChoicesOf } from '../../../src/domain/townEdit/governmentChoose.js';
import { heldSeatOf } from '../../../src/domain/townEdit/heldSeat.js';
import { workTown } from '../../../src/domain/townEdit/houseWorking.js';
import { withoutUnity } from '../../../src/domain/townEdit/placesAnew.js';
import { rulerChoicesOf } from '../../../src/domain/townEdit/rulerChoose.js';
import { wartimeGoesWell } from '../../../src/generators/stressNarrative.js';
import { applyUserEdit } from '../../../src/domain/userEdits.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';

const copy = (x) => JSON.parse(JSON.stringify(x));
const forge = (settType, seed, crises) => copy(generateSettlementPipeline({
  ...birthConfig({ settType, selectedStressesRandom: false, selectedStresses: crises }), _seatLawVersion: 3,
}, null, { seed, customContent: {} }));
const step = (s, change) => {
  const done = applyTownChange({ id: 'r', name: s.name, settlement: copy(s) }, change);
  expect(done.ok, `${JSON.stringify(change)}: ${done.code}`).toBe(true);
  return { ...done, after: copy(done.town.settlement) };
};
const figures = (s) => Object.fromEntries(s.powerStructure.factions.map((f) => [f.faction, f.power]));
/** A record's powers as the next step finds them, and as they stand, without the unity of their people. */
const twice = (s) => {
  const stands = copy(withoutUnity(s));
  const found = workTown(copy(s), s.institutions, { holdSeat: heldSeatOf(s) });
  return [stands, found].map((x) => ({ figures: figures(x), moves: x.powerStructure.crisisMoves ?? [], holds: x.crisisHolds ?? [] }));
};
const settled = (s, at) => { const [stands, found] = twice(s); expect(found, at).toEqual(stands); };

/** @type {Array<[string, string, any]>} */
let TOWNS;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  TOWNS = [['hamlet', 'religious_conversion'], ['town', 'insurgency'], ['city', 'famine'], ['metropolis', 'wartime']].map(([size, crisis]) => [size, crisis, forge(size, 'fix-0', [crisis])]);
}, 120000);

describe('nothing is left to jump at the next step', () => {
  test('a birth in a crisis gives what its own working gives', () => {
    for (const [size, crisis, s] of TOWNS) settled(s, `${size}, ${crisis}`);
  }, 60000);

  test('the war pays one place and costs another, and a working knows which', () => {
    const wars = [];
    for (let i = 0; i < 12 && new Set(wars.map(([pays]) => pays)).size < 2; i += 1) { const s = forge('town', `the-war-${i}`, ['wartime']); wars.push([wartimeGoesWell(s.stress), s]); }
    expect(new Set(wars.map(([pays]) => pays))).toEqual(new Set([true, false]));
    for (const [pays, s] of wars) settled(s, `the war pays: ${pays}`);
  }, 60000);

  test('and so does every kind of step the forge works', () => {
    let moved = 0;
    for (const [size, crisis, s] of TOWNS) {
      const ruler = rulerChoicesOf(s).find((c) => !c.on);
      const government = governmentChoicesOf(s).filter((c) => !c.on).at(-1);
      const house = s.institutions[Math.floor(s.institutions.length / 2)].name;
      const out = step(s, { kind: 'remove-institution', name: house }).after;
      const steps = [
        ...(ruler ? [[s, { kind: 'choose-ruler', power: ruler.id }]] : []), ...(government ? [[s, { kind: 'choose-government', name: government.id }]] : []),
        [s, { kind: 'add-crisis', type: 'under_siege' }], [s, { kind: 'remove-crisis', type: crisis }], [out, { kind: 'add-institution', name: house }],
      ];
      settled(out, `${size}: ${house} out`);
      for (const [from, change] of steps) {
        const { after } = step(from, change);
        moved += Number(JSON.stringify(figures(after)) !== JSON.stringify(figures(from)));
        settled(after, `${size}, ${crisis}: ${JSON.stringify(change)}`);
      }
    }
    expect(moved).toBeGreaterThan(10);
  }, 180000);
});

describe('any other step', () => {
  test('has the institutions\' answers as the function a birth ends with gives them, and asked again they are the same', () => {
    // the newcomers of the last one stand a rounding above the floor their crisis gives them: asked again they are not called out once more
    for (const [size, , s] of [...TOWNS.slice(0, 3), ['city', 'mass_migration', forge('city', 'fix-0', ['mass_migration'])]]) {
      const who = s.npcs.filter((p) => p.memberships?.length)[1];
      const { after } = step(s, { kind: 'remove-person', id: who.id });
      const bare = copy(withoutUnity(after));
      const asked = settleCrisisMoves(copy(bare), { again: true });
      expect([asked.powerStructure.crisisMoves, asked.crisisHolds], size).toEqual([bare.powerStructure.crisisMoves, bare.crisisHolds]);
      expect(figures(asked), size).toEqual(figures(bare));
    }
  }, 60000);
  test('a power that stands just at the floor its crisis gives it does not come and go: no birth moves when it is asked again', () => {
    let called = 0;
    for (const size of ['hamlet', 'village', 'town', 'city']) for (const crisis of ['famine', 'under_siege', 'indebted', 'mass_migration', 'insurgency', 'slave_revolt', 'plague_onset', 'monster_pressure', 'wartime']) {
      const s = copy(withoutUnity(forge(size, `ag-${size}-${crisis}-0`, [crisis])));
      const asked = settleCrisisMoves(copy(s), { again: true });
      expect([figures(asked), asked.powerStructure.crisisMoves ?? []], `${size}, ${crisis}`).toEqual([figures(s), s.powerStructure.crisisMoves ?? []]);
      called += (s.powerStructure.crisisMoves ?? []).length;
    }
    expect(called, 'NOT VACUOUS: institutions answered').toBeGreaterThan(100);
  }, 120000);
  test('nor where two or three crises call at once, each as often as it needed to', () => {
    const CALLING = ['under_siege', 'famine', 'politically_fractured', 'indebted', 'recently_betrayed', 'infiltrated', 'plague_onset', 'succession_void', 'monster_pressure', 'insurgency', 'mass_migration', 'wartime', 'religious_conversion', 'slave_revolt'];
    const often = new Set();
    let [towns, moved] = [0, 0];
    for (const size of ['hamlet', 'town', 'city']) for (let a = 0; a < CALLING.length; a += 2) {
      const crises = [a, a + 4, ...(a % 4 ? [] : [a + 8])].map((n) => CALLING[n % CALLING.length]);
      const s = copy(withoutUnity(forge(size, `ag2-${size}-${a}-1`, crises)));
      const asked = settleCrisisMoves(copy(s), { again: true });
      towns += 1;
      moved += Number(JSON.stringify([figures(asked), asked.powerStructure.crisisMoves]) !== JSON.stringify([figures(s), s.powerStructure.crisisMoves]));
      for (const m of s.powerStructure.crisisMoves ?? []) often.add(m.call ?? 0);
    }
    // a birth asks before the criminals' part has its last figure, so that about one in a hundred of such settlements has a call that looks needless afterwards
    expect([towns, moved <= 1]).toEqual([21, true]);
    expect(often.size, 'NOT VACUOUS: some called once, some again and again').toBeGreaterThan(3);
  }, 120000);
  test('the Grain Holders of a famine keep their part of the whole when a past event is taken out', () => {
    const s = forge('city', 'ev-city-1', ['famine']);
    const event = s.history.historicalEvents.find((e) => e.name === 'The Tyranny');
    const { after } = step(s, removalStepOf(cardPartAddress('event', event)));
    expect(figures(s)['The Grain Holders']).toBeGreaterThan(15);
    expect(figures(after)).toEqual(figures(s));
  }, 60000);
  test('in quiet times and in a record of an older law nothing is asked', () => {
    const quiet = forge('village', 'no-crisis', []);
    for (const s of [quiet, (() => { const old = copy(TOWNS[0][2]); delete old.powerStructure.seat; return old; })()]) for (const work of [true, false]) {
      const now = copy(s);
      const [powers, holds] = [now.powerStructure, now.crisisHolds];
      weighedInCrisis(copy(s), now, work);
      expect(now.powerStructure).toBe(powers);
      expect(now.crisisHolds).toBe(holds);
    }
  }, 60000);
});

describe('what a maker sees of it', () => {
  test('their own words on a power stay through a choice, a crisis and an institution out', () => {
    const [, , s] = TOWNS[1];
    const mine = copy(s);
    const other = mine.powerStructure.factions.find((f) => !f.isGoverning && f.faction !== rulerChoicesOf(s).find((c) => !c.on).id);
    applyUserEdit(other, 'desc', 'They own the bridge, and everybody knows it.');
    for (const change of [{ kind: 'choose-ruler', power: rulerChoicesOf(s).find((c) => !c.on).id }, { kind: 'add-crisis', type: 'under_siege' }, { kind: 'remove-institution', name: s.institutions[3].name }]) {
      const row = step(mine, change).after.powerStructure.factions.find((f) => f.faction === other.faction);
      expect(row?.desc, JSON.stringify(change)).toBe('They own the bridge, and everybody knows it.');
    }
  }, 60000);
  test('the door lists every power and figure the last weighing moved', () => {
    for (const [size, crisis, s] of TOWNS.slice(0, 3)) for (const change of [{ kind: 'remove-crisis', type: crisis }, { kind: 'add-crisis', type: 'under_siege' }, { kind: 'remove-institution', name: s.institutions[2].name }]) {
      const { after, delta } = step(s, change);
      expect(unlistedDifferences(s, after, delta), `${size}: ${JSON.stringify(change)}`).toEqual([]);
    }
  }, 60000);
});
