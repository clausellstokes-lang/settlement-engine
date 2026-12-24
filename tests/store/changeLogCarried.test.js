/**
 * @vitest-environment jsdom
 *
 * tests/store/changeLogCarried.test.js: THE MAKER'S CHANGE LOG GOES ON WITH ITS ROW (CHRONICLE 1, F 2). A saved row's campaign state is built afresh by
 * many writers; each of them carries the log as it stands, never an older one and never a loss. "Undo" and a restored snapshot are held in
 * changeLogWriter.test.jsx; an import of a Gallery copy, which starts with no log, in tests/security.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { readFileSync } from 'node:fs';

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
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

const LOG = [{ id: 'e1', at: '2026-12-02T10:00:00.000Z', kinds: ['institutions'], acts: [{ act: 'add', of: 'institution', name: 'Mill' }] }];
const copy = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
await loadGenerationLawPayloads();
const TOWN = copy(generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'carried-1', customContent: {} }));

let id = '';
/** The store with one saved settlement open, its log standing on the row alone. @param {any} [state] */
async function open(state = {}) {
  localStorage.clear(); resetOutbox(); setOutboxScheduler(null); activateOutboxOwner('test-owner'); sent.length = 0;
  id = String(await saves.save({ name: TOWN.name, tier: TOWN.tier, settlement: copy(TOWN), config: {}, campaignState: { phase: 'draft', eventLog: [], ...state, changeLog: LOG } }));
  const row = (await saves.list()).find((r) => String(r.id) === id);
  const store = create(immer((set, get) => ({ ...createSettlementSlice(set, get), savedSettlements: [row], campaigns: [], campaignsLoaded: true })));
  const get = /** @type {() => any} */ (store.getState);
  get().hydrateFromSave(row); get().setActiveSaveId(id);
  return get;
}
const settle = async () => { for (let i = 0; i < 8; i += 1) await new Promise((r) => { setTimeout(r, 5); }); };
/** The log on this device's row, in every write that held a campaign state, and on the row read again. */
async function stands(/** @type {any} */ get, /** @type {string} */ what, writes = true) {
  await settle();
  const states = sent.filter((p) => p.campaignState).map((p) => p.campaignState.changeLog);
  if (writes) expect(states.length, `${what}: it writes the state`).toBeGreaterThan(0);
  for (const log of [...states, get().savedSettlements[0].campaignState.changeLog, (await saves.list()).find((r) => String(r.id) === id)?.campaignState.changeLog]) expect(log, what).toEqual(LOG);
}

describe('the log goes on with the row', () => {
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
    // the state it writes carries the log as it stood; then its own line is laid at the end
    expect(sent.find((p) => p.settlement)?.campaignState.changeLog).toEqual(LOG);
    const log = (await saves.list()).find((r) => String(r.id) === id)?.campaignState.changeLog;
    expect(log.slice(0, -1)).toEqual(LOG);
    expect(sentenceText(log.at(-1))).toBe('Destroyed the settlement.');
    expect(get().savedSettlements[0].campaignState.changeLog).toEqual(log);
    expect(JSON.stringify(log)).not.toContain('fire'); // anchored: the same log's line is read above
  });
  it('the campaign\'s writers', () => {
    const save = { id: 's', settlement: TOWN, campaignState: { phase: 'canon', eventLog: [], changeLog: LOG } };
    for (const state of [{ activeSaveId: null }, { activeSaveId: 's', eventLog: [], phase: 'canon' }]) {
      expect(campaignStateForRegionalImpact(state, save, null, 'now').changeLog).toEqual(LOG);
      expect(campaignStateForWorldPulse(state, save, null, 'now', { tick: 1 }).changeLog).toEqual(LOG);
    }
  });
  it('a settlement with no log has no such key, and an open settlement that is no saved row takes no other row\'s', () => {
    expect(Object.keys(pickleCampaignState({ activeSaveId: 's', savedSettlements: [{ id: 's', campaignState: {} }] }))).not.toContain('changeLog'); // anchored: the next line finds the key where the row holds one
    expect(pickleCampaignState({ activeSaveId: 's', savedSettlements: [{ id: 's', campaignState: { changeLog: LOG } }] }).changeLog).toEqual(LOG);
    expect(pickleCampaignState({ activeSaveId: null, savedSettlements: [{ id: 's', campaignState: { changeLog: LOG } }] }).changeLog).toBeUndefined();
  });
  it('an older row of no phase, brought forward', async () => {
    localStorage.clear();
    const made = String(await saves.save({ name: 'Old', tier: 'village', settlement: copy(TOWN), config: {}, campaignState: { changeLog: LOG } }));
    expect((await saves.list()).find((r) => String(r.id) === made)?.campaignState).toMatchObject({ phase: 'draft', changeLog: LOG });
  });
  it('the settlement whose turn is taken back keeps the log it has now, not the one of that day', () => {
    // the turn's undo lays the whole older state: its one line that carries the log is read here, the writer itself needing a whole campaign
    const src = readFileSync('src/store/campaignWorldPulseDeferred.js', 'utf8');
    expect(src).toMatch(/const restoredCampaignState = \{ \.\.\.cloneJson\(saved\.campaignState\), \.\.\.cloneJson\(carryChangeLog\(state\.savedSettlements\[savedIndex\]\?\.campaignState\)\) \};/);
  });
});
