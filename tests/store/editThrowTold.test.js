/** @vitest-environment jsdom */
/**
 * editThrowTold.test.js - AN EDIT THAT THROWS IS REFUSED BY THE LINE THAT STANDS THERE, TOLD ONCE, AND LEAVES NOTHING "WORKING".
 *
 * The town editor's session on the store's own slice, the save service mocked at its edge; the reports are read off the wire.
 */
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { catchReports } from '../helpers/reportsSent.js';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve('save-1')), isConfigured: false } }));

const SEED = 'mox1k2x4001a1b2c3d4e5f6g';
const TOWN = () => ({ name: 'Marlow Quill', npcs: [{ id: 'npc_1', name: 'Wynn' }], _seed: SEED });
/** @type {ReturnType<typeof catchReports>} */ let sent;
/** @type {any} */ let edit;
/** @type {any} */ let copy;
/** @type {{ get: any, set: any }} */ let store;
beforeEach(async () => {
  vi.resetModules();
  sent = catchReports();
  const { createSettlementSlice } = await import('../../src/store/settlementSlice.js');
  edit = await import('../../src/store/townEditSession.js');
  copy = await import('../../src/copy/townPages.js');
  const made = create(immer((set, get) => ({ ...createSettlementSlice(set, get), savedSettlements: [{ id: 'save-1', name: 'Marlow Quill', timestamp: '2026-12-25T10:00:00.000Z', settlement: TOWN() }],
    lastSeed: 'mox1k2x4009z1b2c3d4e5f6g' })));
  store = { get: made.getState, set: made.setState };
  edit.beginTownEdit(store.get, store.set, 'save-1');
});
const ask = (/** @type {any} */ door) => edit.applyTownEditChange(store.get, store.set, { kind: 'set-backs', house: 'Marlow Quill' }, { door });

describe('an edit that throws', () => {
  test('the page has a refusal, the copy is free again, and one report goes with this settlement\'s seed and the kind of the change', async () => {
    const result = await ask(() => { throw new TypeError('Marlow Quill cannot be read'); });
    expect(result).toEqual({ ok: false, code: 'refused' });
    expect(copy.refusalLine(result.code, 'X')).toBe('This was not changed. Try again.');
    expect(edit.selectTownEdit(store.get())).toMatchObject({ inFlight: false, count: 0 });
    expect(sent.bodies().map((r) => [r.kind, r.forensics.seed])).toEqual([['dossier.edit.change', SEED]]);
    expect(sent.bodies()[0].message).toContain('set-backs');
    expect(sent.wire[0]).not.toMatch(/Marlow|Quill/);
  });

  test('a refusal of the door is told to nobody', async () => {
    expect(await ask(() => ({ ok: false, code: 'unknown_house' }))).toEqual({ ok: false, code: 'unknown_house' });
    expect(sent.wire).toEqual([]);
  });

  test('a save that throws says that it was not saved, frees the copy and is told', async () => {
    await ask((/** @type {any} */ row) => ({ ok: true, town: { ...row, settlement: { ...row.settlement, signs: ['Inn'] } }, delta: [], left: [] }));
    store.set((/** @type {any} */ d) => { d.updateSavedSettlement = () => { throw new TypeError('x'); }; });
    expect(await edit.saveTownEdit(store.get, store.set)).toEqual({ ok: false, code: 'save_failed' });
    expect(edit.selectTownEdit(store.get())).toMatchObject({ inFlight: false, count: 1 });
    expect(sent.bodies().map((r) => [r.kind, r.forensics.seed])).toEqual([['dossier.edit.save', SEED]]);
  });

  test('a new name that throws after the record landed: the change is kept for Undo, and the answer says that it was not all saved', async () => {
    await ask((/** @type {any} */ row) => ({ ok: true, town: { ...row, settlement: { ...row.settlement, signs: ['Inn'] } }, delta: [], left: [] }));
    const saved = await edit.saveTownEdit(store.get, store.set, { rename: async () => { throw new TypeError('Marlow Quill'); } });
    expect(saved).toEqual({ ok: false, code: 'save_failed' });
    expect(store.get().savedSettlements[0].settlement.signs).toEqual(['Inn']);
    const { lastChangeOf } = await import('../../src/store/lastChange.js');
    expect(lastChangeOf(store.get())).toBeTruthy();
    expect(sent.bodies().map((r) => [r.kind, r.forensics.seed])).toEqual([['dossier.edit.save', SEED]]);
    expect(sent.wire[0]).not.toMatch(/Marlow|Quill/);
  });

  test('a re-roll whose new part stands is not called failed when something after it throws, and is told', async () => {
    const fresh = { eras: ['new'] };
    vi.doMock('../../src/lib/localPipeline.js', () => ({ loadLocalPipeline: async () => ({ regenHistoryPipeline: () => ({ history: fresh, _regenSeed: 'x' }) }) }));
    store.set((/** @type {any} */ d) => { d.settlement = TOWN(); d.config = {}; d.auth = { tier: 'free' }; d.activeSaveId = 'save-1'; d.updateSavedSettlement = () => { throw new TypeError('x'); }; });
    expect(await store.get().regenSection('history')).toBeUndefined();
    expect(store.get().settlement.history).toEqual(fresh);
    expect(store.get().lastRefusal ?? null).toBeNull();
    const [only, ...more] = sent.bodies().filter((r) => r.message.endsWith('| after'));
    expect([only.kind, only.forensics.seed, more]).toEqual(['dossier.edit.reroll', SEED, []]);
    vi.doUnmock('../../src/lib/localPipeline.js');
  });

  test('a re-roll of one part that throws: the line that stands for a failed one, and one report', async () => {
    vi.doMock('../../src/lib/localPipeline.js', () => ({ loadLocalPipeline: async () => ({ regenNPCsPipeline: () => { throw new TypeError('x'); }, regenHistoryPipeline: () => { throw new TypeError('x'); } }) }));
    store.set((/** @type {any} */ d) => { d.settlement = TOWN(); d.config = {}; d.auth = { tier: 'free' }; });
    const answer = await store.get().regenSection('history');
    expect(answer).toMatchObject({ ok: false });
    expect(store.get().lastRefusal?.reason).toBe('rerollFailed');
    expect(sent.bodies().map((r) => [r.kind, r.forensics.seed])).toEqual([['dossier.edit.reroll', SEED]]);
    vi.doUnmock('../../src/lib/localPipeline.js');
  });
});
