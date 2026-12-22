/**
 * aiActiveSaveGuard.test.js
 *
 * Regression: requestNarrative / requestProgression await a
 * long generate call, then write the GLOBAL narrative view (aiSettlement,
 * aiDailyLife, showNarrative, ...). If the user switched settlements while the
 * call was in flight (hydrateFromSave flips activeSaveId), the resolving run
 * used to clobber the now-open settlement's view with the OTHER settlement's
 * prose — one town's AI prose bleeding onto another.
 *
 * The fix guards the global-view writes on `get().activeSaveId === saveId`
 * (the saveId the request was started for). What was written is kept with its
 * own save (2026-12-22), from the run's own text, never from the (now-foreign)
 * global state.
 *
 * These tests start a request for save A, flip activeSaveId to B before the
 * mocked generate resolves, and assert A's prose does NOT overwrite B's view.
 */
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

// A controllable generate: the test resolves `gate` after flipping activeSaveId
// so the success set() runs in the "switched away" world.
let gate;
let gateResolve;
function armGate() {
  gate = new Promise((res) => { gateResolve = res; });
}

vi.mock('../../src/lib/ai.js', () => ({
  generateNarrative: vi.fn(async (type) => {
    await gate; // hold until the test has flipped activeSaveId
    return {
      result: { thesis: 'A-thesis', name: 'Ashford' },
      dailyLife: { dawn: 'A-dawn', night: 'A-night' },
      creditsRemaining: 90,
      type,
      partialFailure: false,
      failedFields: [],
    };
  }),
}));

const savesUpdate = vi.fn(async () => ({}));
vi.mock('../../src/lib/saves.js', () => ({
  saves: { update: (...a) => savesUpdate(...a) },
}));

import { createAiSlice } from '../../src/store/aiSlice.js';
import { generateNarrative } from '../../src/lib/ai.js';

const settlementA = {
  id: 'save.a', name: 'Ashford', tier: 'town', population: 2200,
  activeConditions: [], institutions: [], npcs: [],
};

function stubSlice() {
  return {
    // Save A is the active, on-screen settlement when the request starts.
    activeSaveId: 'save.a',
    settlement: settlementA,
    savedSettlements: [
      { id: 'save.a', name: 'Ashford', phase: 'canon', settlement: settlementA, aiData: {} },
      { id: 'save.b', name: 'Brackwell', phase: 'canon', settlement: { id: 'save.b' }, aiData: {} },
    ],
    campaigns: [],
    auth: { modelPreference: 'anthropic_claude_opus_4_8' },
    creditBalance: 100,
    isElevated: () => false,
    isPremium: () => true,
    setPurchaseModalOpen: () => {},
    updateSavedSettlement: vi.fn(),
    getCampaignForSettlement: () => null,
    _appendChronicleEntry: async () => {},
  };
}

function makeStore() {
  return create(immer((...a) => ({ ...stubSlice(...a), ...createAiSlice(...a) })));
}

/** Simulate the user opening a different settlement mid-generation. */
function switchToSaveB(store) {
  store.setState((s) => {
    s.activeSaveId = 'save.b';
    // Save B has no AI prose — its on-screen view is the raw (cleared) state.
    s.aiSettlement = null;
    s.aiDailyLife = null;
    s.showNarrative = false;
  });
}

