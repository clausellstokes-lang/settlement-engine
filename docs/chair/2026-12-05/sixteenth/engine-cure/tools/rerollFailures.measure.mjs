/**
 * ENGINE-CURE 3, part 1's MEASURE: what a failed section re-roll does today.
 *
 * Not a test (no `.test.` in its name; the repository's suite never collects it). Run:
 *   MEASURE=rerollFailures.measure.mjs npx vitest run \
 *     --config docs/chair/2026-12-05/sixteenth/engine-cure/tools/vitest.tools.config.mjs
 * It appends one JSON line per case to the file named by OUT (default: rerollFailures.rows.jsonl
 * in the working directory). The repository's config silences the console, so rows go to a file.
 *
 * THE PATH MEASURED IS THE BUTTONS' OWN: `store.getState().regenSection(section)`, the call
 * `OutputContainer.jsx :: onRegenerate` hands both re-roll buttons, with the engine switch read
 * from the build env (`VITE_ENGINE_REMOTE`, stubbed per case) and the service's URL from
 * `VITE_ENGINE_GENERATE_URL`; the network is `globalThis.fetch`, replaced by one this tool
 * controls. The store is the real settlement slice. The town is hydrated as a save
 * (`activeSaveId` set) so a write to the save would be seen: the in-memory save
 * (`updateSavedSettlement`, a spy on the stub) and the durable one (`persistSaveUpdate`, a spy
 * over the real module).
 *
 * Per case: whether the store's promise rejects (the buttons have no catch, so a rejection goes
 * on to the page's global handler) and with which code; what `lastRefusal` holds and the words
 * `RefusalNotice` would print for it; whether the town, the in-memory save and the durable save
 * were written.
 *
 * LOCAL: the switch off, and the local pass made to throw (the pipeline door mocked), to see
 * whether a failed local re-roll says a sentence today.
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { appendFileSync } from 'node:fs';

const OUT = process.env.OUT || 'rerollFailures.rows.jsonl';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

const ctl = vi.hoisted(() => ({ localThrows: false, persisted: [] }));

vi.mock('../../../../../../src/lib/localPipeline.js', async (orig) => {
  const real = /** @type {any} */ (await orig());
  return {
    ...real,
    loadLocalPipeline: async () => {
      // The lane caches the loaded bag, so the switch is read at CALL time, not load time.
      const pipe = await real.loadLocalPipeline();
      const maybe = (fn) => (...args) => {
        if (ctl.localThrows) throw new Error('measure: the local pass threw');
        return fn(...args);
      };
      return { ...pipe, regenNPCsPipeline: maybe(pipe.regenNPCsPipeline), regenHistoryPipeline: maybe(pipe.regenHistoryPipeline) };
    },
  };
});

vi.mock('../../../../../../src/store/campaignSliceShared.js', async (orig) => {
  const real = /** @type {any} */ (await orig());
  return {
    ...real,
    persistSaveUpdate: (id, partial) => { ctl.persisted.push(id); return Promise.resolve(true); },
  };
});

import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { createSettlementSlice } from '../../../../../../src/store/settlementSlice.js';
import { refusalCopy } from '../../../../../../src/components/primitives/RefusalNotice.jsx';

const URL_ = 'https://measure.functions/engine-generate';

/** The failures, each as the fetch answers it. */
const FAILURES = {
  'size 413': async () => ({ ok: false, status: 413, json: async () => ({ error: 'payload_too_large', maxBytes: 1048576 }) }),
  'other 4xx (400)': async () => ({ ok: false, status: 400, json: async () => ({ error: 'bad_request' }) }),
  'other 4xx (401)': async () => ({ ok: false, status: 401, json: async () => ({ error: 'unauthorized' }) }),
  '5xx (503)': async () => ({ ok: false, status: 503, json: async () => ({ error: 'unavailable' }) }),
  '5xx (500)': async () => ({ ok: false, status: 500, json: async () => { throw new SyntaxError('not json'); } }),
  'unreadable: 200, not JSON': async () => ({ ok: true, status: 200, json: async () => { throw new SyntaxError('Unexpected token <'); } }),
  'unreadable: 200, no parts': async () => ({ ok: true, status: 200, json: async () => ({ engineVersion: 'x', generatedAt: 'y' }) }),
  'unreadable: 200, parts empty': async () => ({ ok: true, status: 200, json: async () => ({ parts: {}, engineVersion: 'x' }) }),
  'thrown fetch': async () => { throw new TypeError('Failed to fetch'); },
  'said today: 429': async () => ({ ok: false, status: 429, json: async () => ({ error: 'rate_limited' }) }),
  'said today: 409 retired': async () => ({ ok: false, status: 409, json: async () => ({ error: 'engine_version_retired', engineVersion: 'z' }) }),
};

