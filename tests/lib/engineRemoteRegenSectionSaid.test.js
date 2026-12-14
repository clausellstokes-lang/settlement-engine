/**
 * engineRemoteRegenSectionSaid.test.js — A SECTION RE-ROLL THROUGH THE ENGINE SERVICE NEVER
 * FAILS IN SILENCE (ENGINE-CURE 3; the chair's T-3, under the engine order's third guarantee).
 *
 * MEASURED FIRST (ENGINE-CURE 2's part A; this seat's part 1, by the real store and a fetch the
 * test controls): a re-roll of a town made with every toggle forced posts a body over the
 * function's whole-body cap, the function answers 413, the transport turns it into
 * `engine_refused`, and the re-roll's lane said nothing for it, nor for any other 4xx, nor for a
 * reply it could not read; the rejection went on past the two re-roll buttons (they do not
 * catch) to the page's global handler. The reader saw nothing happen.
 *
 * THE GUARANTEE, held here on both sections, through the store's own `regenSection` (the call
 * `OutputContainer.jsx :: onRegenerate` hands both buttons), the switch read from the build env
 * and the network a fetch this file controls:
 *   (a) a failure that had a sentence of its own says it, as before;
 *   (b) a refusal for size says its own sentence (the general advice to try again is false);
 *   (c) any other failure says the re-roll's general failure, a server failure and a thrown
 *       fetch among them (ENGINE-CURE 4, unit A: those said the generation's sentence);
 *   and in each, the store's promise settles (nothing goes on unhandled) with a refusal envelope;
 *   (d) in every case nothing is written to the town, the in-memory save or the durable save.
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

const persisted = vi.hoisted(() => []);
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => {
  const real = /** @type {Record<string, unknown>} */ (await importOriginal());
  return { ...real, persistSaveUpdate: (id) => { persisted.push(id); return Promise.resolve(true); } };
});

import { generateSettlementPipeline, regenHistoryPipeline, regenNPCsPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { regenSectionAction } from '../../src/store/settlementRegenAction.js';
import { REFUSAL_REASONS } from '../../src/lib/refusalReasons.js';
import { refusalCopy } from '../../src/components/primitives/RefusalNotice.jsx';
import { t } from '../../src/copy/index.js';

const URL_ = 'https://stub.functions/engine-generate';
const SECTIONS = ['npcs', 'history'];

const reply = (status, body) => async () => ({ ok: status >= 200 && status < 300, status, json: async () => body });
const unreadable = (status) => async () => ({
  ok: status >= 200 && status < 300, status, json: async () => { throw new SyntaxError('Unexpected token <'); },
});

/** (a) the failures with a sentence of their own, and the reason each is said as. */
const SAID_BEFORE = [
  ['429', reply(429, { error: 'rate_limited' }), 'ENGINE_RATE_LIMITED'],
  ['409 retired', reply(409, { error: 'engine_version_retired', engineVersion: 'z' }), 'ENGINE_VERSION_RETIRED'],
];
/**
 * (c) A SERVER FAILURE AND A THROWN FETCH (ENGINE-CURE 4, unit A; ENGINE CHECK 2 against T-3's
 * clause (c)): the transport types both as the service not reached, whose sentence is the
 * GENERATION's ("no settlement was made"). A re-roll has no sentence of its own for them, so
 * each says the re-roll's general failure, never the generation's.
 */
const SERVER_FAILURE = [
  ['503', reply(503, { error: 'unavailable' })],
  ['500, not JSON', unreadable(500)],
];
const THROWN_FETCH = [
  ['a thrown fetch', async () => { throw new TypeError('Failed to fetch'); }],
];
/** (b) the refusals for size: the function's own 413, and a 413 the platform answers without JSON. */
const SIZE = [
  ['413 payload_too_large', reply(413, { error: 'payload_too_large', maxBytes: 1048576 })],
  ['413, not JSON', unreadable(413)],
];
/** (c) every other failure: another refusal, a reply that cannot be read. */
const OTHER = [
  ['400', reply(400, { error: 'bad_request' })],
  ['401', reply(401, { error: 'unauthorized' })],
  ['403', reply(403, { error: 'forbidden' })],
  ['200, not JSON', unreadable(200)],
  ['200, no parts', reply(200, { engineVersion: 'x', generatedAt: 'y' })],
  ['200, no engineVersion', reply(200, { parts: {} })],
];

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
  world = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'ec3-said-0' });
}, 120_000);

