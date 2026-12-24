/**
 * THE SEAM OF WEIGHT ON THE OTHER KINDS (TOWN SECOND 1; the chair's ruling of 05:25 UTC on 2026-12-20, point 2 (c)). The
 * simulator's pass of weight is left out of the working only where the seam weighs afterwards (the institution kinds). For
 * every other kind that works the town (a crisis, an export, an import) and for a new person, on a town that already holds
 * a power of an institution's own: after the change, the record's powers, incomes and prosperity are the rule asked ONCE of
 * the town the change leaves, the seam's way (the seam, laid on the result, changes none of them).
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { weightSeam } from '../../../src/domain/townEdit/weightSeam.js';
import { sizesFromTown } from '../../../src/domain/townEdit/weightSizes.js';
import { crisisChoices } from '../../../src/domain/townEdit/crisisChoices.js';
import { goodChoices } from '../../../src/domain/townEdit/goodFit.js';
import { importChoices } from '../../../src/domain/townEdit/houseGoods.js';
import { importFit } from '../../../src/domain/townEdit/importFit.js';
import { addablePersonRoles } from '../../../src/domain/townEdit/addPerson.js';
import { backingRowFor } from '../../../src/data/institutionBacking.js';
import { institutionLadderEvicts } from '../../../src/data/institutionLadders.js';
import { ALL_CATALOG_NAMES } from '../../../src/domain/institutions/institutionCategory.js';
import { isCriminalInstitution } from '../../../src/domain/people/cardVeil.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { frozenSave } from './townEditTowns.js';
import { withoutUnity } from '../../../src/generators/people/unity.js';

/** A catalogue institution two sizes too big, with political weight, not a public work, in no ladder with the town's. */
function heavyFor(town) {
  const held = new Set(town.institutions.map((i) => i.name));
  return ALL_CATALOG_NAMES.find((name) => {
    if (held.has(name) || /slave/i.test(name) || isCriminalInstitution({ name })) return false;
    const sizes = sizesFromTown(name, town.tier);
    const row = backingRowFor(name);
    if (!sizes || sizes.above !== 2 || !row || !(Number(row.weight) > 0)) return false;
    if (Object.keys(row.shares || {}).join() === 'government') return false;
    return ![...held].some((h) => institutionLadderEvicts(h, name) || institutionLadderEvicts(name, h));
  });
}
let town;
beforeAll(() => {
  const road = generateSettlementPipeline({ settType: 'village', terrainOverride: 'plains', tradeRouteAccess: 'road', culture: 'germanic', monsterThreat: 'moderate' },
    null, { seed: 'weight-seam-1', customContent: {} });
  const r = applyTownChange(frozenSave(road), { kind: 'add-institution', name: heavyFor(road), keepApart: true });
  town = r.town.settlement;
}, 600_000);

/** The powers, incomes and prosperity of a record. RE-AIMED 2026-12-24 (RANKS D): the unity of its people is laid on a power's figure after the
 *  weight, so the rule of weight is read on the figures under it, on both sides. */
const figures = (record, s = withoutUnity(record)) => JSON.stringify([s.powerStructure.factions.map((f) => [f.faction, f.power, !!f.own]), s.economicState.incomeSources.map((l) => [l.source, l.percentage]), s.economicState.prosperity]);
/** The seam laid on a copy of the result: what the rule asked once, the seam's way, would leave. */
const seamOnce = (s) => figures(weightSeam({ ok: true, settlement: structuredClone(withoutUnity(s)), delta: [], left: [] }).settlement);

describe('the seam of weight on the other kinds: the rule once, on a town holding a power of its own', () => {
  it('the town measured holds a power of an institution\'s own, and stands as the rule once leaves it', () => {
    expect(town.powerStructure.factions.some((f) => f.own)).toBe(true);
    expect(figures(town)).toBe(seamOnce(town));
  });
  it('a crisis added', () => {
    const c = crisisChoices(town).rows.find((x) => x.fit.fits);
    expect(c).toBeTruthy();
    const r = applyTownChange(frozenSave(town), { kind: 'add-crisis', type: c.type });
    expect(r.ok).toBe(true);
    expect(figures(r.town.settlement)).toBe(seamOnce(r.town.settlement));
  });
  it('an export added', () => {
    const g = goodChoices(town).groups.flatMap((x) => x.rows).find((x) => x.fit.fits);
    expect(g).toBeTruthy();
    const r = applyTownChange(frozenSave(town), { kind: 'add-export', label: g.label });
    expect(r.ok).toBe(true);
    expect(figures(r.town.settlement)).toBe(seamOnce(r.town.settlement));
  });
  it('an import added', () => {
    const label = importChoices().find((l) => importFit(town, l).fits);
    expect(label).toBeTruthy();
    const r = applyTownChange(frozenSave(town), { kind: 'add-import', label });
    expect(r.ok).toBe(true);
    expect(figures(r.town.settlement)).toBe(seamOnce(r.town.settlement));
  });
  it('a new person added', () => {
    const role = addablePersonRoles()[0];
    const r = applyTownChange(frozenSave(town), { kind: 'add-person', role, institution: null });
    expect(r.ok).toBe(true);
    expect(figures(r.town.settlement)).toBe(seamOnce(r.town.settlement));
  });
});
