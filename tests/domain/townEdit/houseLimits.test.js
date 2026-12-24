/**
 * TOWN HOUSE 3: THE LIMIT ON QUARRELS AND THE UNFILLED SEAT TOLD (the chair's word of 01:24 UTC on 2026-12-19,
 * point 1). A quarrel the working cannot draw stays as the record holds it through every change; an add that leaves
 * the seat of government with no holder says so in `left`.
 */
import { describe, it, expect } from 'vitest';
import { takeUnits } from '../../../src/domain/townEdit/houseWorking.js';
import { sameJson } from '../../../src/kernel/sameJson.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { seatCandidatesOf } from '../../../src/domain/dossier/seatHolder.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';
import { TOWN_SPECS, frozenSave } from './townEditTowns.js';

const quarrel = (a, b, issue) => ({ parties: [a, b], issue, intensity: 1 });

describe('the limit on quarrels', () => {
  it('a quarrel neither working holds is never touched when the change moves another quarrel', () => {
    const kept = quarrel('Military Party', 'Free Elder Council', 'old');
    const moved = quarrel('Temple', 'Council', 'land');
    const stored = { conflicts: [kept, moved], powerStructure: { conflicts: [kept, moved] } };
    const first = { conflicts: [moved], powerStructure: { conflicts: [moved] } };
    const after = quarrel('Council', 'Temple', 'tithes');
    const second = { conflicts: [after], powerStructure: { conflicts: [after] } };
    const { parts, units } = takeUnits(stored, first, second);
    expect(parts.conflicts).toEqual([kept, after]);
    expect(parts.powerStructure.conflicts).toEqual([kept, after]);
    expect(units.map((u) => [u.path.join('.'), u.op])).toEqual([['powerStructure.conflicts', 'change'], ['conflicts', 'change']]);
  });

  it('a conflict its maker changed stays, though a power of it leaves; it goes for the reader\'s face, and where the crisis that raised that power ends', () => {
    const made = quarrel('Temple', 'Council', 'a jest that went too far');
    const rows = (...names) => names.map((faction) => ({ faction }));
    const record = (conflicts, factions, types = []) => ({ conflicts, powerStructure: { conflicts, factions }, config: { stressTypes: types } });
    const first = record([quarrel('Temple', 'Council', 'land')], rows('Temple', 'Council', 'Guild'), ['revolt']);
    const other = quarrel('Temple', 'Guild', 'tithes');
    const take = (factions, second) => takeUnits(record([made], factions, ['revolt']), first, second).parts.conflicts;
    const all = rows('Temple', 'Council', 'Guild');
    expect(take(all, record([quarrel('Council', 'Temple', 'tithes'), other], all, ['revolt']))).toEqual([other, made]);
    expect(take(all, record([other], rows('Temple', 'Guild'), ['revolt']))).toEqual([other, made]);
    expect(take(all.map((f) => (f.faction === 'Council' ? { ...f, hidden: true } : f)), record([other], rows('Temple', 'Guild'), ['revolt']))).toEqual([other]);
    expect(take(all, record([other], rows('Temple', 'Guild')))).toEqual([other]);
  });

  it('town-house-h0-sample-19: an add that moves the powers leaves the stored quarrel letter for letter, no line for it', () => {
    const s = generateSettlementPipeline({ settType: 'hamlet' }, null, { seed: 'town-house-h0-sample-19', customContent: {} });
    expect(s.conflicts.length).toBeGreaterThan(0);
    const save = frozenSave(s);
    const r = applyTownChange(save, { kind: 'add-institution', name: 'Periodic market' });
    expect(r.ok).toBe(true);
    expect(r.delta.some((l) => l.thing.kind === 'power')).toBe(true);
    const after = r.town.settlement;
    expect([after.conflicts, after.powerStructure.conflicts]).toEqual([s.conflicts, s.powerStructure.conflicts]);
    expect(r.delta.filter((l) => l.op === 'remove' && /conflicts/.test(`${l.thing.name}.${l.field ?? ''}`))).toEqual([]);
    expect(unlistedDifferences(save.settlement, after, r.delta)).toEqual([]);
  });
});

describe('the unfilled seat told', () => {
  // RE-AIMED BY THE JOIN (TOWN HOUSE 5, the plain merge of lane/town-people-2026-12-18 at 12cd8b0f; the town chair's
  // ruling of 04:54 UTC on 2026-12-19): the people's add now ranks a newcomer first in a governing power with no member
  // (A3, the twenty-third chair, 2026-12-18), so the add's own person holds the seat again and seat_empty is not listed.
  // houseAdd.js's seat_empty line stands for an add that makes no person (STATE: whether the fourteen towns reach it).
  it('thorp/plains/road (amend-m2-0): the add that moves the seat leaves it held by the person the add made, seat_empty not listed', () => {
    const spec = TOWN_SPECS.find((t) => t.seed === 'amend-m2-0');
    const s = generateSettlementPipeline(spec.config, null, { seed: spec.seed, customContent: {} });
    expect(seatCandidatesOf(s)[0]?.id).toBeTruthy();
    const r = applyTownChange(frozenSave(s), { kind: 'add-institution', name: 'Head-of-household consensus' });
    expect(r.ok).toBe(true);
    const added = r.delta.filter((l) => l.op === 'add' && l.thing.kind === 'person').map((l) => l.thing.id);
    expect(added).toHaveLength(1);
    expect(seatCandidatesOf(r.town.settlement)[0]?.id ?? null).toBe(added[0]);
    expect(r.left.filter((l) => l.cause === 'seat_empty')).toEqual([]);
    expect(sameJson(r.town.settlement.institutions.slice(0, -1), s.institutions)).toBe(true);
  });
});