/** A store holding the town as a hydrated save, with the in-memory save's writer spied. */
function storeHolding(settlement) {
  const saved = [];
  const store = create(immer((...a) => ({
    ...stubSlice(...a),
    ...createSettlementSlice(...a),
    updateSavedSettlement: (id) => { saved.push(id); },
  })));
  store.setState((s) => {
    s.settlement = structuredClone(settlement); s.phase = 'draft'; s.locks = {}; s.activeSaveId = 'save-ec3';
  });
  return { store, saved };
}

/**
 * One re-roll through the store's own action, the switch on, the network `fetchImpl`.
 * @returns {Promise<{ settled: boolean, value: any, error: any, store: any, saved: unknown[], townBefore: string }>}
 */
async function rerollThroughStore(section, fetchImpl) {
  vi.stubEnv('VITE_ENGINE_REMOTE', 'true');
  vi.stubEnv('VITE_ENGINE_GENERATE_URL', URL_);
  const realFetch = globalThis.fetch;
  globalThis.fetch = fetchImpl;
  persisted.length = 0;
  const { store, saved } = storeHolding(world);
  const townBefore = JSON.stringify(store.getState().settlement);
  let settled = false; let value; let error;
  try {
    value = await store.getState().regenSection(section);
    settled = true;
  } catch (e) {
    error = e;
  } finally {
    globalThis.fetch = realFetch;
    vi.unstubAllEnvs();
  }
  await new Promise((r) => setTimeout(r, 10));
  return { settled, value, error, store, saved, townBefore };
}

/** The words the dossier's notice prints for the store's record. */
function saidBy(store) {
  const record = store.getState().lastRefusal;
  const copy = record ? refusalCopy(record.reason, record.vars ?? null) : null;
  return copy ? `${copy.rubric} ${copy.body}` : null;
}

/** The arm shared by (a), (b) and (c): said as `reasonKey`, settled, refusal envelope. */
async function saysAndSettles(label, section, fetchImpl, reasonKey) {
  const reason = REFUSAL_REASONS[reasonKey];
  expect(reason, `${reasonKey} is registered`).toBeTypeOf('string');
  const run = await rerollThroughStore(section, fetchImpl);
  expect(run.settled, `${section} ${label}: the re-roll's promise went on rejected (${run.error?.code ?? run.error?.message})`).toBe(true);
  expect(run.value, `${section} ${label}: settled without a refusal envelope`).toMatchObject({ ok: false, action: 'regenSection' });
  expect(run.store.getState().lastRefusal?.reason, `${section} ${label}: said as`).toBe(reason);
  const said = saidBy(run.store);
  const body = t(`refusals.${reason}.body`);
  expect(body, `${reason} has a body`).not.toBe(`refusals.${reason}.body`);
  expect(said, `${section} ${label}`).toContain(body);
  return { run, said };
}

