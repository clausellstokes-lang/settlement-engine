/**
 * tests/store/townEditSession.test.js: THE WORKING COPY of a town edit (TOWN PEOPLE, unit P2).
 *
 * Proved through the store's own settlement slice (its writer `updateSavedSettlement` and the allow list it
 * holds) and the library's durable writer `persistSaveUpdate`, with the save service mocked at its edge.
 * The working copy is written against the door alone: the first block hands it a kind it has never heard
 * of through the door's own seam for cases (`runTownChange` with a table of kinds handed in); the last
 * block runs the real door, loaded at the first change, with the people's removal on a forged thorp.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

vi.mock('../../src/lib/saves.js', () => ({
  saves: { update: vi.fn(() => Promise.resolve('save-1')), isConfigured: false },
}));

import { saves } from '../../src/lib/saves.js';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { SAVED_SETTLEMENT_PATCH_KEYS } from '../../src/store/settlementSliceHelpers.js';
import { partializeStoreState } from '../../src/store/persistProjection.js';
import {
  applyTownEditChange, beginTownEdit, cancelTownEdit, saveTownEdit, selectTownEdit, selectTownEditOpen,
  stepBackTownEdit, TOWN_EDIT_KEY,
} from '../../src/store/townEditSession.js';
import { kindsByWord, runTownChange } from '../../src/domain/townEdit/door.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

/** A kind the working copy has never heard of: it paints a sign on the town and lists it. */
const PAINT_SIGN = {
  kind: 'paint-sign',
  /** @param {any} settlement @param {any} change */
  apply(settlement, change) {
    if (typeof change.words !== 'string') return { ok: false, code: 'no_words' };
    settlement.signs = [...(settlement.signs || []), change.words];
    return {
      ok: true,
      settlement,
      delta: [{ op: 'change', thing: { kind: 'part', name: 'signs' }, cause: 'sign_painted' }],
      left: change.leave ? [{ thing: { kind: 'person', id: change.leave }, cause: 'makers_words_on_removed', where: 'notes' }] : [],
    };
  },
};
const paintDoor = (/** @type {unknown} */ save, /** @type {unknown} */ change) => runTownChange(kindsByWord({ PAINT_SIGN }), save, change);

function makeStore(rows, extra = {}) {
  const store = create(immer((set, get) => ({ ...createSettlementSlice(set, get), savedSettlements: rows, ...extra })));
  return { store, get: store.getState, set: store.setState };
}

const TOWN = () => ({ name: 'Ashford', npcs: [{ id: 'npc_1', name: 'Wynn' }], seed: 's' });
const ROW = (over = {}) => ({ id: 'save-1', name: 'Ashford', timestamp: '2026-12-18T10:00:00.000Z', settlement: TOWN(), gallery_member_overrides: { npc_1: { hidden: true } }, ...over });

beforeEach(() => {
  vi.mocked(saves.update).mockReset();
  vi.mocked(saves.update).mockImplementation(() => Promise.resolve('save-1'));
});

