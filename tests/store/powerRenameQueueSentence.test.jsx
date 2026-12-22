/** @vitest-environment jsdom */
/**
 * tests/store/powerRenameQueueSentence.test.jsx — POINT 124e, the fourteenth chair's ruling 124e-24 (READER 124e-2's F7):
 * EVERY REFUSAL PRINTS ITS SENTENCE AT EVERY STAGE, admission AND before apply.
 *
 * Two staged renames of two powers to ONE fresh name are both admitted (the admission reads the state before the first write);
 * the second is refused at the writer (the first now holds the name). The queue kept only "rename_not_applied" and the review
 * bar printed "1 change needs attention" with no reason. Held: the refused intent carries the guard's own sentence
 * (`powerNameHeld.js :: powerNameHeldSentence`) and the review bar prints it beside the change; so does a re-review.
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { render, screen, cleanup } from '@testing-library/react';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));

import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { createAiSlice } from '../../src/store/aiSlice.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';

const HEAVY = 300_000;
/** @param {unknown} v @returns {any} */ const clone = (v) => JSON.parse(JSON.stringify(v));
const stub = () => ({
  auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town' },
  institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null,
  campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {},
});
const SAID = 'Another power here is already called “Zyx Quorum”. Choose a different name: powers that share one name would be merged into one.';

/** @type {any} */ let town;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  town = generateSettlementPipeline({ ...birthConfig({ settType: 'town' }), _seatLawVersion: 2 }, null, { seed: 'dp-town-14', customContent: {} });
}, HEAVY);

function storeWith(/** @type {any} */ rec) {
  const st = create(immer((/** @type {any[]} */ ...a) => ({ ...stub(), .../** @type {any} */ (createAiSlice)(...a), .../** @type {any} */ (createSettlementSlice)(...a) })));
  st.setState((/** @type {any} */ s) => {
    s.settlement = clone(rec);
    s.savedSettlements = [{ id: 'save-1', name: rec.name, tier: rec.tier, settlement: clone(rec), aiData: null, campaignState: { phase: 'draft', eventLog: [], systemState: {}, editedAt: null }, timestamp: '2020-01-01T00:00:00.000Z' }];
    s.activeSaveId = 'save-1'; s.phase = 'draft'; s.eventLog = []; s.systemState = {};
  });
  return st;
}

describe('124e-24 F7: the queue\'s refusal before apply says why', () => {
  it('two powers staged to one fresh name: the second is refused at apply, and its intent carries the guard\'s sentence', async () => {
    const st = storeWith(town);
    expect(await st.getState().queueEdit('rename-faction', { factionIndex: 0, newName: 'Zyx Quorum' })).toBeTruthy();
    expect(await st.getState().queueEdit('rename-faction', { factionIndex: 1, newName: 'Zyx Quorum' })).toBeTruthy();
    await st.getState().commitPendingEdits();
    const left = st.getState().pendingEditsQueue.filter((/** @type {any} */ i) => !i.reverted);
    expect(left.length).toBe(1);
    expect(left[0].status).toBe('failed');
    expect(left[0].availability?.note).toBe(SAID);
    // and the record took the first rename only
    expect(st.getState().settlement.powerStructure.factions.filter((/** @type {any} */ f) => f.faction === 'Zyx Quorum').length).toBe(1);
    // a re-review says it again
    await st.getState().refreshPendingEdits();
    expect(st.getState().pendingEditsQueue.find((/** @type {any} */ i) => !i.reverted)?.availability?.note).toBe(SAID);
  }, HEAVY);
});
