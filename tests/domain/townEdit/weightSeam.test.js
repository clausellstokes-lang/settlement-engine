/**
 * THE SEAM OF WEIGHT (TOWN PAGES 3; the twenty-third chair's order of 09:52 UTC on 2026-12-19). When the institutions'
 * change adds or removes an institution, the rule of weight (townWeight.js :: weighTown, TOWN WEIGHT 1 at 5781ffbb, its
 * defaults) is laid onto the working copy: the powers, the incomes and the prosperity it returns, each part listed in
 * the delta. Asked of the simulator's own figures for the roster the change leaves, so weight never counts twice and a
 * removal puts every figure back. The warning lines: `not_fit` where two or more institutions are too big, and
 * `larger_hold_most` where the institutions' own powers hold most of the town's power.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { weighTown } from '../../../src/domain/townEdit/townWeight.js';
import { simulatorsFigures } from '../../../src/domain/townEdit/weightSeam.js';
import { sizesFromTown } from '../../../src/domain/townEdit/weightSizes.js';
import { PROSPERITY_LABELS } from '../../../src/domain/prosperityRank.js';
import { backingRowFor } from '../../../src/data/institutionBacking.js';
import { institutionLadderEvicts } from '../../../src/data/institutionLadders.js';
import { ALL_CATALOG_NAMES } from '../../../src/domain/institutions/institutionCategory.js';
import { isCriminalInstitution } from '../../../src/domain/people/cardVeil.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';
import { institutionAbsorbs } from '../../../src/domain/townEdit/institutionAbsorbs.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { withoutUnity } from '../../../src/generators/people/unity.js';
import { frozenSave } from './townEditTowns.js';

const forge = (tradeRouteAccess) => generateSettlementPipeline({ settType: 'village', terrainOverride: 'plains', tradeRouteAccess, culture: 'germanic', monsterThreat: 'moderate' },
  null, { seed: 'weight-seam-1', customContent: {} });
let road;
let closed;
beforeAll(() => { road = forge('road'); closed = forge('isolated'); }, 600_000);

/** A catalogue institution the village does not hold, `above` sizes too big, with political weight, in no ladder with the town's. */
function pick(town, above, { notPublicWork = false, skip = [] } = {}) {
  const held = new Set(town.institutions.map((i) => i.name));
  return ALL_CATALOG_NAMES.find((name) => {
    if (held.has(name) || skip.includes(name) || /slave/i.test(name)) return false;
    if (isCriminalInstitution({ name })) return false;
    const sizes = sizesFromTown(name, town.tier);
    const row = backingRowFor(name);
    if (!sizes || sizes.above !== above || !row || !(Number(row.weight) > 0)) return false;
    if (notPublicWork && Object.keys(row.shares || {}).join() === 'government') return false;
    return ![...held, ...skip].some((h) => institutionLadderEvicts(h, name) || institutionLadderEvicts(name, h));
  });
}
const add = (town, name) => applyTownChange(frozenSave(town), { kind: 'add-institution', name, keepApart: true });
const sum = (rows, k) => rows.reduce((n, r) => n + (Number(r[k]) || 0), 0);

