/** @vitest-environment jsdom */
/**
 * editKitUnmarked.test.jsx (security, by guarantee; EDIT KIT 3, the chair's ruling of 23:49 UTC on 2026-12-18, point 2): A
 * MEMBER'S ENTRY THAT HIDES THE PERSON IS A HIDE ON EVERY ROW, marked by the veil or not. When a town's people or history are
 * regenerated, what the maker hid stays hidden, and what the maker showed or wrote passes to no other thing; and the kit reads
 * a person's card eye on every row.
 */
import { describe, it, expect } from 'vitest';
import { carryVeilAcrossRegeneration } from '../../src/domain/display/veilRegeneration.js';
import { regenerationHandReport } from '../../src/domain/editKit/regenerationReport.js';
import { closedCardAddresses, kitHiddenAddresses, secretEyeState } from '../../src/components/editKit/editKitState.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';

const person = (id, name, extra = {}) => ({ id, name, role: 'smith', secret: `the secret of ${name}`, ...extra });
const before = { npcs: [person('a', 'Ada'), person('k', 'Kell'), person('c', 'Cass')] };
const after = { npcs: [person('a', 'Anselm'), person('x', 'Kell'), person('c', 'Cass')] };
const report = { preserved: [{ fromId: 'k', id: 'x' }, { fromId: 'c', id: 'c' }] };

describe('(a) the carry carries a member\'s hide on a row the veil never marked', () => {
  it('the moved keeper is hidden at the new key, the old key keeps it, the row stays unmarked', () => {
    const o = { k: { revealDm: false }, x: { allowImport: true }, c: { allowImport: false } };
    const out = carryVeilAcrossRegeneration(o, before, after, report);
    expect(out).toEqual({ k: { revealDm: false }, x: { allowImport: true, revealDm: false }, c: { allowImport: false } });
    expect(out.$veil).toBeUndefined();
  });
  it('the public page of every other person is equal letter for letter before and after', () => {
    const o = { k: { revealDm: false }, c: { revealDm: true } };
    const out = carryVeilAcrossRegeneration(o, before, after, report);
    const page = (ov) => Object.fromEntries(toPublicSafe(after, { memberOverrides: ov }).npcs.map((n) => [n.id, JSON.stringify(n)]));
    const was = page(o); const now = page(out);
    for (const id of ['a', 'c', 'k']) expect(now[id], id).toBe(was[id]);
    expect(Object.keys(now).sort()).toEqual(['a', 'c', 'x']);
  });
  it('the report\'s list (i) names the person now under the old key\'s hide', () => {
    const o = { k: { revealDm: false } };
    const before2 = { npcs: [person('k', 'Kell')] };
    const after2 = { npcs: [person('k', 'Corin'), person('x', 'Kell')] };
    const rep = { preserved: [{ fromId: 'k', id: 'x' }] };
    const out = carryVeilAcrossRegeneration(o, before2, after2, rep);
    expect(regenerationHandReport({ section: 'npcs', before: before2, after: after2, overridesBefore: o, overridesAfter: out, edits: [], report: rep }).hidden)
      .toEqual([{ kind: 'npc', name: 'Corin' }]);
  });
  it('(c) a showing on such a row: the old true taken out, nothing added, and the report says it', () => {
    const o = { a: { revealDm: true } };
    const out = carryVeilAcrossRegeneration(o, before, after, report);
    expect(out).toEqual({});
    expect(regenerationHandReport({ section: 'npcs', before, after, overridesBefore: o, overridesAfter: out, edits: [], report }).showingsTaken)
      .toEqual([{ name: 'Ada' }]);
  });
});

describe('(b) the kit reads a person\'s card eye on every row', () => {
  const o = { k: { revealDm: false } };
  it('closed where the member\'s entry hides the person, marked row or not', () => {
    expect(closedCardAddresses(o).has('card:npc:k')).toBe(true);
    expect(kitHiddenAddresses(o).has('card:npc:k')).toBe(true);
    expect(closedCardAddresses({ k: { revealDm: true } }).size).toBe(0);
  });
  it('the secret\'s own eye is inert under it, as under any closed card', () => {
    expect(secretEyeState({ overrides: o, address: 'field:npc:k:secret', hideAll: false, way: 'public' })).toEqual({ closed: true, inert: true, why: 'card' });
  });
});
