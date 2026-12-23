/**
 * AN OCCUPATION ADDED BY HAND BRINGS ITS OFFICER (SAMPLE CURES S12, 2026-12-23): as a forged one has somebody of the Occupiers in the seat, with
 * the seat's title; where a person of the place already stands first among them, nobody new comes. With the occupation the officer leaves.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';

const copy = (x) => JSON.parse(JSON.stringify(x));
const forge = (settType, seed, crises) => copy(generateSettlementPipeline({
  ...birthConfig({ settType, selectedStressesRandom: false, selectedStresses: crises }), _seatLawVersion: 3,
}, null, { seed, customContent: {} }));
const change = (settlement, what) => { const done = applyTownChange({ id: 'r', name: settlement.name, settlement: copy(settlement) }, what); expect(done.ok, done.code).toBe(true); return { ...done, s: copy(done.town.settlement) }; };
const heads = (s) => s.npcs.filter((n) => (n.memberships || []).some((m) => m.power === 'The Occupiers' && m.rank === 1));
beforeAll(loadGenerationLawPayloads);

describe.each(['thorp', 'hamlet', 'village', 'town'])('a %s occupied by hand', (size) => {
  test.each(['officer-a', 'officer-b', 'officer-c'])('%s: one person holds the seat for the Occupiers, as in a forged one', (seed) => {
    expect(heads(forge(size, seed, ['occupied']))).toHaveLength(1);
    const before = forge(size, seed, []);
    const { s, delta, left } = change(before, { kind: 'add-crisis', type: 'occupied' });
    expect(s.powerStructure.governingName).toBe('The Occupiers');
    expect(heads(s)).toHaveLength(1);
    const came = s.npcs.filter((n) => !before.npcs.some((o) => o.id === n.id) && n.institution?.key === 'The Occupiers');
    if (came.length) {
      expect(came.map((n) => n.id)).toEqual(heads(s).map((n) => n.id));
      expect(came[0].institution).toMatchObject({ kind: 'power', title: `the ${s.powerStructure.seat.title.toLowerCase()}`, veiled: false });
      expect(delta).toContainEqual({ op: 'add', thing: { kind: 'person', id: came[0].id }, cause: 'raised_by_crisis' });
    }
    expect(left.filter((l) => l.cause === 'seat_empty')).toEqual([]);
    const after = change(s, { kind: 'remove-crisis', type: 'occupied' }).s;
    expect(after.npcs.map((n) => n.id).sort()).toEqual(before.npcs.map((n) => n.id).sort());
    expect(after.powerStructure.governingName).not.toBe('The Occupiers');
  });
});