describe('the working copy: begin, one change at a time, step back, cancel', () => {
  it('begins on a saved town; the store shows it open; it is never in browser storage', () => {
    const { get, set } = makeStore([ROW()]);
    expect(selectTownEditOpen(get())).toBe(false);
    expect(beginTownEdit(get, set, 'save-1')).toEqual({ ok: true });
    expect(selectTownEditOpen(get())).toBe(true);
    expect(selectTownEdit(get())).toMatchObject({ saveId: 'save-1', count: 0, inFlight: false });
    expect(selectTownEdit(get()).town).toBe(get().savedSettlements[0]);
    const persisted = partializeStoreState(get());
    expect(Object.keys(persisted)).toContain('config');
    expect(Object.keys(persisted)).not.toContain(TOWN_EDIT_KEY); // anchored: the same keys are found to hold "config" on the line above
    expect(JSON.stringify(persisted)).not.toContain('"steps"'); // anchored: the same record is found to hold "config" above
  });

  it('one town edit at a time; an unknown row, a frozen row and a canon row are refused', () => {
    const frozen = ROW({ id: 'save-2', settlement: null, accessState: 'inactive' });
    const canon = ROW({ id: 'save-3', campaignState: { phase: 'canon' } });
    const { get, set } = makeStore([ROW(), frozen, canon]);
    expect(beginTownEdit(get, set, 'nope')).toEqual({ ok: false, code: 'no_save' });
    expect(beginTownEdit(get, set, 'save-2')).toEqual({ ok: false, code: 'no_settlement' });
    expect(beginTownEdit(get, set, 'save-3')).toEqual({ ok: false, code: 'canon_locked' });
    expect(selectTownEditOpen(get())).toBe(false);
    expect(beginTownEdit(get, set, 'save-1')).toEqual({ ok: true });
    expect(beginTownEdit(get, set, 'save-1')).toEqual({ ok: false, code: 'edit_open' });
  });

  it('carries a kind it has never heard of through the door, one step at a time, and steps back down to the saved town', async () => {
    const { get, set } = makeStore([ROW()]);
    const saved = get().savedSettlements[0];
    beginTownEdit(get, set, 'save-1');
    const first = await applyTownEditChange(get, set, { kind: 'paint-sign', words: 'Inn' }, { door: paintDoor });
    expect(first).toMatchObject({ ok: true, count: 1, delta: [{ op: 'change', cause: 'sign_painted' }] });
    await applyTownEditChange(get, set, { kind: 'paint-sign', words: 'Mill' }, { door: paintDoor });
    expect(selectTownEdit(get()).town.settlement.signs).toEqual(['Inn', 'Mill']);
    expect(selectTownEdit(get()).count).toBe(2);
    // the door's own refusals and the kind's are handed through; the copy does not move
    expect(await applyTownEditChange(get, set, { kind: 'paint-sign' }, { door: paintDoor })).toEqual({ ok: false, code: 'no_words' });
    expect(await applyTownEditChange(get, set, { kind: 'never-built' }, { door: paintDoor })).toEqual({ ok: false, code: 'unknown_kind' });
    expect(selectTownEdit(get()).count).toBe(2);
    expect(stepBackTownEdit(get, set)).toEqual({ ok: true, count: 1 });
    expect(selectTownEdit(get()).town.settlement.signs).toEqual(['Inn']);
    expect(stepBackTownEdit(get, set)).toEqual({ ok: true, count: 0 });
    expect(selectTownEdit(get()).town).toBe(saved);
    expect(stepBackTownEdit(get, set)).toEqual({ ok: false, code: 'no_step' });
    // the saved town was never changed
    expect(get().savedSettlements[0]).toBe(saved);
    expect(saved.settlement.signs).toBeUndefined();
  });

  it('a second change while one is worked is refused', async () => {
    const { get, set } = makeStore([ROW()]);
    beginTownEdit(get, set, 'save-1');
    let release = () => {};
    const slowDoor = async (/** @type {unknown} */ save, /** @type {unknown} */ change) => { await new Promise((r) => { release = () => r(undefined); }); return paintDoor(save, change); };
    // a door that is still loading: the first change holds the copy
    const pending = applyTownEditChange(get, set, { kind: 'paint-sign', words: 'Inn' }, { door: (s, c) => slowDoor(s, c) });
    expect(selectTownEdit(get()).inFlight).toBe(true);
    expect(await applyTownEditChange(get, set, { kind: 'paint-sign', words: 'Mill' }, { door: paintDoor })).toEqual({ ok: false, code: 'change_in_flight' });
    release();
    await pending;
    expect(selectTownEdit(get()).inFlight).toBe(false);
  });

  it('"Cancel" throws the copy away and writes nothing', async () => {
    const { get, set } = makeStore([ROW()]);
    const saved = get().savedSettlements[0];
    beginTownEdit(get, set, 'save-1');
    await applyTownEditChange(get, set, { kind: 'paint-sign', words: 'Inn' }, { door: paintDoor });
    expect(cancelTownEdit(get, set)).toEqual({ ok: true });
    expect(selectTownEditOpen(get())).toBe(false);
    expect(get().savedSettlements[0]).toBe(saved);
    expect(saves.update).not.toHaveBeenCalled();
    expect(cancelTownEdit(get, set)).toEqual({ ok: false, code: 'no_edit' });
  });
});

