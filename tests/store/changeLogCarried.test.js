/**
 * @vitest-environment jsdom
 *
 * tests/store/changeLogCarried.test.js: THE CHRONICLE STANDS THROUGH EVERYTHING THAT WRITES A SAVED ROW (CHRONICLE 1, F 2, and CHRONICLE 2). A saved row's
 * campaign state is built afresh by many writers; the Chronicle is no part of it any more, so none of them carries it, none can lose it, and what each
 * of them does leaves every entry as it stood. "Undo" and a restored snapshot are held in changeLogWriter.test.jsx.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

vi.hoisted(() => { globalThis.localStorage?.clear?.(); });
const sent = vi.hoisted(() => /** @type {any[]} */ ([]));
vi.mock('../../src/lib/saves.js', async (/** @type {any} */ importOriginal) => {
  const real = await importOriginal();
  return { ...real, saves: { ...real.saves, update: vi.fn(async (/** @type {any} */ id, /** @type {any} */ partial) => { sent.push(JSON.parse(JSON.stringify(partial))); return real.saves.update(id, partial); }) } };
});

import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { pickleCampaignState } from '../../src/store/settlementSliceHelpers.js';
import { campaignStateForRegionalImpact, campaignStateForWorldPulse } from '../../src/store/campaignPulseHelpers.js';
import { activateOutboxOwner, resetOutbox, setOutboxScheduler } from '../../src/store/outbox.js';
import { saves } from '../../src/lib/saves.js';
import { sentenceText } from '../../src/components/changeLog/changeLogWords.js';
import { addChange, listChanges } from '../../src/lib/settlementChanges.js';
import { forgetHeld } from '../../src/lib/changesWaiting.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

const ENTRY = { id: 'e1', at: '2026-12-02T10:00:00.000Z', kinds: ['institutions'], acts: [{ act: 'add', of: 'institution', name: 'Mill' }], own: [] };
const copy = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
await loadGenerationLawPayloads();
const TOWN = copy(generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'carried-1', customContent: {} }));

let id = '';
/** The store with one saved settlement open and one entry in its Chronicle. @param {any} [state] */
async function open(state = {}) {
  localStorage.clear(); forgetHeld(); resetOutbox(); setOutboxScheduler(null); activateOutboxOwner('test-owner'); sent.length = 0;
  id = String(await saves.save({ name: TOWN.name, tier: TOWN.tier, settlement: copy(TOWN), config: {}, campaignState: { phase: 'draft', eventLog: [], ...state } }));
  await addChange(id, /** @type {any} */ ({ ...ENTRY, things: [] }));
  const row = (await saves.list()).find((r) => String(r.id) === id);
  const store = create(immer((set, get) => ({ ...createSettlementSlice(set, get), savedSettlements: [row], campaigns: [], campaignsLoaded: true })));
  const get = /** @type {() => any} */ (store.getState);
  get().hydrateFromSave(row); get().setActiveSaveId(id);
  return get;
}
const settle = async () => { for (let i = 0; i < 8; i += 1) await new Promise((r) => { setTimeout(r, 5); }); };
/** The entry stands as it was laid; and neither this device's row, nor any write of the row, nor the row read again holds a log of its own. */
async function stands(/** @type {any} */ get, /** @type {string} */ what, writes = true) {
  await settle();
  const states = sent.filter((p) => p.campaignState).map((p) => p.campaignState);
  if (writes) expect(states.length, `${what}: it writes the state`).toBeGreaterThan(0);
  for (const state of [...states, get().savedSettlements[0].campaignState, (await saves.list()).find((r) => String(r.id) === id)?.campaignState]) expect(Object.keys(state || {}), what).not.toContain('changeLog'); // anchored: the entry itself is read below
  expect((await listChanges(id)).entries.filter((e) => e.id === 'e1'), what).toEqual([ENTRY]);
}

