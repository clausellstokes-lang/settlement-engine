/**
 * tests/store/townEditSaveKeepsEarlier.test.js: A FAILED SAVE OF A TOWN EDIT KEEPS AN EARLIER WRITE (RENAME 2, label N2). Through the
 * store's own settlement slice and the real outbox, the save service mocked at its edge as a signed-in maker's, its server holding its
 * own row and stamping each record it takes, as the real one does:
 * a write of the town made earlier on this device that has not landed yet still lands after a Save that fails.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

const server = vi.hoisted(() => ({ row: /** @type {any} */ (null), takeThenLose: 0, refuse: 0, readFails: false }));
vi.mock('../../src/lib/saves.js', () => ({
  saves: {
    isConfigured: true,
    update: vi.fn(async (_id, partial) => {
      if (server.refuse > 0) { server.refuse -= 1; throw new Error('offline'); }
      if (partial.settlement !== undefined) {
        server.row = { ...server.row, settlement: { ...JSON.parse(JSON.stringify(partial.settlement)), publicProse: { stamped: partial.settlement.signs ?? [] } } };
      }
      if (server.takeThenLose > 0) { server.takeThenLose -= 1; throw new Error('the answer was lost'); }
      return 'save-1';
    }),
    read: vi.fn(async (id) => {
      if (server.readFails) throw new Error('offline');
      return String(id) === 'save-1' && server.row ? JSON.parse(JSON.stringify(server.row)) : null;
    }),
  },
}));

import { saves } from '../../src/lib/saves.js';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { applyTownEditChange, beginTownEdit, saveTownEdit, selectTownEdit } from '../../src/store/townEditSession.js';
import { kindsByWord, runTownChange } from '../../src/domain/townEdit/door.js';
import { OP_KIND_BARRIER, activateOutboxOwner, peekOps, resetOutbox, setOutboxClock, setOutboxScheduler } from '../../src/store/outbox.js';
import { persistSaveUpdate, retryOutboxPersist } from '../../src/store/campaignSliceShared.js';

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
const writtenSigns = () => vi.mocked(saves.update).mock.calls.map(([, partial]) => /** @type {any} */ (partial).settlement?.signs ?? null);
let now = 1_000_000;

beforeEach(() => {
  const data = new Map();
  globalThis.localStorage = /** @type {any} */ ({ getItem: (k) => (data.has(String(k)) ? data.get(String(k)) : null),
    setItem: (k, v) => { data.set(String(k), String(v)); }, removeItem: (k) => { data.delete(String(k)); }, clear: () => { data.clear(); } });
  now = 1_000_000;
  setOutboxClock(() => now);
  setOutboxScheduler(null);
  resetOutbox();
  activateOutboxOwner('test-owner');
  server.row = { ...ROW() };
  server.takeThenLose = 0;
  server.refuse = 0;
  server.readFails = false;
  vi.mocked(saves.update).mockClear();
  vi.mocked(saves.read).mockClear();
});

/** A write of the town made on this device while the server could not be reached: the library's row holds it, the outbox keeps it. */
async function earlierWriteWaits(get) {
  const earlier = { ...TOWN(), signs: ['Earlier'] };
  get().updateSavedSettlement('save-1', { settlement: earlier });
  server.refuse = 1;
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  expect(await persistSaveUpdate('save-1', { settlement: earlier })).toBe(false);
  warn.mockRestore();
  expect(waiting()).toHaveLength(1);
}

/** The town edit begun on the row as the library holds it, one change taken, and Save pressed. */
async function editAndSave(get, set) {
  expect(beginTownEdit(get, set, 'save-1')).toEqual({ ok: true });
  await applyTownEditChange(get, set, { kind: 'paint-sign', words: 'Inn' }, { door: paintDoor });
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const result = await saveTownEdit(get, set);
  warn.mockRestore();
  return result;
}

/** Back online, every waiting write tried again. */
async function backOnline() {
  now += 24 * 60 * 60 * 1000;
  await retryOutboxPersist();
}

describe('N2: an earlier write of the town that has not landed still lands after a Save that fails', () => {
  it('ANCHOR: with no Save, the earlier write lands once back online', async () => {
    const { get } = makeStore([ROW()]);
    await earlierWriteWaits(get);
    vi.mocked(saves.update).mockClear();
    await backOnline();
    expect(writtenSigns()).toEqual([['Earlier']]);
    expect(server.row.settlement.signs).toEqual(['Earlier']);
  });

  it('a Save that fails leaves the earlier write to land once back online', async () => {
    const { get, set } = makeStore([ROW()]);
    await earlierWriteWaits(get);
    server.refuse = 1;
    expect(await editAndSave(get, set)).toEqual({ ok: false, code: 'save_failed' });
    expect(get().savedSettlements[0].settlement.signs).toEqual(['Earlier']);
    vi.mocked(saves.update).mockClear();
    await backOnline();
    expect(writtenSigns()).toEqual([['Earlier']]);
    expect(server.row.settlement.signs).toEqual(['Earlier']);
  });
});
