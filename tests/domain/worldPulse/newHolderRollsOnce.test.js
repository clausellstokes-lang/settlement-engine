/**
 * tests/domain/worldPulse/newHolderRollsOnce.test.js: THE SEAT PASSES IN THE REALM (GOVERNMENT ONE 12).
 *   (a) the mark and the office's part move; no council comes back among the powers, no row is renamed, no tie says who is behind a seat;
 *   (b) the new holder rolls its way once, on a stream of its own (R-14): the same change gives the same government, stored;
 *   (c) an occupation makes the Occupiers a power and their authority a government; when it ends the seat goes back to the power, the
 *       way and the title it had, with no roll;
 *   (d) a crisis that ends takes its government away and gives the standing one back.
 * Each on a saved town folded at its door and on a town whose seat the ranking decided.
 */
import { describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { transferRulingPower } from '../../../src/domain/rulingPower.js';
import { legitimateRemnantOf } from '../../../src/domain/rulingPowerSeat.js';
import { crisisResolve } from '../../../src/domain/crisisLifecycle.js';
import { installOccupationAuthority, liftOccupationAuthority, OCCUPATION_LIFT_KIND } from '../../../src/domain/worldPulse/applyWorldPulseOccupationAuthority.js';
import { governmentNameOf, seatPowerOf, standingGovernmentOf, withCrisis } from '../../../src/domain/seat/governmentRecord.js';
import { OCCUPIERS } from '../../../src/domain/seat/changeOfRuler.js';
import { GOVERNMENT_BOXES, OLD_GOVERNMENT_NAMES } from '../../../src/data/governmentGrid.js';
import { blocLeansOn } from '../../../src/domain/seat/blocRows.js';
import { ownKindOf } from '../../../src/domain/seat/seatTable.js';
import { AFFORDANCE_MANIFEST } from '../../../src/domain/events/affordanceManifest.js';
import { foldedOf, seatedAs } from '../../helpers/seatedTown.js';
import { everyRow } from '../../helpers/everyRow.js';

const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** @type {any[]} */
const RAW = TIERS.flatMap((settType) => [0, 1, 2].map((n) => generateSettlementPipeline({ settType }, null, { seed: `new-holder-${settType}-${n}`, customContent: {} })));
/** @type {Array<[string, any]>} */
const TOWNS = RAW.flatMap((t, i) => {
  const strongest = [...t.powerStructure.factions].filter((/** @type {any} */ f) => !f.isGoverning && f.category !== 'criminal' && !blocLeansOn(f)).sort((a, b) => b.power - a.power)[0];
  return /** @type {Array<[string, any]>} */ ([[`${t.tier} ${i} folded`, foldedOf(t)], [`${t.tier} ${i} born`, seatedAs(t, strongest && t.tier !== 'thorp' ? { power: strongest.faction, way: 'council' } : {})]]);
});
const rowsOf = (/** @type {any} */ s) => s.powerStructure.factions;
const challengerOf = (/** @type {any} */ s) => rowsOf(s).filter((/** @type {any} */ f) => !f.isGoverning && f.category !== 'criminal' && f.power > 0 && !blocLeansOn(f)).sort((/** @type {any} */ a, /** @type {any} */ b) => b.power - a.power)[0]?.faction;
const GOVERNMENTS = new Set([...GOVERNMENT_BOXES.flatMap((b) => [b.name, b.femaleName]), ...OLD_GOVERNMENT_NAMES].filter(Boolean));

/** The law of the record (plan 1.1): one marked row, the government the name of no row, the whole a hundred, every tie between two powers. @param {any} s */
function lawOf(s) {
  const ps = s.powerStructure;
  const names = rowsOf(s).map((/** @type {any} */ f) => f.faction);
  expect(rowsOf(s).filter((/** @type {any} */ f) => f.isGoverning).length).toBe(1);
  expect(ps.governingName).toBe(seatPowerOf(s));
  expect(names).not.toContain(ps.government); // anchored: one governing row of these names is counted two lines above
  expect(names.filter((/** @type {string} */ n) => GOVERNMENTS.has(n))).toEqual([]);
  expect(new Set(names).size).toBe(names.length);
  expect(rowsOf(s).reduce((/** @type {number} */ sum, /** @type {any} */ f) => sum + f.power, 0)).toBe(100);
  for (const rel of ps.factionRelationships || []) {
    expect(rel.pair[0]).not.toBe(rel.pair[1]);
    expect(rel.narrative).toBeTruthy();
    expect(String(rel.narrative)).not.toContain('is the power behind the'); // anchored: the same narrative is found to hold words on the line above
  }
}

/** The office's part of the row once a crisis that ruled has ended: the crisis's points leave with it. @param {any} seat */
const officeWithoutCrisis = (seat) => seat.officePart / (1 - (seat.crisis?.part || 0));
const COUPS = TOWNS.filter(([, s]) => challengerOf(s));

describe('(a) and (b) the seat passes to another power', () => {
  test('the corpus holds towns of both roads', () => {
    expect(COUPS.filter(([label]) => label.endsWith('folded')).length).toBeGreaterThan(9);
    expect(COUPS.filter(([label]) => label.endsWith('born')).length).toBeGreaterThan(9);
  });

  test('every row: %s', () => everyRow(COUPS, (_label, s) => {
    const winner = challengerOf(s);
    const deposed = seatPowerOf(s);
    const stored = JSON.stringify(s);
    const once = transferRulingPower(s, winner, { cause: 'coup', tick: 7 });
    expect(once.error).toBe(null);
    const next = /** @type {any} */ (once.settlement);
    lawOf(next);
    expect(seatPowerOf(next)).toBe(winner);
    // the Elders or the Officials leave the list with the seat where the ranking decided it (R-17); every other deposed power stays on it
    const leaves = s.powerStructure.seat.from === 'born' && ['Elders', 'Officials'].includes(deposed);
    expect(rowsOf(next).map((/** @type {any} */ f) => f.faction).sort()).toEqual(rowsOf(s).map((/** @type {any} */ f) => f.faction).filter((/** @type {string} */ n) => !(leaves && n === deposed)).sort());
    expect(rowsOf(next).some((/** @type {any} */ f) => f.faction === deposed)).toBe(!leaves);
    expect(next.powerStructure.seat.why).toBe(null);
    expect(next.powerStructure.seat.from).toBe(s.powerStructure.seat.from);
    expect(next.powerStructure.seat.vacant).toBe(false);
    expect(next.powerStructure.previousGovernments.at(-1)).toMatchObject({ label: governmentNameOf(s), power: deposed, cause: 'coup', tick: 7 });
    // the roll: named by the change, so the same change gives the same bytes, and nothing of the record it was handed moves
    expect(JSON.stringify(transferRulingPower(s, winner, { cause: 'coup', tick: 7 }).settlement)).toBe(JSON.stringify(next));
    expect(JSON.stringify(s)).toBe(stored);
    // the power in the seat takes nothing from itself
    expect(transferRulingPower(next, winner, { cause: 'coup', tick: 8 }).error).toBe('already_governing');
  }));

  test('another moment is another roll: over many changes a power rules in more ways than one', () => {
    const [, s] = /** @type {[string, any]} */ (COUPS.find(([label]) => label.startsWith('city')));
    const ways = new Set(Array.from({ length: 24 }, (_, tick) => /** @type {any} */ (transferRulingPower(s, challengerOf(s), { cause: 'coup', tick }).settlement).powerStructure.seat.way));
    expect(ways.size).toBeGreaterThan(1);
  });

  test('a town may be given back to its own people, though no row stood for them', () => {
    const s = /** @type {any} */ (TOWNS.find(([label, t]) => label.startsWith('town') && !rowsOf(t).some((/** @type {any} */ f) => f.faction === 'Officials'))?.[1]);
    const next = /** @type {any} */ (transferRulingPower(s, 'Officials', { cause: 'election', tick: 3 }).settlement);
    lawOf(next);
    expect(seatPowerOf(next)).toBe('Officials');
    expect(rowsOf(next).find((/** @type {any} */ f) => f.isGoverning).category).toBe('government');
  });
});

describe('a bloc never holds a seat the ranking decided', () => {
  const withBloc = (/** @type {any} */ s, /** @type {string} */ of) => ({ ...s, powerStructure: { ...s.powerStructure, factions: [...rowsOf(s), { faction: 'A bloc of the test', power: 0, category: 'other', of }] } });
  const [, born] = /** @type {[string, any]} */ (COUPS.find(([label]) => /^metropolis.*born$/.test(label)));
  const kindOf = (/** @type {any} */ f) => ownKindOf(f);
  test('it rises for the strongest power of its kind; a movement of the folk gives the place back to its people; with no power behind it nothing changes', () => {
    const rival = rowsOf(born).find((/** @type {any} */ f) => f.faction === challengerOf(born));
    const s = withBloc(born, kindOf(rival));
    expect(seatPowerOf(/** @type {any} */ (transferRulingPower(s, 'A bloc of the test', { cause: 'coup', tick: 2 })).settlement)).toBe(rival.faction);
    expect(seatPowerOf(/** @type {any} */ (transferRulingPower(withBloc(born, 'government'), 'A bloc of the test', { cause: 'coup', tick: 2 })).settlement)).toBe('Officials');
    expect(transferRulingPower(withBloc(born, 'of no kind here'), 'A bloc of the test', { cause: 'coup', tick: 2 }).error).toBe('faction_not_found');
    expect(AFFORDANCE_MANIFEST.CHANGE_RULING_POWER.targetOptions(s).length).toBeGreaterThan(0);
    expect(/** @type {any[]} */ (AFFORDANCE_MANIFEST.CHANGE_RULING_POWER.targetOptions(s)).map((o) => o.name)).not.toContain('A bloc of the test'); // anchored: the same options are found to offer other powers on the line above
  });
});

describe('(c) an occupation', () => {
  test('every row: %s', () => everyRow(TOWNS, (_label, s) => {
    const seated = installOccupationAuthority(s, 'Ironhold occupation authority');
    const conquered = /** @type {any} */ (transferRulingPower(seated, 'Ironhold occupation authority', { cause: 'conquest', tick: 4 }));
    expect(conquered.error).toBe(null);
    const taken = conquered.settlement;
    lawOf(taken);
    expect(seatPowerOf(taken)).toBe(OCCUPIERS);
    expect(governmentNameOf(taken)).toBe('Occupation Authority');
    expect(taken.powerStructure.seat.standing).toMatchObject({ power: seatPowerOf(s), kind: s.powerStructure.seat.kind });
    expect(legitimateRemnantOf(taken)?.faction).toBe(seatPowerOf(s));
    // a second conqueror finds them there; the town still goes back to its own
    const again = /** @type {any} */ (transferRulingPower(installOccupationAuthority(taken, 'Redfen occupation authority'), 'Redfen occupation authority', { cause: 'conquest', tick: 6 })).settlement;
    expect(again.powerStructure.seat.standing.power).toBe(seatPowerOf(s));
    expect(rowsOf(again).filter((/** @type {any} */ f) => f.faction === OCCUPIERS).length).toBe(1);

    const lifted = liftOccupationAuthority(taken, { occupationLift: OCCUPATION_LIFT_KIND });
    const back = /** @type {any} */ (transferRulingPower(lifted, String(legitimateRemnantOf(lifted)?.faction), { cause: 'appointment', tick: 9 })).settlement;
    lawOf(back);
    const seat = back.powerStructure.seat;
    const was = s.powerStructure.seat;
    expect([seatPowerOf(back), governmentNameOf(back), seat.way, seat.title, seat.kind, seat.standing]).toEqual([seatPowerOf(s), standingGovernmentOf(s)?.name, was.way, was.title, was.kind, null]);
    expect(seat.officePart).toBeCloseTo(officeWithoutCrisis(was), 6);
    expect(rowsOf(back).some((/** @type {any} */ f) => f.faction === OCCUPIERS)).toBe(false);
  }));
});

describe('(d) a crisis that ends', () => {
  test('a coup overthrows the crisis council with the rest; a vote leaves it standing over its own power alone (R89)', () => {
    const [, town] = /** @type {[string, any]} */ (COUPS.find(([label]) => label.startsWith('city')));
    const besieged = { ...town, powerStructure: withCrisis(town.powerStructure, /** @type {any} */ (council(0.2))) };
    const seized = /** @type {any} */ (transferRulingPower(besieged, challengerOf(besieged), { cause: 'coup', tick: 3 })).settlement;
    lawOf(seized);
    expect(seized.powerStructure.seat.crisis).toBe(null);
    expect(governmentNameOf(seized)).not.toBe('War Council');
    // the War Council is the Military's: a vote for another power ends it, and a vote for the Military in a siege raises it
    const voted = (/** @type {any} */ s, /** @type {string} */ winner) => /** @type {any} */ (transferRulingPower(s, winner, { cause: 'election', tick: 3 })).settlement;
    const siege = { ...besieged, stress: [{ type: 'under_siege', label: 'Under siege' }], stressors: undefined, stresses: undefined };
    const soldiers = String(rowsOf(siege).find((/** @type {any} */ f) => !f.isGoverning && /military/i.test(String(f.category)))?.faction);
    const other = String(rowsOf(siege).find((/** @type {any} */ f) => !f.isGoverning && /economy|religious/i.test(String(f.category)))?.faction);
    expect([governmentNameOf(voted(siege, other)) === 'War Council', voted(siege, other).powerStructure.seat.crisis]).toEqual([false, null]);
    const led = voted(siege, soldiers).powerStructure;
    expect([led.seat.kind, led.seat.way === 'crown' ? null : led.government]).toEqual(['military', led.seat.way === 'crown' ? null : 'War Council']);
  });
  const council = (/** @type {number} */ part) => ({ kind: 'under_siege', part, government: { way: 'council', box: null, name: 'War Council', title: null, desc: null, modifier: null, modifiers: [], verdicts: null } });
  test('every row: %s', () => everyRow(TOWNS, (_label, town) => {
    const s = { ...town, stress: [{ type: 'under_siege', label: 'Under siege' }], stressors: undefined, stresses: undefined };
    const besieged = { ...s, powerStructure: withCrisis(s.powerStructure, /** @type {any} */ (council(0.2))) };
    expect(governmentNameOf(besieged)).toBe('War Council');
    const over = /** @type {any} */ (crisisResolve({ settlement: besieged, event: /** @type {any} */ ({ id: 'e1', type: 'RESOLVE_STRESSOR', targetId: 'under_siege', payload: { stressorType: 'under_siege' } }) })).settlement;
    lawOf(over);
    expect([governmentNameOf(over), over.powerStructure.seat.crisis, over.powerStructure.seat.way]).toEqual([standingGovernmentOf(s)?.name, null, s.powerStructure.seat.way]);
    expect(over.powerStructure.seat.officePart).toBeCloseTo(officeWithoutCrisis(s.powerStructure.seat), 6);
    // while another siege of the same kind stands the council sits on
    const two = { ...besieged, stress: [...besieged.stress, { type: 'wartime' }] };
    const war = /** @type {any} */ (crisisResolve({ settlement: two, event: /** @type {any} */ ({ id: 'e2', type: 'RESOLVE_STRESSOR', targetId: 'wartime', payload: { stressorType: 'wartime' } }) })).settlement;
    expect(governmentNameOf(war)).toBe('War Council');
  }));
});
