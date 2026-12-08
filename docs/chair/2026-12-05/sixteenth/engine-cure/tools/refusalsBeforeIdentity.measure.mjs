/**
 * ENGINE-CURE 4, unit B's MEASURE: what the forge and both section re-rolls SAY when the engine
 * service refuses a signed-in caller before it is identified (a session that is no longer the
 * account's; an account that is not active), and whether anything is written.
 *
 * Not a test (no `.test.` in its name). Run:
 *   MEASURE=refusalsBeforeIdentity.measure.mjs OUT=<file.jsonl> npx vitest run \
 *     --config docs/chair/2026-12-05/sixteenth/engine-cure/tools/vitest.tools.config.mjs
 *
 * The refusal is the transport's own: the real `runRemoteGeneration` / `runRemoteRegenSection`
 * fed a fetch that answers the function's own status and body, so the typed rejection is exact.
 * The forge: the real generation lane (`generateSettlementAction`) with the engine seam
 * rejecting with that typed error; what `lastRefusal` holds and its words; what the hero's
 * catch would print (`HomeHero.jsx`: nothing when `engineRefusalOf` names the failure, else
 * `errors.forgeStart`). The re-rolls: the store's own `regenSection` with the switch on.
 */
import { describe, it, beforeAll, vi } from 'vitest';
import { appendFileSync } from 'node:fs';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

const OUT = process.env.OUT || 'refusalsBeforeIdentity.rows.jsonl';
const R = '../../../../../../src';

const engine = vi.hoisted(() => ({ run: null }));
vi.mock('../../../../../../src/lib/generationClient.js', () => ({ runGeneration: (...a) => engine.run(...a) }));
const persisted = vi.hoisted(() => []);
vi.mock('../../../../../../src/store/campaignSliceShared.js', async (orig) => {
  const real = /** @type {any} */ (await orig());
  return { ...real, persistSaveUpdate: (id) => { persisted.push(id); return Promise.resolve(true); } };
});

import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { createSettlementSlice } from '../../../../../../src/store/settlementSlice.js';
import { refusalCopy } from '../../../../../../src/components/primitives/RefusalNotice.jsx';
import { engineRefusalOf } from '../../../../../../src/lib/engineRefusal.js';
import { runRemoteGeneration } from '../../../../../../src/lib/engineRemote.js';
import { t } from '../../../../../../src/copy/index.js';

const URL_ = 'https://measure.functions/engine-generate';
const REFUSALS = {
  'a session that is no longer the account\'s (401)': async () => ({ ok: false, status: 401, json: async () => ({ error: 'session_superseded' }) }),
  'an account that is not active (403)': async () => ({ ok: false, status: 403, json: async () => ({ error: 'Account is not active' }) }),
};
const row = (o) => appendFileSync(OUT, JSON.stringify(o) + '\n');
const words = (rec) => { const c = rec ? refusalCopy(rec.reason, rec.vars ?? null) : null; return c ? `${c.rubric} | ${c.body}` : null; };

let world;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  world = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'ec4-measure-b' });
}, 120_000);

const stubSlice = () => ({
  auth: { user: { id: 'u' }, tier: 'free', loading: false },
  config: { settType: 'village', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' },
  customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true,
  setCampaignRegionalGraph: () => {}, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50,
  setPurchaseModalOpen: () => {}, setActivePricingMoment: () => {},
});

describe('unit B measure', () => {
  it('the forge', async () => {
    const { generateSettlementAction } = await import(`${R}/store/settlementGenerateAction.js`);
    for (const [label, fetchImpl] of Object.entries(REFUSALS)) {
      const typed = await runRemoteGeneration({ seed: 's', config: { settType: 'town' } }, { fetchImpl, url: URL_, getAccessToken: async () => 'tok' })
        .then(() => null, (e) => e);
      engine.run = async () => { throw typed; };
      const state = {
        config: { settType: 'town' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {},
        importedNeighbour: null, settlement: null, locks: null, activeSaveId: null, randomSliderMode: false,
        auth: { tier: 'free', user: { id: 'u' } }, lastRefusal: null,
        maxAllowedTier: () => 'capital', minAllowedTier: () => 'thorp', isTierAllowed: () => true, isTierBelowFloor: () => false,
      };
      let rejected = false;
      try { await generateSettlementAction((fn) => fn(state), () => state, 's', undefined); } catch { rejected = true; }
      row({
        surface: 'forge', label, typed: { code: typed?.code, status: typed?.status, serverError: typed?.serverError },
        rejected, said: state.lastRefusal?.reason ?? null, words: words(state.lastRefusal),
        heroPrints: engineRefusalOf(typed) ? null : t('errors.forgeStart'), townWritten: state.settlement !== null,
      });
    }
  }, 120_000);

  it('the two re-rolls', async () => {
    for (const section of ['npcs', 'history']) {
      for (const [label, fetchImpl] of Object.entries(REFUSALS)) {
        vi.stubEnv('VITE_ENGINE_REMOTE', 'true');
        vi.stubEnv('VITE_ENGINE_GENERATE_URL', URL_);
        const realFetch = globalThis.fetch; globalThis.fetch = fetchImpl; persisted.length = 0;
        const saved = [];
        const store = create(immer((...a) => ({ ...stubSlice(...a), ...createSettlementSlice(...a), updateSavedSettlement: (id) => { saved.push(id); } })));
        store.setState((s) => { s.settlement = structuredClone(world); s.phase = 'draft'; s.locks = {}; s.activeSaveId = 'save-b'; });
        const before = JSON.stringify(store.getState().settlement);
        let rejected = false; let value;
        try { value = await store.getState().regenSection(section); } catch { rejected = true; } finally { globalThis.fetch = realFetch; vi.unstubAllEnvs(); }
        const rec = store.getState().lastRefusal;
        row({
          surface: `reroll ${section}`, label, rejected, envelopeCode: value?.before?.code ?? null, said: rec?.reason ?? null, words: words(rec),
          townWritten: JSON.stringify(store.getState().settlement) !== before, savedInMemory: saved.length, persisted: persisted.length,
        });
      }
    }
  }, 120_000);
});