const stubSlice = () => ({
  auth: { user: null, tier: 'free', loading: false },
  config: { settType: 'village', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' },
  customContent: {},
  importedNeighbour: null,
  campaigns: [],
  campaignsLoaded: true,
  setCampaignRegionalGraph: () => {},
  isTierAllowed: () => true,
  canSave: () => true,
  maxSaves: () => 50,
  setPurchaseModalOpen: () => {},
  setActivePricingMoment: () => {},
});

let world;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  world = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'ec3-measure-0' });
}, 120_000);

function storeHolding(settlement) {
  const saved = [];
  const store = create(immer((...a) => ({
    ...stubSlice(...a),
    ...createSettlementSlice(...a),
    updateSavedSettlement: (id) => { saved.push(id); },
  })));
  store.setState((s) => {
    s.settlement = structuredClone(settlement); s.phase = 'draft'; s.locks = {}; s.activeSaveId = 'save-1';
  });
  return { store, saved };
}

async function measure(label, section, { remote, fetchImpl }) {
  vi.stubEnv('VITE_ENGINE_REMOTE', remote ? 'true' : '');
  vi.stubEnv('VITE_ENGINE_GENERATE_URL', URL_);
  const realFetch = globalThis.fetch;
  globalThis.fetch = fetchImpl || (async () => { throw new Error('measure: no fetch expected'); });
  ctl.persisted.length = 0;
  const { store, saved } = storeHolding(world);
  const townBefore = JSON.stringify(store.getState().settlement);
  let outcome;
  try {
    const value = await store.getState().regenSection(section);
    outcome = { rejects: false, resolved: value === undefined ? 'undefined' : JSON.stringify(value).slice(0, 120) };
  } catch (error) {
    outcome = { rejects: true, code: error?.code ?? null, status: error?.status ?? null, message: String(error?.message ?? error) };
  } finally {
    globalThis.fetch = realFetch;
    vi.unstubAllEnvs();
  }
  // Let the fire-and-forget persistence settle.
  await new Promise((r) => setTimeout(r, 20));
  const s = store.getState();
  const said = s.lastRefusal ? refusalCopy(s.lastRefusal.reason, s.lastRefusal.vars ?? null) : null;
  const row = {
    label, section, remote,
    ...outcome,
    lastRefusal: s.lastRefusal ? { reason: s.lastRefusal.reason, at: s.lastRefusal.at } : null,
    says: said ? `${said.rubric} | ${said.body}` : null,
    townWritten: JSON.stringify(s.settlement) !== townBefore,
    savedInMemory: saved.length,
    persisted: ctl.persisted.length,
    sessionRegenCount: s.sessionRegenCount ?? 0,
    delta: s.lastRegenerationDelta != null,
  };
  appendFileSync(OUT, `${JSON.stringify(row)}\n`);
  return row;
}

describe('ENGINE-CURE 3 part 1: what a failed section re-roll does today', () => {
  it('remote, every failure kind, both sections; then a remote success; then local', async () => {
    for (const section of ['npcs', 'history']) {
      for (const [label, fetchImpl] of Object.entries(FAILURES)) {
        await measure(label, section, { remote: true, fetchImpl });
      }
    }
    // A local re-roll that fails (the switch off; the pass throws).
    ctl.localThrows = true;
    for (const section of ['npcs', 'history']) await measure('local: the pass throws', section, { remote: false });
    ctl.localThrows = false;
    // Controls: a local success writes the town and the save.
    for (const section of ['npcs', 'history']) await measure('local: success (control)', section, { remote: false });
    expect(true).toBe(true);
  }, 600_000);
});
