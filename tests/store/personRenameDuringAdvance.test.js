/**
 * tests/store/personRenameDuringAdvance.test.js — POINT 124d, K12: A PERSON's RENAME THAT MEETS AN ADVANCE's WRITE.
 *
 * `renameNpcImpl` awaits the cascade module (the first-paint seam) between reading the old name and writing the rename, so
 * a write that lands in that gap (an advance writing the open town's record) is met inside the producer. READER 124c named it
 * NOT CHECKED. The rule (`settlementRenameHelpers.js :: renameNpcImpl`, re-read inside the producer):
 *   (a) the record the write left still holds the person at the index: the rename lands on THAT record, its generated
 *       sentences (K12, the town's rule, OWNER-ANSWERS-2026-11-30.md) moved with the keys, the shields taken from it;
 *   (b) the write moved the roster under the index: the rename REFUSES, nothing moves, and the AI copy is not touched;
 *   (c) the DM's words on the written record stay as typed, as on any other record.
 */
import { describe, expect, it, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { renameNpcImpl } from '../../src/store/settlementRenameHelpers.js';
import { applyUserEdit } from '../../src/domain/userEdits.js';

const OLD = 'Aldis Vane';
const NEW = 'Wren Ashdown';
/** a town as an advance might write it: a fresh object, a sentence the advance wrote naming the person @param {string} [first] */
const written = (first = OLD) => ({
  name: 'Bramblewatch',
  npcs: [{ id: 'npc.1', name: first, goal: { short: `Outlast every rival of ${first}` } }, { id: 'npc.2', name: 'Mira Solt' }],
  relationships: [{ npc1Name: first, npc2Name: 'Mira Solt', description: `${first} owes Mira Solt.` }],
  pressureSentence: `${first} holds the granary keys after the long winter.`,
});

function storeOf() {
  const applyCosmeticRename = vi.fn();
  const persistActiveSaveEdit = vi.fn();
  const store = create(immer(() => ({
    phase: 'draft', activeSaveId: 'save-1', applyCosmeticRename, persistActiveSaveEdit,
    settlement: { name: 'Bramblewatch', npcs: [{ id: 'npc.1', name: OLD }, { id: 'npc.2', name: 'Mira Solt' }], relationships: [], pressureSentence: `${OLD} holds the granary keys.` },
  })));
  return { store, applyCosmeticRename, persistActiveSaveEdit };
}

describe('K12: a person\'s rename that meets an advance\'s write in its await', () => {
  it('(a) the written record still holds the person: the rename lands on it, its sentences moved, in one act', async () => {
    const { store, applyCosmeticRename } = storeOf();
    const pending = renameNpcImpl(store.getState, store.setState, 0, NEW);
    store.setState((s) => { s.settlement = written(); }); // the advance's write, inside the rename's await
    expect(await pending).toBe(true);
    const s = /** @type {any} */ (store.getState().settlement);
    expect(s.npcs[0].name).toBe(NEW);
    expect(s.relationships[0].npc1Name).toBe(NEW);
    expect(s.npcs[0].goal.short).toBe(`Outlast every rival of ${NEW}`);
    expect(s.relationships[0].description).toBe(`${NEW} owes Mira Solt.`);
    expect(s.pressureSentence, 'the advance\'s own sentence, on the record it wrote').toBe(`${NEW} holds the granary keys after the long winter.`);
    expect(JSON.stringify(s).includes(OLD), 'no old name left on the written record').toBe(false);
    expect(applyCosmeticRename).toHaveBeenCalledWith({ saveId: 'save-1', oldName: OLD, newName: NEW, kind: 'person', selfId: 'npc.1' }); // FINAL 6 (8): the card's id rides along (twins renamed apart)
  });
  it('(b) the write moved the roster under the index: the rename refuses and nothing moves', async () => {
    const { store, applyCosmeticRename, persistActiveSaveEdit } = storeOf();
    const pending = renameNpcImpl(store.getState, store.setState, 0, NEW);
    store.setState((s) => { s.settlement = written('Bex Harrow'); });
    const before = JSON.stringify(store.getState().settlement);
    expect(await pending).toBe(false);
    expect(JSON.stringify(store.getState().settlement)).toBe(before);
    expect(applyCosmeticRename).not.toHaveBeenCalled();
    expect(persistActiveSaveEdit).not.toHaveBeenCalled();
  });
  it('(c) the DM\'s words on the written record stay as typed; the engine\'s original follows', async () => {
    const { store } = storeOf();
    const pending = renameNpcImpl(store.getState, store.setState, 0, NEW);
    store.setState((s) => { const rec = written(); applyUserEdit(rec, 'pressureSentence', `${OLD} is the DM's.`); s.settlement = rec; });
    expect(await pending).toBe(true);
    const s = /** @type {any} */ (store.getState().settlement);
    expect(s.pressureSentence).toBe(`${OLD} is the DM's.`);
    expect(s._userEdits.pressureSentence.value).toBe(`${OLD} is the DM's.`);
    expect(s._userEdits.pressureSentence.originalValue).toBe(`${NEW} holds the granary keys after the long winter.`);
    expect(s.relationships[0].description).toBe(`${NEW} owes Mira Solt.`);
  });
});
