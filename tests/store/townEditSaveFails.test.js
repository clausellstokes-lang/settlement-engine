/**
 * tests/store/townEditSaveFails.test.js: A SAVE WHOSE WRITE FAILS LEAVES NOTHING OF IT BEHIND (RENAME 1, label S2). Through the
 * store's own settlement slice and the real outbox, the save service mocked at its edge as a signed-in maker's: after a failed
 * write the library's row is as it stood, no write of this town waits to land later, the working copy is kept, Cancel throws
 * it away, and Save can be pressed again.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

vi.mock('../../src/lib/saves.js', () => ({
  saves: { update: vi.fn(() => Promise.resolve('save-1')), isConfigured: true },
}));

import { saves } from '../../src/lib/saves.js';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { applyTownEditChange, beginTownEdit, cancelTownEdit, saveTownEdit, selectTownEdit } from '../../src/store/townEditSession.js';
import { kindsByWord, runTownChange } from '../../src/domain/townEdit/door.js';
import { OP_KIND_BARRIER, activateOutboxOwner, peekOps, resetOutbox, setOutboxClock, setOutboxScheduler } from '../../src/store/outbox.js';
import { retryOutboxPersist, saveWriteWaiting } from '../../src/store/campaignSliceShared.js';

const PAINT_SIGN = {
  kind: 'paint-sign',
  /** @param {any} settlement @param {any} change */
  apply(settlement, change) {
    settlement.signs = [...(settlement.signs || []), change.words];
    return { ok: true, settlement, delta: [{ op: 'change', thing: { kind: 'part', name: 'signs' }, cause: 'sign_painted' }], left: [] };
  },
};
const paintDoor = (/** @type {unknown} */ save, /** @type {unknown} */ change) => runTownChange(kindsByWord({ PAINT_SIGN }), save, change);
function makeStore(rows) {
  const store = create(immer((set, get) => ({ ...createSettlementSlice(set, get), savedSettlements: rows })));
  return { get: store.getState, set: store.setState };
}
const TOWN = () => ({ name: 'Ashford', npcs: [{ id: 'npc_1', name: 'Wynn' }], seed: 's' });
const ROW = () => ({ id: 'save-1', name: 'Ashford', timestamp: '2026-12-18T10:00:00.000Z', settlement: TOWN() });
const waiting = () => peekOps().filter((o) => o.kind !== OP_KIND_BARRIER && o.saveId === 'save-1');

beforeEach(() => {
  const data = new Map();
  globalThis.localStorage = /** @type {any} */ ({ getItem: (k) => (data.has(String(k)) ? data.get(String(k)) : null),
    setItem: (k, v) => { data.set(String(k), String(v)); }, removeItem: (k) => { data.delete(String(k)); }, clear: () => { data.clear(); } });
  setOutboxClock(() => 1_000_000);
  setOutboxScheduler(null);
  resetOutbox();
  activateOutboxOwner('test-owner');
  vi.mocked(saves.update).mockReset();
  vi.mocked(saves.update).mockImplementation(() => Promise.resolve('save-1'));
});

async function failedSave() {
  const { get, set } = makeStore([ROW()]);
  set((/** @type {any} */ d) => { d.activeSaveId = 'save-1'; d.settlement = TOWN(); });
  beginTownEdit(get, set, 'save-1');
  await applyTownEditChange(get, set, { kind: 'paint-sign', words: 'Inn' }, { door: paintDoor });
  vi.mocked(saves.update).mockImplementationOnce(() => Promise.reject(new Error('offline')));
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const result = await saveTownEdit(get, set);
  warn.mockRestore();
  return { get, set, result };
}

