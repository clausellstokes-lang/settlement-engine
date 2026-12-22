/**
 * The removal's held lines: the cure, the town editor's side (TOWN PAGES 3; the twenty-third chair's word of 10:17 UTC on
 * 2026-12-19).
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { frozenSave } from './townEditTowns.js';

let town;
beforeAll(() => {
  town = generateSettlementPipeline({ settType: 'town', terrainOverride: 'riverside', tradeRouteAccess: 'road', culture: 'germanic', monsterThreat: 'moderate' },
    null, { seed: 'removal-held-1', customContent: {} });
}, 600_000);

const without = (s) => { const { goneInstitutions: _gone, ...rest } = s; return rest; };
/** The roster's names held once, last first. */
const once = (s) => s.institutions.map((i) => i.name).filter((n, _i, all) => all.filter((x) => x === n).length === 1).reverse();
const remove = (s, name) => applyTownChange(frozenSave(s), { kind: 'remove-institution', name });

describe('the removal\'s held lines: the cure, the town editor\'s side', () => {
  it('after a removal the list holds the institution\'s record exactly as it stood, and nothing else changes beyond the removal', () => {
    expect(town.goneInstitutions).toBeUndefined();
    const name = once(town)[0];
    const stood = structuredClone(town.institutions.find((i) => i.name === name));
    const r = remove(town, name);
    expect(r.ok).toBe(true);
    const after = r.town.settlement;
    expect(after.goneInstitutions).toEqual([stood]);
    expect([name, after.institutions.filter((i) => i.name === name).length, town.institutions.filter((i) => i.name === name).length]).toEqual([name, 0, 1]);
    // the removal's own lines cover every other difference; the list is the one more, listed by its own line
    const line = { op: 'change', thing: { kind: 'part', name: 'goneInstitutions' }, cause: 'institution_removed' };
    expect(r.delta).toContainEqual(line);
    expect(unlistedDifferences(town, after, r.delta)).toEqual([]);
    expect(unlistedDifferences(town, without(after), r.delta.filter((l) => l.thing.name !== 'goneInstitutions'))).toEqual([]);
    expect(r.left.some((l) => l.thing?.name === 'goneInstitutions')).toBe(false);
    expect(JSON.stringify(r.left)).not.toContain('goneInstitutions'); // anchored: the delta is found to carry the same key above, so the name is the real one; an empty left is a pass
  });

  it('a second removal appends, the first entry kept as it was', () => {
    const [a, b] = once(town);
    const first = remove(town, a);
    const recordA = structuredClone(town.institutions.find((i) => i.name === a));
    const stoodB = structuredClone(first.town.settlement.institutions.find((i) => i.name === b));
    const second = remove(first.town.settlement, b);
    expect(second.ok).toBe(true);
    expect(second.town.settlement.goneInstitutions).toEqual([recordA, stoodB]);
  });
});