describe('a section re-roll through the engine service never fails in silence', () => {
  it('(a) a failure with a sentence of its own says it, as before, and settles; both sections', async () => {
    for (const section of SECTIONS) {
      for (const [label, fetchImpl, reasonKey] of SAID_BEFORE) {
        await saysAndSettles(label, section, fetchImpl, reasonKey);
      }
    }
  }, 120_000);

  it('(b) a refusal for size says its own sentence, never the general one, and settles; both sections', async () => {
    for (const section of SECTIONS) {
      for (const [label, fetchImpl] of SIZE) {
        const { said } = await saysAndSettles(label, section, fetchImpl, 'REROLL_TOO_LARGE');
        // anchored: `said` is proven above to carry the size sentence; the general advice must not ride with it.
        expect(said, `${section} ${label}`).not.toContain(t('refusals.rerollFailed.body'));
        expect(said, `${section} ${label}`).not.toContain(t('errors.forgeStart')); // anchored: `said` carries the size sentence (above)
      }
    }
  }, 120_000);

  it('(c) any other failure says the re-roll\'s general failure and settles; both sections', async () => {
    for (const section of SECTIONS) {
      for (const [label, fetchImpl] of OTHER) {
        const { said } = await saysAndSettles(label, section, fetchImpl, 'REROLL_FAILED');
        // anchored: `said` is proven above to carry the general sentence; the size one must not ride with it.
        expect(said, `${section} ${label}`).not.toContain(t('refusals.rerollTooLarge.body'));
      }
    }
    // A failure that carries no code at all (here the transport's token seam throws) is a failure too.
    for (const section of SECTIONS) {
      const { store } = storeHolding(world);
      const opts = { fetchImpl: reply(200, {}), url: URL_, getAccessToken: async () => { throw new Error('no code'); } };
      const value = await regenSectionAction(store.setState, store.getState, section, { remote: true, remoteOptions: opts });
      expect(value, `${section}: an uncoded failure settled without a refusal envelope`).toMatchObject({ ok: false });
      expect(store.getState().lastRefusal?.reason, `${section}: an uncoded failure`).toBe(REFUSAL_REASONS.REROLL_FAILED);
    }
  }, 120_000);

  /** (c) for a server failure or a thrown fetch: the general failure, never the generation's sentence. */
  async function saysTheRerollsGeneralFailure(section, cases) {
    for (const [label, fetchImpl] of cases) {
      const { run, said } = await saysAndSettles(label, section, fetchImpl, 'REROLL_FAILED');
      // anchored: `said` is proven above to carry the general sentence; neither the generation's
      // sentence nor the size one may ride with it.
      expect(said, `${section} ${label}`).not.toContain(t('refusals.engineUnavailable.body')); // anchored: `said` carries the general sentence (above)
      expect(said, `${section} ${label}`).not.toContain(t('refusals.rerollTooLarge.body')); // anchored: `said` carries the general sentence (above)
      expect(run.value.before?.code, `${section} ${label}: the envelope's code`).toBe('engine_unavailable');
    }
  }
  it('(c) npcs: a server failure says the re-roll\'s general failure, never the generation\'s sentence', () =>
    saysTheRerollsGeneralFailure('npcs', SERVER_FAILURE), 120_000);
  it('(c) npcs: a thrown fetch says the re-roll\'s general failure, never the generation\'s sentence', () =>
    saysTheRerollsGeneralFailure('npcs', THROWN_FETCH), 120_000);
  it('(c) history: a server failure says the re-roll\'s general failure, never the generation\'s sentence', () =>
    saysTheRerollsGeneralFailure('history', SERVER_FAILURE), 120_000);
  it('(c) history: a thrown fetch says the re-roll\'s general failure, never the generation\'s sentence', () =>
    saysTheRerollsGeneralFailure('history', THROWN_FETCH), 120_000);

  it('(d) in every case nothing is written to the town, the in-memory save or the durable save', async () => {
    const every = [...SAID_BEFORE, ...SERVER_FAILURE, ...THROWN_FETCH, ...SIZE, ...OTHER];
    for (const section of SECTIONS) {
      for (const [label, fetchImpl] of every) {
        const run = await rerollThroughStore(section, fetchImpl);
        expect(JSON.stringify(run.store.getState().settlement), `${section} ${label}: the town was written`).toBe(run.townBefore);
        expect(run.saved, `${section} ${label}: the in-memory save was written`).toEqual([]);
        expect(persisted, `${section} ${label}: the durable save was written`).toEqual([]);
        expect(run.store.getState().lastRegenerationDelta ?? null, `${section} ${label}: a delta was recorded`).toBe(null);
      }
    }
    // The control: a re-roll the service serves writes all three, so the spies can see a write.
    for (const section of SECTIONS) {
      const served = async (url, init) => {
        const body = JSON.parse(init.body);
        const parts = body.section === 'npcs'
          ? regenNPCsPipeline(body.settlement, body.config, { locks: body.locks ?? {} })
          : regenHistoryPipeline(body.settlement, body.config);
        const answer = JSON.parse(JSON.stringify({ parts, engineVersion: 'feedfacecafebeef' }));
        return { ok: true, status: 200, json: async () => answer };
      };
      const run = await rerollThroughStore(section, served);
      expect(run.settled, `${section}: the served control`).toBe(true);
      expect(JSON.stringify(run.store.getState().settlement), `${section}: the control wrote no town`).not.toBe(run.townBefore);
      expect(run.saved, `${section}: the control wrote no in-memory save`).toEqual(['save-ec3']);
      expect(persisted, `${section}: the control wrote no durable save`).toEqual(['save-ec3']);
    }
  }, 180_000);

  // PART 4 (the chair's ruling on ENGINE-CURE 3's finding): a 200 whose `parts` does not carry the
  // section the call asked for (absent, or of the wrong type for its section) is a reply that cannot
  // be read. Before the check it was WRITTEN: `history` saved as undefined; for `npcs` both saves
  // written with nothing changed.
  const LACKING = {
    npcs: [
      ['parts empty', reply(200, { parts: {}, engineVersion: 'x' })],
      ['parts carry the other section', reply(200, { parts: { history: {}, _regenSeed: 's' }, engineVersion: 'x' })],
      ['npcs not a roster', reply(200, { parts: { npcs: { a: 1 }, _regenSeed: 's' }, engineVersion: 'x' })],
    ],
    history: [
      ['parts empty', reply(200, { parts: {}, engineVersion: 'x' })],
      ['parts carry the other section', reply(200, { parts: { npcs: [], _regenSeed: 's' }, engineVersion: 'x' })],
      ['history not an object', reply(200, { parts: { history: ['x'], _regenSeed: 's' }, engineVersion: 'x' })],
      ['history null', reply(200, { parts: { history: null, _regenSeed: 's' }, engineVersion: 'x' })],
    ],
  };
  async function lackingIsUnreadable(section) {
    for (const [label, fetchImpl] of LACKING[section]) {
      const { run, said } = await saysAndSettles(label, section, fetchImpl, 'REROLL_FAILED');
      expect(run.value.before?.code, `${section} ${label}: the envelope's code`).toBe('engine_reply_invalid');
      // anchored: `said` is proven above to carry the general sentence; the size one must not ride with it.
      expect(said, `${section} ${label}`).not.toContain(t('refusals.rerollTooLarge.body'));
      expect(JSON.stringify(run.store.getState().settlement), `${section} ${label}: the town was written`).toBe(run.townBefore);
      expect(run.saved, `${section} ${label}: the in-memory save was written`).toEqual([]);
      expect(persisted, `${section} ${label}: the durable save was written`).toEqual([]);
      expect(run.store.getState().lastRegenerationDelta ?? null, `${section} ${label}: a delta was recorded`).toBe(null);
    }
  }
  it('(part 4) npcs: a reply that does not carry the roster is said as unreadable, and nothing is written', () =>
    lackingIsUnreadable('npcs'), 120_000);
  it('(part 4) history: a reply that does not carry the history is said as unreadable, and nothing is written', () =>
    lackingIsUnreadable('history'), 120_000);

  it('a re-roll\'s new refusals are cleared by the next re-roll the service serves (FU-2\'s rule)', async () => {
    for (const [label, fetchImpl, reasonKey] of [[SIZE[0][0], SIZE[0][1], 'REROLL_TOO_LARGE'], [OTHER[0][0], OTHER[0][1], 'REROLL_FAILED']]) {
      const reason = REFUSAL_REASONS[reasonKey];
      expect(reason, `${reasonKey} is registered`).toBeTypeOf('string');
      const { store } = storeHolding(world);
      await regenSectionAction(store.setState, store.getState, 'history',
        { remote: true, remoteOptions: { fetchImpl, url: URL_, getAccessToken: async () => null } });
      expect(store.getState().lastRefusal?.reason, label).toBe(reason);
      const served = async (url, init) => {
        const body = JSON.parse(init.body);
        const answer = JSON.parse(JSON.stringify({ parts: regenHistoryPipeline(body.settlement, body.config), engineVersion: 'feedfacecafebeef' }));
        return { ok: true, status: 200, json: async () => answer };
      };
      await regenSectionAction(store.setState, store.getState, 'history',
        { remote: true, remoteOptions: { fetchImpl: served, url: URL_, getAccessToken: async () => null } });
      expect(store.getState().lastRefusal, `${label}: a stale refusal outlived the re-roll that cured it`).toBe(null);
    }
  }, 120_000);
});