describe('a save whose write fails leaves nothing of it behind', () => {
  it('ANCHOR: a save that lands writes the row, and nothing waits', async () => {
    const { get, set } = makeStore([ROW()]);
    beginTownEdit(get, set, 'save-1');
    await applyTownEditChange(get, set, { kind: 'paint-sign', words: 'Inn' }, { door: paintDoor });
    expect(await saveTownEdit(get, set)).toMatchObject({ ok: true, written: true });
    expect(get().savedSettlements[0].settlement.signs).toEqual(['Inn']);
    expect(waiting()).toEqual([]);
    expect(saveWriteWaiting('save-1')).toBe(false);
  });

  it('the row and the open town are as they stood, the working copy is kept, and no write of the town waits', async () => {
    const { get, result } = await failedSave();
    expect(result).toEqual({ ok: false, code: 'save_failed' });
    expect(get().savedSettlements[0]).toEqual(ROW());
    expect(get().settlement).toEqual(TOWN());
    expect(selectTownEdit(get())).toMatchObject({ count: 1, inFlight: false });
    expect(waiting()).toEqual([]);
    expect(saveWriteWaiting('save-1')).toBe(false);
  });

  it('Cancel after it throws the working copy away, and nothing is written afterwards', async () => {
    // the outbox's retries wired, as the app wires them: every retry it schedules is run, and every waiting write tried again
    /** @type {Array<() => void>} */
    const scheduled = [];
    setOutboxScheduler((fn) => { scheduled.push(fn); });
    const { get, set } = await failedSave();
    expect(cancelTownEdit(get, set)).toEqual({ ok: true });
    setOutboxClock(() => 1_000_000 + 24 * 60 * 60 * 1000);
    for (const fn of scheduled.splice(0)) fn();
    await retryOutboxPersist();
    await new Promise((r) => setTimeout(r, 0));
    expect(get().savedSettlements[0]).toEqual(ROW());
    expect(waiting()).toEqual([]);
    expect(saves.update).toHaveBeenCalledTimes(1);
  });

  it('Save pressed again after it writes the town', async () => {
    const { get, set } = await failedSave();
    expect(await saveTownEdit(get, set)).toMatchObject({ ok: true, written: true });
    expect(get().savedSettlements[0].settlement.signs).toEqual(['Inn']);
    expect(saves.update).toHaveBeenCalledTimes(2);
    expect(waiting()).toEqual([]);
  });

  it('a write of the town by another hand that has not landed is told apart', async () => {
    const { persistSaveUpdate } = await import('../../src/store/campaignSliceShared.js');
    vi.mocked(saves.update).mockImplementationOnce(() => Promise.reject(new Error('offline')));
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(await persistSaveUpdate('save-1', { settlement: TOWN() })).toBe(false);
    warn.mockRestore();
    expect(saveWriteWaiting('save-1')).toBe(true);
    expect(saveWriteWaiting('save-2')).toBe(false);
  });

  it('a write of another column of the save that has not landed is not a write of the town', async () => {
    const { persistSaveUpdate } = await import('../../src/store/campaignSliceShared.js');
    vi.mocked(saves.update).mockImplementationOnce(() => Promise.reject(new Error('offline')));
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(await persistSaveUpdate('save-1', { versionHistory: [] })).toBe(false);
    warn.mockRestore();
    expect(waiting()).toHaveLength(1);
    expect(saveWriteWaiting('save-1')).toBe(false);
  });

  it('the lay-back after a failed write leaves a change another writer made to the library\'s row meanwhile', async () => {
    const { get, set } = makeStore([ROW()]);
    beginTownEdit(get, set, 'save-1');
    await applyTownEditChange(get, set, { kind: 'paint-sign', words: 'Inn' }, { door: paintDoor });
    const other = { ...TOWN(), signs: ['Another hand'] };
    vi.mocked(saves.update).mockImplementationOnce(async () => {
      get().updateSavedSettlement('save-1', { settlement: other });
      throw new Error('offline');
    });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(await saveTownEdit(get, set)).toEqual({ ok: false, code: 'save_failed' });
    warn.mockRestore();
    expect(get().savedSettlements[0].settlement).toEqual(other);
  });
});