describe('the Chronicle stands', () => {
  beforeEach(() => { vi.spyOn(console, 'warn').mockImplementation(() => {}); });
  it('a save as it is made, listed and read again', async () => { await stands(await open(), 'a save', false); });
  it('a rename, of a draft and of a canon settlement', async () => {
    for (const phase of ['draft', 'canon']) {
      const get = await open({ phase });
      get().renameSettlement(id, 'Cnocmor');
      await stands(get, phase, phase === 'canon');
      expect(get().savedSettlements[0].name).toBe('Cnocmor');
    }
  });
  it('a rename that writes a draft\'s log of play marks the state as moved', async () => {
    const get = await open({ editedAt: '2026-12-02T10:00:00.000Z', eventLog: [{ id: 'x', type: 'DAMAGE_INSTITUTION', narrativeSummary: `${TOWN.name} lost its mill.` }] });
    get().renameSettlement(id, 'Cnocmor');
    await stands(get, 'a draft whose log names it');
    const state = sent.findLast((p) => p.campaignState).campaignState;
    expect(state.eventLog[0].narrativeSummary).toBe('Cnocmor lost its mill.');
    expect(state.editedAt > '2026-12-02T10:00:00.000Z').toBe(true);
  });
  it('canon, and back to a draft', async () => {
    const get = await open();
    get().canonize();
    await stands(get, 'canon');
    expect(sent.at(-1).campaignState.phase).toBe('canon');
    get().uncanonize();
    await stands(get, 'a draft again');
    const list = await open();
    list().canonizeSavedSettlement(id);
    await stands(list, 'canon from the list');
  });
  it('a part of the settlement regenerated', async () => {
    const get = await open();
    await get().regenSection('npcs');
    await stands(get, 'regenerated');
  });
  it('an event of play, and the event taken back', async () => {
    const get = await open({ phase: 'canon', canonizedAt: '2026-12-02T10:00:00.000Z' });
    await get().applyEvent({ type: 'DAMAGE_INSTITUTION', targetId: TOWN.institutions[0].name, payload: { severity: 0.6 }, cause: 'player_action' });
    await stands(get, 'an event');
    expect(sent.at(-1).campaignState.eventLog).toHaveLength(1);
    await get().undoLastEvent();
    await stands(get, 'the event taken back');
  });
  it('a settlement destroyed', async () => {
    const get = await open({ phase: 'canon' });
    get().destroySavedSettlement(id, 'fire', { confirmName: TOWN.name });
    await settle();
    await stands(get, 'destroyed');
    await vi.waitFor(async () => expect((await listChanges(id)).entries).toHaveLength(2));
    const [entry] = (await listChanges(id)).entries;
    expect([sentenceText(entry), entry.own, entry.kinds[0]]).toEqual(['Destroyed the settlement.', [{ label: 'Cause', now: 'fire' }], 'settlement']);
  });
  it('the campaign\'s writers, and the open settlement\'s own, build a state without one', () => {
    const save = { id: 's', settlement: TOWN, campaignState: { phase: 'canon', eventLog: [] } };
    for (const state of [{ activeSaveId: null }, { activeSaveId: 's', eventLog: [], phase: 'canon' }]) {
      for (const made of [campaignStateForRegionalImpact(state, save, null, 'now'), campaignStateForWorldPulse(state, save, null, 'now', { tick: 1 })]) {
        expect(made.phase).toBe('canon');
        expect(Object.keys(made)).not.toContain('changeLog'); // anchored: the same state's phase is read above
      }
    }
    expect(Object.keys(pickleCampaignState({ activeSaveId: 's', savedSettlements: [save] }))).not.toContain('changeLog'); // anchored: as above
  });
  it('an older row of no phase, brought forward', async () => {
    localStorage.clear();
    const made = String(await saves.save({ name: 'Old', tier: 'village', settlement: copy(TOWN), config: {}, campaignState: {} }));
    expect((await saves.list()).find((r) => String(r.id) === made)?.campaignState).toMatchObject({ phase: 'draft' });
  });
});