describe('"Save": one write through the library\'s writer, only while the saved town is still that one', () => {
  it('writes the town once, by keys the writer\'s allow list holds, and the hides not at all', async () => {
    const { get, set } = makeStore([ROW()]);
    beginTownEdit(get, set, 'save-1');
    await applyTownEditChange(get, set, { kind: 'paint-sign', words: 'Inn', leave: 'npc_9' }, { door: paintDoor });
    await applyTownEditChange(get, set, { kind: 'paint-sign', words: 'Mill', leave: 'npc_9' }, { door: paintDoor });
    const result = await saveTownEdit(get, set);
    expect(result).toEqual({ ok: true, written: true, left: [{ thing: { kind: 'person', id: 'npc_9' }, cause: 'makers_words_on_removed', where: 'notes' }] });
    expect(saves.update).toHaveBeenCalledTimes(1);
    const [id, payload] = vi.mocked(saves.update).mock.calls[0];
    expect(id).toBe('save-1');
    expect(Object.keys(payload)).toEqual(['settlement']);
    expect(payload.settlement.signs).toEqual(['Inn', 'Mill']);
    const row = get().savedSettlements[0];
    expect(row.settlement.signs).toEqual(['Inn', 'Mill']);
    expect(row.timestamp).not.toBe('2026-12-18T10:00:00.000Z');
    expect(row.gallery_member_overrides).toEqual({ npc_1: { hidden: true } });
    expect(['settlement', 'timestamp'].every((key) => SAVED_SETTLEMENT_PATCH_KEYS.includes(key))).toBe(true);
    expect(selectTownEditOpen(get())).toBe(false);
  });

  it('where the town is the one open in the dossier, the live record follows; another open town is not touched', async () => {
    const live = TOWN();
    const { get, set } = makeStore([ROW(), ROW({ id: 'save-2' })], { activeSaveId: 'save-1', settlement: live });
    beginTownEdit(get, set, 'save-1');
    await applyTownEditChange(get, set, { kind: 'paint-sign', words: 'Inn' }, { door: paintDoor });
    await saveTownEdit(get, set);
    expect(get().settlement.signs).toEqual(['Inn']);
    const other = makeStore([ROW(), ROW({ id: 'save-2' })], { activeSaveId: 'save-2', settlement: live });
    beginTownEdit(other.get, other.set, 'save-1');
    await applyTownEditChange(other.get, other.set, { kind: 'paint-sign', words: 'Inn' }, { door: paintDoor });
    await saveTownEdit(other.get, other.set);
    expect(other.get().settlement).toBe(live);
  });

  it('with no change taken, nothing is written and the edit closes', async () => {
    const { get, set } = makeStore([ROW()]);
    beginTownEdit(get, set, 'save-1');
    expect(await saveTownEdit(get, set)).toEqual({ ok: true, written: false, left: [] });
    expect(saves.update).not.toHaveBeenCalled();
    expect(selectTownEditOpen(get())).toBe(false);
  });

  it('THE SAVED TOWN MOVED UNDERNEATH: by its timestamp, by its record alone, or gone: nothing written, the copy kept', async () => {
    for (const move of [
      (/** @type {any} */ draft) => { draft.savedSettlements[0].timestamp = '2026-12-18T11:00:00.000Z'; },
      (/** @type {any} */ draft) => { draft.savedSettlements[0].settlement.name = 'Ashby'; },
      (/** @type {any} */ draft) => { draft.savedSettlements = []; },
    ]) {
      const { get, set } = makeStore([ROW()]);
      beginTownEdit(get, set, 'save-1');
      await applyTownEditChange(get, set, { kind: 'paint-sign', words: 'Inn' }, { door: paintDoor });
      set(move);
      const before = get().savedSettlements;
      expect(await saveTownEdit(get, set)).toEqual({ ok: false, code: 'saved_town_moved' });
      expect(saves.update).not.toHaveBeenCalled();
      expect(get().savedSettlements).toBe(before);
      expect(selectTownEdit(get())).toMatchObject({ count: 1 });
      expect(selectTownEdit(get()).town.settlement.signs).toEqual(['Inn']);
    }
  });

  it('a row read again with the same timestamp and the same record is still the saved town', async () => {
    const { get, set } = makeStore([ROW()]);
    beginTownEdit(get, set, 'save-1');
    await applyTownEditChange(get, set, { kind: 'paint-sign', words: 'Inn' }, { door: paintDoor });
    set((/** @type {any} */ draft) => { draft.savedSettlements = [ROW()]; });
    expect(await saveTownEdit(get, set)).toMatchObject({ ok: true, written: true });
  });

  it('a failed write keeps the working copy, and "Save" can be pressed again', async () => {
    const { get, set } = makeStore([ROW()]);
    beginTownEdit(get, set, 'save-1');
    await applyTownEditChange(get, set, { kind: 'paint-sign', words: 'Inn' }, { door: paintDoor });
    vi.mocked(saves.update).mockImplementationOnce(() => Promise.reject(new Error('offline')));
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(await saveTownEdit(get, set)).toEqual({ ok: false, code: 'save_failed' });
    warn.mockRestore();
    expect(selectTownEdit(get())).toMatchObject({ count: 1, inFlight: false });
    expect(await saveTownEdit(get, set)).toMatchObject({ ok: true, written: true });
    expect(saves.update).toHaveBeenCalledTimes(2);
  });
});

describe('the real door, loaded at the first change', () => {
  it('removes a person of a forged thorp through the door; the saved town is written once', async () => {
    const settlement = generateSettlementPipeline(
      { settType: 'thorp', terrainOverride: 'plains', tradeRouteAccess: 'road', culture: 'germanic', monsterThreat: 'moderate' },
      null, { seed: 'amend-m2-0', customContent: {} },
    );
    const { get, set } = makeStore([ROW({ settlement })]);
    beginTownEdit(get, set, 'save-1');
    const id = settlement.npcs[settlement.npcs.length - 1].id;
    const result = await applyTownEditChange(get, set, { kind: 'remove-person', id });
    expect(result).toMatchObject({ ok: true, count: 1 });
    expect(selectTownEdit(get()).town.settlement.npcs.some((/** @type {any} */ p) => p.id === id)).toBe(false);
    expect(get().savedSettlements[0].settlement.npcs.some((/** @type {any} */ p) => p.id === id)).toBe(true);
    expect(await saveTownEdit(get, set)).toMatchObject({ ok: true, written: true });
    expect(get().savedSettlements[0].settlement.npcs.some((/** @type {any} */ p) => p.id === id)).toBe(false);
    expect(saves.update).toHaveBeenCalledTimes(1);
  }, 60_000);
});
