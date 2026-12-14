/**
 * engineSessionSuperseded.test.js — A REFUSAL THAT SAYS THE SESSION WAS SUPERSEDED DOES WHAT THE
 * PRODUCT ALREADY DOES WHEN A SESSION IS SUPERSEDED (ENGINE-CURE 5, unit B1).
 *
 * The engine service answers a session that another device has since claimed with its own marker
 * in the body. The guarantee: on that marker, and only on it, the forge and both section re-rolls
 * hand the page to the store's existing eviction (`authSlice.js :: evictSession`, whose banner
 * says why), record no refusal of their own, and so never advise trying again. A 401 that does
 * not carry the marker is said exactly as before (the control arms).
 *
 * The rejection is the transport's own: the real `runRemoteGeneration` and the re-roll's real
 * fetch fed the function's own status and body. The forge is the real generation lane; the
 * re-rolls are the store's own `regenSection` with the switch on.
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

const engine = vi.hoisted(() => ({ run: null }));
vi.mock('../../src/lib/generationClient.js', () => ({ runGeneration: (...a) => engine.run(...a) }));
const persisted = vi.hoisted(() => []);
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => {
  const real = /** @type {Record<string, unknown>} */ (await importOriginal());
  return { ...real, persistSaveUpdate: (id) => { persisted.push(id); return Promise.resolve(true); } };
});

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { generateSettlementAction } from '../../src/store/settlementGenerateAction.js';
import { runRemoteGeneration } from '../../src/lib/engineRemote.js';
import { REFUSAL_REASONS } from '../../src/lib/refusalReasons.js';

const URL_ = 'https://test.functions/engine-generate';
const SUPERSEDED = async () => ({ ok: false, status: 401, json: async () => ({ error: 'session_superseded' }) });
const PLAIN_401 = async () => ({ ok: false, status: 401, json: async () => ({ error: 'Unauthorized' }) });

let world;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  world = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'ec5-b1' });
}, 120_000);

async function forge(fetchImpl) {
  const typed = await runRemoteGeneration({ seed: 's', config: { settType: 'town' } },
    { fetchImpl, url: URL_, getAccessToken: async () => 'tok' }).then(() => null, (e) => e);
  expect(typed?.code, 'the transport rejected typed').toBe('engine_refused');
  engine.run = async () => { throw typed; };
  const evictSession = vi.fn();
  const state = {
    config: { settType: 'town' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {},
    importedNeighbour: null, settlement: null, locks: null, activeSaveId: null, randomSliderMode: false,
    auth: { tier: 'free', user: { id: 'u' } }, lastRefusal: null, evictSession,
    maxAllowedTier: () => 'capital', minAllowedTier: () => 'thorp', isTierAllowed: () => true, isTierBelowFloor: () => false,
  };
  let thrown = null;
  try { await generateSettlementAction((fn) => fn(state), () => state, 's', undefined); } catch (e) { thrown = e; }
  return { state, evictSession, thrown, typed };
}

const stubSlice = () => ({
  auth: { user: { id: 'u' }, tier: 'free', loading: false },
  config: { settType: 'village', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' },
  customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true,
  setCampaignRegionalGraph: () => {}, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50,
  setPurchaseModalOpen: () => {}, setActivePricingMoment: () => {},
});

async function reroll(section, fetchImpl) {
  vi.stubEnv('VITE_ENGINE_REMOTE', 'true');
  vi.stubEnv('VITE_ENGINE_GENERATE_URL', URL_);
  const realFetch = globalThis.fetch; globalThis.fetch = fetchImpl; persisted.length = 0;
  const saved = [];
  const evictSession = vi.fn();
  const store = create(immer((...a) => ({
    ...stubSlice(...a), ...createSettlementSlice(...a), evictSession, updateSavedSettlement: (id) => { saved.push(id); },
  })));
  store.setState((s) => { s.settlement = structuredClone(world); s.phase = 'draft'; s.locks = {}; s.activeSaveId = 'save-b1'; });
  const before = JSON.stringify(store.getState().settlement);
  let value; let rejected = false;
  try { value = await store.getState().regenSection(section); } catch { rejected = true; } finally {
    globalThis.fetch = realFetch; vi.unstubAllEnvs();
  }
  const s = store.getState();
  return {
    value, rejected, evictSession, said: s.lastRefusal,
    townWritten: JSON.stringify(s.settlement) !== before, saved: saved.length, persisted: persisted.length,
  };
}

describe('B1: the session that is no longer the account\'s', () => {
  it('the forge: the eviction speaks, the lane records nothing that says try again', async () => {
    const { state, evictSession, thrown, typed } = await forge(SUPERSEDED);
    expect(evictSession, 'the store\'s own eviction ran once').toHaveBeenCalledTimes(1);
    expect(state.lastRefusal, 'no refusal of the lane\'s own (its words advise trying again)').toBeNull();
    expect(thrown, 'the throw still propagates, as before').toBe(typed);
    expect(state.settlement, 'no settlement was made').toBeNull();
  }, 120_000);

  for (const section of ['npcs', 'history']) {
    it(`the ${section} re-roll: the eviction speaks, nothing is written, nothing says try again`, async () => {
      const r = await reroll(section, SUPERSEDED);
      expect(r.evictSession, 'the store\'s own eviction ran once').toHaveBeenCalledTimes(1);
      expect(r.said, 'no refusal of the lane\'s own').toBeNull();
      expect(r.rejected, 'the failure ends in the lane').toBe(false);
      expect(r.value?.ok, 'a refusal envelope').toBe(false);
      expect(r.townWritten, 'the town is unchanged').toBe(false);
      expect(r.saved + r.persisted, 'nothing saved').toBe(0);
    }, 120_000);
  }

  it('control, the forge: a 401 without the marker says what it says today', async () => {
    const { state, evictSession } = await forge(PLAIN_401);
    expect(evictSession).not.toHaveBeenCalled();
    expect(state.lastRefusal?.reason).toBe(REFUSAL_REASONS.GENERATION_FAILED);
  }, 120_000);

  for (const section of ['npcs', 'history']) {
    it(`control, the ${section} re-roll: a 401 without the marker says what it says today`, async () => {
      const r = await reroll(section, PLAIN_401);
      expect(r.evictSession).not.toHaveBeenCalled();
      expect(r.said?.reason).toBe(REFUSAL_REASONS.REROLL_FAILED);
      expect(r.townWritten).toBe(false);
    }, 120_000);
  }
});
