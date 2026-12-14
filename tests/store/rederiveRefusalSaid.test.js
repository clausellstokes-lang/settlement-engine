/**
 * rederiveRefusalSaid.test.js — ENGINE-CURE 16, unit B (the second reader's row S1): THE DM LAYER'S
 * RE-DERIVE SAYS WHAT THE SERVICE REFUSES.
 *
 * The re-derive (`editSlice.js :: applyRosterDecreesAtTick`, the lane's `regenerateWithLayer`) used
 * to swallow every rejection: nothing minted, nothing written, nothing said. THE GUARANTEE:
 *   - a refusal because the account is not active is SAID, in the re-roll's own sentence
 *     (`refusals.accountInactiveReroll`: the settlement is unchanged), and nothing is written;
 *   - a refusal because the session was superseded hands the page to the sign-out notice
 *     (`evictSession`), as the forge and the re-roll do, and records no refusal of its own;
 *   - every other failure ends as it ended before: nothing minted, nothing written, nothing said.
 *
 * The caller stands behind the Realm's door (its only pages are the Realm and the Surveyor's
 * autonomy stage, both closed in this release), so it is armed here, at the store action, and no
 * door is opened. The world is the real pipeline's, the decree is staged by the store's own door
 * and the tick is EM-E1's real hook; only the lane's answer is replaced, by the service's typed
 * rejections.
 *
 * @enforced-by this test
 */

import { describe, expect, it, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

vi.mock('../../src/lib/saves.js', () => ({
  saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false },
}));

// The real lane module, its run replaced by the rejection each arm names; every other export real.
const lane = vi.hoisted(() => ({ rejectWith: /** @type {unknown} */ (null), calls: 0 }));
vi.mock('../../src/store/settlementRederiveAction.js', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, regenerateWithLayer: async () => { lane.calls += 1; throw lane.rejectWith; } };
});

import { poolValues } from '../../src/domain/edit/pools.js';
import { applyDecreesToSaves } from '../../src/domain/worldPulse/decreeHook.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import {
  addOpPayloadFor, applyRosterDecreesAtTick, selectDecrees, stageAddDecreeIntent,
} from '../../src/store/editSlice.js';

const SAVE_ID = 'save-ec16-rederive';
const SEED = 'golden-master-v3';
const NOW = '2026-12-11T12:00:00.000Z';
const TICK_REF = 'world_pulse.campaign-ec16.1';
const CONFIG = Object.freeze({ settType: 'thorp', culture: 'germanic', terrain: 'grassland' });
const WORLD = generateSettlementPipeline({ ...CONFIG }, null, { seed: SEED, customContent: {} });

/** The service's typed rejections, as the transport carries them (`engineRemote.js`). */
const INACTIVE = Object.assign(new Error('refused'), { code: 'engine_refused', status: 403, serverError: 'Account is not active' });
const SUPERSEDED = Object.assign(new Error('refused'), { code: 'engine_refused', status: 401, serverError: 'session_superseded' });
const UNAVAILABLE = Object.assign(new Error('unavailable'), { code: 'engine_unavailable' });
const FORBIDDEN = Object.assign(new Error('refused'), { code: 'engine_refused', status: 403, serverError: 'forbidden' });

function makeStore() {
  const evictSession = vi.fn();
  const store = create(immer((...a) => ({
    auth: { user: null, tier: 'free', loading: false },
    config: { ...CONFIG }, institutionToggles: {}, categoryToggles: {},
    goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null,
    campaigns: [], campaignsLoaded: true,
    isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {},
    ...createSettlementSlice(...a),
    lastRefusal: null,
    evictSession,
  })));
  store.setState((state) => {
    state.settlement = structuredClone(WORLD);
    state.savedSettlements = [{
      id: SAVE_ID, name: WORLD.name, tier: WORLD.tier, config: { ...CONFIG },
      settlement: structuredClone(WORLD),
      campaignState: { phase: 'draft', eventLog: [], systemState: {}, editedAt: null },
      timestamp: '2020-01-01T00:00:00.000Z',
    }];
    state.activeSaveId = SAVE_ID;
    state.phase = 'draft';
  });
  return { store, evictSession };
}

const poolsFor = (cardType, world) => Object.fromEntries(addOpPayloadFor(cardType)
  .filter((row) => typeof row.pool === 'string')
  .map((row) => [row.pool, poolValues(row.pool, world)]));

/** One decree staged by the store's own door, EM-E1's real tick, then the roster half (the re-derive). */
async function tickWithRejection(rejection) {
  const { store, evictSession } = makeStore();
  const world = store.getState().settlement;
  const staged = stageAddDecreeIntent(store.getState, store.setState, {
    cardType: 'npc', values: { name: 'Edda Newcombe', role: poolValues('npc.role', world)[0] },
    pools: poolsFor('npc', world), orderedAt: NOW,
  });
  expect(staged.ok, 'the decree is staged').toBe(true);
  const save = { id: SAVE_ID, settlement: { decrees: selectDecrees(store.getState()) } };
  const applied = applyDecreesToSaves({ tick: 1 }, [save], TICK_REF, { now: NOW });
  store.setState((state) => { state.settlement.decrees = applied.saves[0].settlement.decrees; });
  const before = JSON.stringify({ live: store.getState().settlement, row: store.getState().savedSettlements[0].settlement });
  lane.rejectWith = rejection;
  lane.calls = 0;
  const receipt = await applyRosterDecreesAtTick(store.getState, store.setState, { saveId: SAVE_ID });
  const after = JSON.stringify({ live: store.getState().settlement, row: store.getState().savedSettlements[0].settlement });
  return {
    laneRan: lane.calls,
    minted: receipt.minted,
    written: after !== before,
    said: store.getState().lastRefusal,
    evicted: evictSession.mock.calls.length,
  };
}

describe('ENGINE-CURE 16 unit B: the DM layer\'s re-derive says what the service refuses', () => {
  it('THE DM LAYER\'S RE-DERIVE, REFUSED BECAUSE THE ACCOUNT IS NOT ACTIVE, IS SAID in the re-roll\'s own sentence; nothing is written', async () => {
    expect(await tickWithRejection(INACTIVE)).toEqual({
      laneRan: 1, minted: [], written: false, said: { reason: 'accountInactiveReroll', vars: null, at: null }, evicted: 0,
    });
  }, 120_000);

  it('THE DM LAYER\'S RE-DERIVE, REFUSED BECAUSE THE SESSION WAS SUPERSEDED, HANDS THE PAGE TO THE SIGN-OUT NOTICE and records no refusal of its own; nothing is written', async () => {
    expect(await tickWithRejection(SUPERSEDED)).toEqual({
      laneRan: 1, minted: [], written: false, said: null, evicted: 1,
    });
  }, 120_000);

  for (const [name, rejection] of [['the service unavailable', UNAVAILABLE], ['another refusal', FORBIDDEN], ['a failure with no code', new Error('boom')]]) {
    it(`the DM layer's re-derive, failing otherwise (${name}), ends as before: nothing minted, nothing written, nothing said`, async () => {
      expect(await tickWithRejection(rejection)).toEqual({
        laneRan: 1, minted: [], written: false, said: null, evicted: 0,
      });
    }, 120_000);
  }
});
