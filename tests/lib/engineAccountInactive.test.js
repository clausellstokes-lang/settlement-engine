/**
 * engineAccountInactive.test.js — A REFUSAL THAT SAYS THE ACCOUNT IS NOT ACTIVE SAYS SO
 * (ENGINE-CURE 5, unit B2).
 *
 * The engine service refuses an account that is not active with its own marker in the body. The
 * guarantee: on that marker, and only on it, the forge says that the forge needs an active account
 * and that no settlement was made, and each section re-roll says the same need and that the
 * settlement is unchanged. Neither advises trying again. A 403 without the marker is said exactly
 * as before (the control arms).
 *
 * The rejection is the transport's own: the real `runRemoteGeneration` and the re-roll's real
 * fetch fed the function's own status and body. The forge is the real generation lane (the hero
 * leaves a failure `engineRefusalOf` names to the lane's notice); the re-rolls are the store's
 * own `regenSection` with the switch on.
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
import { engineRefusalOf } from '../../src/lib/engineRefusal.js';
import { refusalCopy } from '../../src/components/primitives/RefusalNotice.jsx';

const URL_ = 'https://test.functions/engine-generate';
const INACTIVE = async () => ({ ok: false, status: 403, json: async () => ({ error: 'Account is not active' }) });
const PLAIN_403 = async () => ({ ok: false, status: 403, json: async () => ({ error: 'Forbidden' }) });

let world;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  world = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'ec5-b2' });
}, 120_000);

async function forge(fetchImpl) {
  const typed = await runRemoteGeneration({ seed: 's', config: { settType: 'town' } },
    { fetchImpl, url: URL_, getAccessToken: async () => 'tok' }).then(() => null, (e) => e);
  expect(typed?.code, 'the transport rejected typed').toBe('engine_refused');
  engine.run = async () => { throw typed; };
  const state = {
    config: { settType: 'town' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {},
    importedNeighbour: null, settlement: null, locks: null, activeSaveId: null, randomSliderMode: false,
    auth: { tier: 'free', user: { id: 'u' } }, lastRefusal: null,
    maxAllowedTier: () => 'capital', minAllowedTier: () => 'thorp', isTierAllowed: () => true, isTierBelowFloor: () => false,
  };
  let thrown = null;
  try { await generateSettlementAction((fn) => fn(state), () => state, 's', undefined); } catch (e) { thrown = e; }
  return { state, thrown, typed };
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
  const store = create(immer((...a) => ({
    ...stubSlice(...a), ...createSettlementSlice(...a), updateSavedSettlement: (id) => { saved.push(id); },
  })));
  store.setState((s) => { s.settlement = structuredClone(world); s.phase = 'draft'; s.locks = {}; s.activeSaveId = 'save-b2'; });
  const before = JSON.stringify(store.getState().settlement);
  let value; let rejected = false;
  try { value = await store.getState().regenSection(section); } catch { rejected = true; } finally {
    globalThis.fetch = realFetch; vi.unstubAllEnvs();
  }
  const s = store.getState();
  return {
    value, rejected, said: s.lastRefusal,
    townWritten: JSON.stringify(s.settlement) !== before, saved: saved.length, persisted: persisted.length,
  };
}

const words = (rec) => { const c = rec ? refusalCopy(rec.reason, rec.vars ?? null) : null; return c ? `${c.rubric} | ${c.body}` : null; };

describe('B2: the account that is not active', () => {
  it('the forge says the account is not active, and no settlement was made', async () => {
    const { state, typed } = await forge(INACTIVE);
    expect(words(state.lastRefusal)).toBe('Account not active | The forge needs an active account, so no settlement was made.');
    expect(engineRefusalOf(typed), 'the hero leaves it to the lane\'s notice').not.toBeNull();
    expect(state.settlement, 'no settlement was made').toBeNull();
  }, 120_000);

  for (const section of ['npcs', 'history']) {
    it(`the ${section} re-roll says the account is not active, and the settlement is unchanged`, async () => {
      const r = await reroll(section, INACTIVE);
      expect(words(r.said)).toBe('Account not active | The forge needs an active account, so the settlement is unchanged.');
      expect(r.rejected, 'the failure ends in the lane').toBe(false);
      expect(r.townWritten, 'the town is unchanged').toBe(false);
      expect(r.saved + r.persisted, 'nothing saved').toBe(0);
    }, 120_000);
  }

  it('control, the forge: a 403 without the marker says what it says today', async () => {
    const { state, typed } = await forge(PLAIN_403);
    expect(state.lastRefusal?.reason).toBe(REFUSAL_REASONS.GENERATION_FAILED);
    expect(engineRefusalOf(typed)).toBeNull();
  }, 120_000);

  for (const section of ['npcs', 'history']) {
    it(`control, the ${section} re-roll: a 403 without the marker says what it says today`, async () => {
      const r = await reroll(section, PLAIN_403);
      expect(r.said?.reason).toBe(REFUSAL_REASONS.REROLL_FAILED);
      expect(r.townWritten).toBe(false);
    }, 120_000);
  }
});