describe('aiSlice — active-save guard on AI generation success', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    armGate();
  });

  // THE SWITCHED-AWAY NARRATION, RULED (the twenty-fifth chair, 2026-12-22): "what arrived is kept"; the owner was told. This
  // note left the question to the owner (master merge W6): keep the run's text, or throw it away. OLD it was thrown away; NEW
  // save A holds it, save B does not, and B's page is untouched. The balance is not taken from the run: it is read again
  // from the server. A progression keeps the earlier way (no page calls it). Master's folding of daily life into a
  // narration is not taken: no aiDailyLife assertion appears on the narrative path here.

  test('requestNarrative does not overwrite the now-open settlement view', async () => {
    const store = makeStore();
    const pending = store.getState().requestNarrative('save.a');

    // User switches to save B while the generate call is still in flight.
    switchToSaveB(store);
    gateResolve();
    await pending;

    const st = store.getState();
    // B's view must stay raw — A's prose must NOT bleed in.
    expect(st.activeSaveId).toBe('save.b');
    expect(st.aiSettlement).toBeNull();
    expect(st.aiDailyLife).toBeNull();
    expect(st.showNarrative).toBe(false);
    // The lock frees either way.
    expect(st.aiLoading).toBe(false);
    // The run's own figure is NOT committed: the balance is the server's to say, and is read again.
    expect(st.creditBalance).toBe(100);
    // RE-AIMED (2026-12-22): save A holds what was written for it, once, and save B nothing.
    const kept = savesUpdate.mock.calls.filter((c) => c[0] === 'save.a');
    expect(kept).toHaveLength(1);
    expect(kept[0][1].aiData).toMatchObject({ aiSettlement: { thesis: 'A-thesis' }, narrativeMode: 'narrated' });
    expect(savesUpdate.mock.calls.some((c) => c[0] === 'save.b')).toBe(false);
  });

  test('requestNarrative DOES write the view when the same save is still active', async () => {
    const store = makeStore();
    const pending = store.getState().requestNarrative('save.a');
    // No switch — resolve immediately.
    gateResolve();
    await pending;

    const st = store.getState();
    expect(st.aiSettlement).toMatchObject({ thesis: 'A-thesis' });
    expect(st.showNarrative).toBe(true);
    // A narrative run does not produce daily life (see the note above).
    expect(st.aiDailyLife).toBeNull();
  });

  test('requestProgression does not overwrite the now-open settlement view', async () => {
    const store = makeStore();
    // Progression requires an existing narrative on the active save.
    store.setState((s) => { s.aiSettlement = { thesis: 'prior' }; });

    const pending = store.getState().requestProgression('save.a', {
      changeType: 'minor',
      changeLabel: 'tweak',
    });

    switchToSaveB(store);
    gateResolve();
    await pending;

    const st = store.getState();
    expect(st.aiSettlement).toBeNull();
    expect(st.showNarrative).toBe(false);
    expect(st.aiLoading).toBe(false);
    // A progression left behind is still thrown away (see the note above).
    expect(st.creditBalance).toBe(100);
  });
});

/**
 * THE PINS LEFT (the owner's words of 22:31 UTC on 2026-12-21, "Please remove the pins."): a save may still hold the list
 * it stored; neither narration request carries it, so a person pinned earlier is narrated like every other.
 */
describe('aiSlice: a narration request from a save that still holds old pins carries none', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    armGate();
    gateResolve();
  });
  const pinnedStore = () => {
    const store = makeStore();
    store.setState((s) => { s.savedSettlements[0].aiData = { pinnedNpcs: ['npc-1'], dossierNotes: { aiGuidance: 'Keep it grim.' } }; });
    return store;
  };
  /** The one request sent, its options; the save's own guidance is the anchor that the save's ai_data was read. */
  const sent = (type) => {
    expect(generateNarrative).toHaveBeenCalledTimes(1);
    const [kind, , saveId, opts] = generateNarrative.mock.calls[0];
    expect([kind, saveId, opts.aiGuidance]).toEqual([type, 'save.a', 'Keep it grim.']);
    return opts;
  };

  test('the narrative request', async () => {
    const store = pinnedStore();
    await store.getState().requestNarrative('save.a');
    expect(Object.keys(sent('narrative')).length).toBeGreaterThan(0);
    expect(sent('narrative')).not.toHaveProperty('pinnedNpcIds'); // anchored: the same request body is found to hold fields on the line above
  });

  test('the progression request', async () => {
    const store = pinnedStore();
    store.setState((s) => { s.aiSettlement = { thesis: 'prior' }; });
    await store.getState().requestProgression('save.a', { changeType: 'minor', changeLabel: 'tweak' });
    expect(Object.keys(sent('progression')).length).toBeGreaterThan(0);
    expect(sent('progression')).not.toHaveProperty('pinnedNpcIds'); // anchored: the same request body is found to hold fields on the line above
  });
});