describe('the seam of weight', () => {
  it('one size too big: the powers and incomes are those the rule returns for the town the add leaves, to 100, every part listed', () => {
    const name = pick(road, 1);
    expect(name).toBeTruthy();
    const r = add(road, name);
    expect(r.ok).toBe(true);
    const after = r.town.settlement;
    const rule = weighTown(simulatorsFigures(after)); // asked of the simulator's own figures for the roster, as the seam asks it
    expect(rule.institutions.find((x) => x.name === name)?.sizesAbove).toBe(1);
    expect(rule.institutions.find((x) => x.name === name)?.powerWeight).toBeGreaterThan(0);
    // the unity of each power's people is laid after the rule (unity.js): taken off, the figures are the rule's own
    expect(withoutUnity(after).powerStructure.factions.map((f) => [f.faction, f.power])).toEqual(rule.powers.map((p) => [p.faction, p.power]));
    expect(sum(after.powerStructure.factions, 'power')).toBe(100);
    expect(sum(after.economicState.incomeSources, 'percentage')).toBe(100);
    expect(after.powerStructure.factions.some((f) => f.own)).toBe(false); // one size: to the powers it backs, no power of its own
    expect(r.delta.some((l) => l.cause === 'weighed')).toBe(true);
    expect(unlistedDifferences(road, after, r.delta)).toEqual([]);
  });

  it('two sizes too big: a power of the institution\'s own, added and listed; the prosperity one step up from the town without it', () => {
    const name = pick(road, 2, { notPublicWork: true });
    expect(name).toBeTruthy();
    const r = add(road, name);
    expect(r.ok).toBe(true);
    const after = r.town.settlement;
    const own = after.powerStructure.factions.filter((f) => f.own);
    expect(own.map((f) => f.institution)).toEqual([name]);
    expect(r.delta).toContainEqual({ op: 'add', thing: { kind: 'power', name: own[0].faction }, cause: 'weighed' });
    expect(sum(after.powerStructure.factions, 'power')).toBe(100);
    const from = PROSPERITY_LABELS.indexOf(road.economicState.prosperity);
    expect(from).toBeGreaterThanOrEqual(0);
    expect(after.economicState.prosperity).toBe(PROSPERITY_LABELS[Math.min(from + 1, PROSPERITY_LABELS.length - 1)]);
    expect(unlistedDifferences(road, after, r.delta)).toEqual([]);
  });

  it('taken out again, every figure the rule laid goes back: no power of its own, the powers and incomes as the town had them', () => {
    const name = pick(road, 2, { notPublicWork: true });
    const added = add(road, name);
    const back = applyTownChange(frozenSave(added.town.settlement), { kind: 'remove-institution', name });
    expect(back.ok).toBe(true);
    const s = back.town.settlement;
    expect(s.powerStructure.factions.some((f) => f.own)).toBe(false);
    expect(s.powerStructure.factions.map((f) => [f.faction, f.power])).toEqual(road.powerStructure.factions.map((f) => [f.faction, f.power]));
    expect(s.economicState.prosperity).toEqual(road.economicState.prosperity);
    expect(s.economicState.incomeSources).toEqual(road.economicState.incomeSources);
  });

  it('a second add counts no weight twice: the first institution\'s weight is the rule\'s for the two, not laid on top of itself', () => {
    const one = pick(road, 2, { notPublicWork: true });
    const two = pick(road, 1, { skip: [one] });
    const first = add(road, one);
    const second = applyTownChange(frozenSave(first.town.settlement), { kind: 'add-institution', name: two, keepApart: true });
    expect(second.ok).toBe(true);
    const after = second.town.settlement;
    expect(after.powerStructure.factions.filter((f) => f.own).map((f) => f.institution)).toEqual([one]);
    const rule = weighTown({ ...after, powerStructure: { ...after.powerStructure, factions: road.powerStructure.factions } });
    expect(after.powerStructure.factions.find((f) => f.own)?.power).toBe(rule.powers.find((p) => p.own)?.power);
  });

  it('on a closed road an institution that needs the road works by half: its power of its own weighs less than on the open road', () => {
    // a house the closed road leaves half working (it needs a traded good the town does not supply)
    const skip = [];
    let name = pick(closed, 2, { notPublicWork: true });
    while (name && weighTown({ ...closed, institutions: [...closed.institutions, { name }] }).institutions.find((x) => x.name === name).working >= 1) {
      skip.push(name);
      name = pick(closed, 2, { notPublicWork: true, skip });
    }
    expect(name).toBeTruthy();
    const onRoad = weighTown({ ...closed, config: { ...closed.config, tradeRouteAccess: 'road' }, institutions: [...closed.institutions, { name }] });
    const off = add(closed, name);
    expect(off.ok).toBe(true);
    const row = weighTown(simulatorsFigures(off.town.settlement)).institutions.find((x) => x.name === name);
    const roadRow = onRoad.institutions.find((x) => x.name === name);
    expect(unlistedDifferences(closed, off.town.settlement, off.delta)).toEqual([]);
    expect(row.working).toBeLessThan(1);
    expect(row.powerWeight).toBeLessThan(roadRow.powerWeight);
    const ownOff = off.town.settlement.powerStructure.factions.find((f) => f.own);
    expect(ownOff?.institution).toBe(name);
    expect(ownOff.power).toBe(weighTown(simulatorsFigures(off.town.settlement)).powers.find((p) => p.own)?.power);
  });

  it('the warning lines: two too-big institutions are listed as not fitting, by their count; most of the power held by them is listed', () => {
    const one = pick(road, 2, { notPublicWork: true });
    const two = pick(road, 2, { notPublicWork: true, skip: [one] });
    const first = add(road, one);
    expect(first.left.some((l) => l.cause === 'not_fit')).toBe(false);
    const second = applyTownChange(frozenSave(first.town.settlement), { kind: 'add-institution', name: two, keepApart: true });
    expect(second.ok).toBe(true);
    expect(second.left).toContainEqual({ thing: { kind: 'part', name: 'institutions' }, cause: 'not_fit', where: '2' });
    const ownShare = sum(second.town.settlement.powerStructure.factions.filter((f) => f.own), 'power');
    expect(second.left.some((l) => l.cause === 'larger_hold_most')).toBe(ownShare > 50);
  });

  it('one seam a change: after two too-big adds, an absorbing add lists one not_fit line, with the final count, and no line twice', () => {
    const one = pick(road, 2, { notPublicWork: true });
    const two = pick(road, 2, { notPublicWork: true, skip: [one] });
    const a = add(road, one);
    const b = applyTownChange(frozenSave(a.town.settlement), { kind: 'add-institution', name: two, keepApart: true });
    const town = b.town.settlement;
    // an add that takes in a smaller form the town holds and the forge does not protect
    const big = ALL_CATALOG_NAMES.find((n) => !town.institutions.some((i) => i.name === n) && !/slave/i.test(n) && !isCriminalInstitution({ name: n })
      && institutionAbsorbs(town, n).takesIn.some((x) => !x.protected && town.institutions.some((i) => i.name === x.name)));
    expect(big).toBeTruthy();
    const r = applyTownChange(frozenSave(town), { kind: 'add-institution', name: big });
    expect(r.ok).toBe(true);
    expect(r.delta.some((l) => l.cause === 'absorbed')).toBe(true);
    const notFit = r.left.filter((l) => l.cause === 'not_fit');
    const final = weighTown(simulatorsFigures(r.town.settlement)).institutions.filter((x) => x.sizeWeight > 0 && !x.countedApart).length;
    expect(notFit).toEqual([{ thing: { kind: 'part', name: 'institutions' }, cause: 'not_fit', where: String(final) }]);
    const keys = r.delta.map((l) => [l.op, l.thing.kind, l.thing.name ?? l.thing.id ?? l.thing.label ?? l.thing.type, l.field, l.cause, l.where ?? ""].join(" "));
    expect(keys.filter((k, i) => keys.indexOf(k) !== i).join(' + ')).toBe('');
    expect(unlistedDifferences(town, r.town.settlement, r.delta).map((d) => `${d.op} ${d.at}`).join(' + ')).toBe('');
  });
});
