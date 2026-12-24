/**
 * versionHistory.test.js: WHAT THE STORE KEEPS OF A SETTLEMENT'S VERSIONS (P133 / E-5; RE-AIMED WHOLE, VERSIONS, 2026-12-24).
 *
 * The old form kept snapshots in the settlement's own row: a snapshot recorded by the store, one before every commit and one before every restore, and
 * a restore that read them. A version now stands on the server, is taken there and is laid back by one road. WHERE EACH OLD CASE IS HELD NOW:
 *   a snapshot holds a frozen copy of the row as it stands     the server takes it from its own row (tests/components/versionsTab.test.jsx: the press)
 *   a restore brings the state back, of the save asked for     tests/store/wholeStateWrite.test.js; the marks worked out again and the reload: here
 *   a restore loses nothing: the state before it comes back    tests/store/wholeStateWrite.test.js ("Undo", "Redo", letter for letter)
 *   no snapshot holds the others, no list grows on the row     here: no change writes a version, and the row has no list
 *   no id is claimed for a snapshot that was not kept          tests/components/versionsTab.test.jsx (what the server refuses); here: a commit claims none
 *   an unknown or an empty version restores nothing            here
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

const server = vi.hoisted(() => ({ row: /** @type {any} */ (null) }));
const copy = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
vi.mock('../../src/lib/saves.js', () => ({
  saves: {
    isConfigured: false,
    update: vi.fn(() => Promise.resolve()),
    read: vi.fn(async () => copy(server.row)),
    restoreState: vi.fn(async (_id, _seen, state, { campaignState }) => {
      server.row = copy({ ...server.row, name: state.name, tier: state.tier, timestamp: 't1', settlement: state.settlement, dossier_edits: state.dossierEdits, campaignState });
      return { row: copy(server.row) };
    }),
  },
}));

import { saves } from '../../src/lib/saves.js';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { layWholeState } from '../../src/store/wholeStateWrite.js';
import { layVersion } from '../../src/domain/versions/layVersion.js';
import { deriveSystemState } from '../../src/domain/state/deriveSystemState.js';

const TOWN = { name: 'Hightower\'s Reach', population: 4200, tier: 'town' };

describe('what the store keeps of the versions', () => {
  /** @type {any} */ let useStore;
  beforeEach(() => {
    vi.clearAllMocks();
    server.row = { id: 'save-1', name: TOWN.name, tier: 'town', timestamp: 't0', settlement: { ...TOWN }, dossier_edits: [], aiData: {}, gallery_member_overrides: null,
      campaignState: { phase: 'draft', eventLog: [], systemState: { resilience: { value: 99 } } } };
    useStore = create(immer((/** @type {any} */ set, /** @type {any} */ get, /** @type {any} */ api) => ({ auth: { user: { id: 'me' }, tier: 'premium' }, campaigns: [],
      ...(/** @type {any} */ (createSettlementSlice)(set, get, api)) })));
    useStore.setState({ settlement: { ...TOWN }, savedSettlements: [copy(server.row)] });
  });

  it('no action of the store takes or restores a snapshot, and it holds no list of them', () => {
    const state = useStore.getState();
    for (const key of ['recordSnapshot', 'revertToSnapshot', 'draftVersionHistory']) expect(key in state, key).toBe(false);
    expect(typeof state.commitPendingEdits, 'the control: the slice is read').toBe('function');
  });

  it.each([['an unsaved settlement', null], ['a saved one', 'save-1'], ['one the Library does not hold yet', 'save-not-hydrated']])(
    '%s: a commit applies, writes no version and claims no way back of its own', async (_what, id) => {
      useStore.setState((/** @type {any} */ s) => { s.activeSaveId = id; });
      await useStore.getState().queueEdit('rename-settlement', { newName: 'New Name' });
      expect(useStore.getState().pendingEditsQueue).toHaveLength(1);
      const result = await useStore.getState().commitPendingEdits();
      expect(useStore.getState().pendingEditsQueue).toHaveLength(0);
      expect(useStore.getState().settlement.name).toBe('New Name');
      const receipt = useStore.getState().pendingEditReceipts.at(-1);
      expect(receipt.status).toBe('applied');
      expect([result.undoToken ?? null, receipt.undoToken ?? null]).toEqual([null, null]);
      const written = vi.mocked(saves.update).mock.calls.map((/** @type {any[]} */ c) => Object.keys(c[1])).flat();
      expect([...written, ...Object.keys(useStore.getState().savedSettlements[0])].filter((k) => /version/i.test(k))).toEqual([]);
    });

  it('many changes leave nothing behind that grows', async () => {
    const size = () => JSON.stringify(useStore.getState().savedSettlements).length + JSON.stringify(useStore.getState().settlement).length;
    const before = size();
    for (let i = 0; i < 12; i += 1) {
      await useStore.getState().queueEdit('rename-settlement', { newName: `Reach v${i}` });
      await useStore.getState().commitPendingEdits();
    }
    expect(useStore.getState().settlement.name).toBe('Reach v11');
    expect(size()).toBeLessThan(before + JSON.stringify(TOWN).length * 3);
  });

  it('a restore works the marks out again from what it brought back, in memory and across a reload (state-lifecycle-2)', async () => {
    useStore.setState((/** @type {any} */ s) => { s.activeSaveId = 'save-1'; s.systemState = { resilience: { value: 99 }, volatility: { value: 99 } }; });
    const done = await layWholeState(useStore.getState, useStore.setState, 'save-1', (row) => layVersion({ data: { name: 'Restored', population: 900, tier: 'thorp' } }, row));
    expect(done.told).toBe('done');
    const state = useStore.getState();
    const expected = deriveSystemState(state.settlement);
    expect(state.settlement).toMatchObject({ name: 'Restored', population: 900 });
    expect(state.systemState).toEqual(expected);
    expect(state.systemState).not.toMatchObject({ resilience: { value: 99 } });
    expect(typeof state.editedAt).toBe('string');
    expect(state.savedSettlements[0].campaignState).not.toHaveProperty('systemState'); // what was reckoned from the other record is not kept
    useStore.getState().hydrateFromSave(state.savedSettlements[0]);
    expect(useStore.getState().systemState).toEqual(expected);
  });

  it.each([['none at all', null], ['one that holds no record', { name: 'x' }], ['one whose record is none', { data: [] }]])('%s: nothing is restored', async (_what, version) => {
    useStore.setState((/** @type {any} */ s) => { s.activeSaveId = 'save-1'; });
    expect((await layWholeState(useStore.getState, useStore.setState, 'save-1', (row) => layVersion(version, row))).told).toBe('refused');
    expect(saves.restoreState).not.toHaveBeenCalled();
    expect(useStore.getState().settlement).toEqual(TOWN);
  });
});
