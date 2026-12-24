/**
 * draftTimelineTransfer.test.js: WHAT A FIRST SAVE DOES TO THE OPEN SETTLEMENT (the store durability pair, item 2; RE-AIMED WHOLE, VERSIONS, 2026-12-24).
 *
 * The old form carried an unsaved settlement's snapshots over to its new row. An unsaved settlement keeps none now: its versions begin with the row, on
 * the server, so nothing of them can be lost at the save, poured into another row or fail on the way. HELD: the door every create chokepoint calls
 * (setActiveSaveId -> bindActiveSaveId) stamps the id and claims the world for the account, writes to no row, and hands back no promise to be dropped.
 */
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

const seam = vi.hoisted(() => ({ rows: /** @type {any[]} */ ([]), updates: 0 }));
vi.mock('../../src/lib/saves.js', () => ({
  saves: {
    isConfigured: false,
    save: vi.fn(async (entry) => { const id = `s-${seam.rows.length + 1}`; seam.rows.push({ ...entry, id }); return id; }),
    update: vi.fn(async () => { seam.updates += 1; throw new Error('the outbox runner threw'); }),
  },
}));

import { saves } from '../../src/lib/saves.js';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';

const copy = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
/** @type {any} */ let store;
const setUp = (/** @type {any} */ user = { id: 'u1' }) => {
  store = create(immer((/** @type {any[]} */ ...a) => ({ auth: { user, tier: 'wanderer', loading: false }, config: { settType: 'town' }, canSave: () => true, maxSaves: () => 3,
    .../** @type {any} */ (createSettlementSlice)(...a) })));
  store.setState({ settlement: { name: 'Hightower\'s Reach', population: 4200, tier: 'town' }, draftOrigin: 'anon' });
};
/** The create chokepoint's two steps, in the order the components run them. */
async function saveToLibrary() {
  const { settlement } = store.getState();
  const id = await saves.save({ name: settlement.name, tier: settlement.tier, settlement });
  return { id, answer: store.getState().setActiveSaveId(id) };
}
beforeEach(() => { seam.rows.length = 0; seam.updates = 0; vi.clearAllMocks(); setUp(); });

describe('the save-to-library transition', () => {
  test('the id is stamped and the world is the account\'s; the row is written once, by the save itself', async () => {
    const { id } = await saveToLibrary();
    expect(store.getState()).toMatchObject({ activeSaveId: id, draftOrigin: 'account' });
    expect([seam.rows.length, seam.updates]).toEqual([1, 0]);
    expect(Object.keys(seam.rows[0]).filter((k) => /version/i.test(k))).toEqual([]);
  });

  test('a second save stamps the second row and touches neither', async () => {
    const first = await saveToLibrary();
    const before = copy(seam.rows[0]);
    const second = await saveToLibrary();
    expect(second.id).not.toBe(first.id);
    expect(store.getState().activeSaveId).toBe(second.id);
    expect([copy(seam.rows[0]), seam.updates]).toEqual([before, 0]);
  });

  test('the door hands back no promise, so none can be dropped and none can reject', async () => {
    /** @type {any[]} */ const unhandled = [];
    const onUnhandled = (/** @type {any} */ reason) => { unhandled.push(reason); };
    process.on('unhandledRejection', onUnhandled);
    try {
      const { answer } = await saveToLibrary();
      for (let i = 0; i < 2; i += 1) await new Promise((resolve) => { setImmediate(resolve); });
      expect([answer, unhandled]).toEqual([undefined, []]);
      await expect(saves.update('s-1', {}), 'the control: a write here would have rejected').rejects.toThrow('the outbox runner threw');
    } finally { process.off('unhandledRejection', onUnhandled); }
  });

  test('a visitor who is not signed in keeps the world as this device\'s', async () => {
    setUp(null);
    await saveToLibrary();
    expect(store.getState().draftOrigin).toBe('anon');
  });
});
