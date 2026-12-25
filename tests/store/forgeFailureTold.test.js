/** @vitest-environment jsdom */
/**
 * forgeFailureTold.test.js - A FORGE THAT FAILS IS TOLD ONCE, WITH ITS OWN SEED, AND A REFUSAL IS NOT.
 *
 * The real generation lane runs on a real store; the report is read off the wire and the event off the queue's door. Failures come from the real
 * transports: the remote one (lib/engineRemote.js) with a server's own answers, the in-thread one with the real pipeline.
 */
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { catchReports } from '../helpers/reportsSent.js';

const H = vi.hoisted(() => ({ /** @type {any} */ run: null, /** @type {any[]} */ events: [] }));
vi.mock('../../src/lib/generationClient.js', async (real) => {
  const all = /** @type {any} */ (await real());
  return { ...all, runGeneration: (/** @type {any[]} */ ...a) => (H.run ? H.run(...a) : all.runGeneration(...a)) };
});
vi.mock('../../src/lib/analytics.js', async (real) => {
  const all = /** @type {any} */ (await real());
  return { ...all, track: (/** @type {string} */ event, /** @type {any} */ props) => { H.events.push([event, props]); } };
});

const SEED = 'mox1k2x4001a1b2c3d4e5f6g';
const OLD = 'mox1k2x4002a1b2c3d4e5f6g';
const NAME = 'Marlow Quill';
const GOOD = 'Moonberry Cheese';
const SENTENCE = "The miller's daughter keeps the keys";

/** @type {ReturnType<typeof catchReports>} */ let sent;
/** @type {any} */ let lane;
/** @type {any} */ let remote;
beforeEach(async () => {
  vi.resetModules();
  H.run = null; H.events.length = 0;
  sent = catchReports();
  lane = await import('../../src/store/settlementSlice.js');
  remote = await import('../../src/lib/engineRemote.js');
});

function storeWith(more = {}) {
  const stub = () => ({
    auth: { user: null, tier: 'free', loading: false },
    config: { settType: 'town', culture: 'norse', terrainOverride: 'coastal', tradeRouteAccess: 'random_trade', monsterThreat: 'plagued', customName: NAME,
      selectedStressesRandom: false, selectedStresses: ['famine', GOOD], customInstitutions: [{ name: GOOD, desc: SENTENCE }] },
    institutionToggles: { [GOOD]: 'require' }, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null,
    campaigns: [], campaignsLoaded: true, setCampaignRegionalGraph: () => {}, evictSession: () => {},
    isTierAllowed: () => true, canCustomizePreGeneration: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {}, ...more,
  });
  return create(immer((...a) => ({ ...stub(), ...lane.createSettlementSlice(...a), lastSeed: OLD })));
}

/** Forge and fail: the store, what was thrown, the reports and the events of a failure. */
async function forge(more) {
  const store = storeWith(more);
  const thrown = await store.getState().generateSettlement(SEED).then(() => null, (/** @type {any} */ e) => e);
  await vi.waitFor(() => expect(H.events.some(([event]) => event === (thrown ? 'generation_failed' : 'generation_completed'))).toBe(true), { timeout: 20_000 });
  return { store, thrown, reports: sent.bodies(), failed: H.events.filter(([event]) => event === 'generation_failed').map(([, props]) => props) };
}
/** The remote road, answered by this. @param {any} fetchImpl @param {any} [more] */
const answeredBy = (fetchImpl, more) => (/** @type {any} */ request) => remote.runRemoteGeneration(
  { ...request, payload: { ...request.payload, contentRuntime: undefined } }, { url: 'https://x.test/engine-generate', getAccessToken: async () => null, fetchImpl, ...more })
  .then((/** @type {any} */ result) => ({ result }));
const reply = (/** @type {number} */ status, /** @type {any} */ body) => async () => ({ ok: status < 400, status, json: async () => body });

describe('one report for one failure, with the seed of this forge', () => {
  test('a throw in the run: the last step that finished, the settings as codes, nothing of the maker\'s', async () => {
    H.run = async (/** @type {any} */ _r, /** @type {any} */ { onStep }) => { onStep({ id: 'resolveConfig', index: 0 }); throw new TypeError(`${NAME} cannot read '${GOOD}': ${SENTENCE}`); };
    const { store, thrown, reports, failed } = await forge();
    expect(thrown).toBeInstanceOf(TypeError);
    expect(store.getState().lastRefusal?.reason).toBe('generationFailed'); // the visitor reads what they always read
    expect(reports).toHaveLength(1);
    expect(reports[0]).toMatchObject({ kind: 'dossier.forge.run', forensics: { seed: SEED } });
    expect(reports[0].message).toContain('after_resolveConfig');
    expect(failed).toHaveLength(1);
    expect(failed[0]).toMatchObject({ error_kind: 'forge_run', last_step: 'resolveConfig', tier: 'town', culture: 'norse', terrainType: 'coastal', monsterThreat: 'plagued', crises: ['famine'],
      chosen: ['size', 'culture', 'terrain', 'crisis', 'monsters'] });
    expect(failed[0].duration_ms).toEqual(expect.any(Number));
    expect(failed[0]).not.toHaveProperty('tradeRouteAccess'); // left to chance
    for (const text of [JSON.stringify(failed), ...sent.wire]) for (const word of ['Marlow', 'Quill', 'Moonberry', 'Cheese', 'miller', 'daughter']) expect(text).not.toContain(word);
  });

  test('a throw before the run and one after it', async () => {
    const before = await forge({ canCustomizePreGeneration: () => { throw new Error('no answer'); } });
    expect(before.reports.map((r) => r.kind)).toEqual(['dossier.forge.before']);
    expect(before.failed[0]).toMatchObject({ error_kind: 'forge_before' });
    H.events.length = 0;
    H.run = async () => ({ result: { settlement: { name: NAME }, get pipelineHistory() { throw new Error(SENTENCE); } } });
    const after = await forge();
    expect(after.reports.at(-1)).toMatchObject({ kind: 'dossier.forge.after', forensics: { seed: SEED } });
    expect(after.reports).toHaveLength(2);
    H.run = async () => ({ result: {} }); // nothing at all came back: it lacks every part
    expect((await forge()).reports.map((r) => r.kind)).toEqual(['dossier.forge.before', 'dossier.forge.after', 'dossier.forge.record']);
  });

  test('a fault of the server, nothing in its answer, no answer at all: each with its own kind', async () => { for (const [name, run, fault] of /** @type {[string, () => any, string][]} */ ([
    ['a fault of the server', () => answeredBy(reply(500, { error: 'x' })), 'server'],
    ['a throw of the forge on the server', () => answeredBy(reply(422, { error: 'generation_failed' })), 'run'],
    ['nothing in the answer', () => answeredBy(reply(200, null)), 'reply'],
    ['an answer without a settlement', () => answeredBy(reply(200, { engineVersion: 'v' })), 'reply'],
    ['no answer at all', () => answeredBy(() => new Promise(() => {}), { waitMs: 20 }), 'no_answer'],
  ])) {
    H.run = run(); H.events.length = 0; sent.wire.length = 0;
    const { thrown, reports, failed } = await forge();
    expect(thrown, name).toBeTruthy();
    expect(reports.map((r) => [r.kind, r.forensics.seed]), name).toEqual([[`dossier.forge.${fault}`, SEED]]);
    expect(failed.map((f) => f.error_kind), name).toEqual([`forge_${fault}`]);
  } }, 60_000);

  test('a record without one of its parts, one that does not hold together, and one whose lines disagree', async () => {
    const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
    const { birthConfig, loadGenerationLawPayloads } = await import('../../src/domain/density/densityCreateBoundary.js');
    await loadGenerationLawPayloads();
    const born = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: SEED, customContent: {} });
    const { availableServices: _gone, ...lacking } = born;
    H.run = async () => ({ result: { settlement: lacking, resolvedConfig: {}, pipelineHistory: [] } });
    const one = await forge();
    expect(one.thrown).toBeNull();
    expect(one.store.getState().settlement.name).toBe(born.name); // the visitor has it all the same
    expect(one.reports.map((r) => [r.kind, r.forensics.seed])).toEqual([['dossier.forge.record', SEED]]);
    expect(one.reports[0].message).toContain('available_services');

    H.events.length = 0;
    const receipt = { ...born.generationCoherenceReceipt, status: 'needs_review',
      checks: born.generationCoherenceReceipt.checks.map((/** @type {any} */ c) => (c.id === 'npc_identity' ? { ...c, status: 'fail', findings: [{ path: `npcs.${NAME}`, detail: SENTENCE }] } : c)) };
    H.run = async () => ({ result: { settlement: { ...born, generationCoherenceReceipt: receipt }, resolvedConfig: {}, pipelineHistory: [] } });
    const two = await forge();
    expect(two.reports.slice(1).map((r) => r.kind)).toEqual(['dossier.forge.check']);
    expect(two.reports[1].message).toMatch(/needs_review \| npc_identity/);
    const doubted = { ...born.generationCoherenceReceipt, judgments: [{ id: 'record_coherence_battery', status: 'needs_review', findings: [{ detail: SENTENCE }] }] };
    H.run = async () => ({ result: { settlement: { ...born, generationCoherenceReceipt: doubted }, resolvedConfig: {}, pipelineHistory: [] } });
    // a judgement alone leaves the record sound by its own word: the event says it, and no report goes
    expect((await forge()).reports).toHaveLength(2);
    await vi.waitFor(() => expect(H.events.findLast((/** @type {any} */ [event]) => event === 'generation_completed')[1])
      .toMatchObject({ check_status: 'coherent', check_found: ['record_coherence_battery'] }));
    const [, said] = H.events.find(([event]) => event === 'generation_completed');
    expect(said).toMatchObject({ check_status: 'needs_review', check_found: ['npc_identity'], check_repairs: expect.any(Number) });
    for (const text of [JSON.stringify(said), ...sent.wire]) for (const word of ['Marlow', 'miller']) expect(text).not.toContain(word);
  });
});

describe('what is no fault of ours is counted and not reported', () => {
  test('a limit, a retired version, a sign-in, a lost connection, a file gone after a new release', async () => { for (const [name, run, reason] of /** @type {[string, () => any, string][]} */ ([
    ['the limit', () => answeredBy(reply(429, { error: 'x' })), 'engine_rate_limited'],
    ['too many without an account', () => answeredBy(reply(429, { error: 'signed_out_busy' })), 'engine_signed_out_busy'],
    ['a retired version', () => answeredBy(reply(409, { error: 'engine_version_retired' })), 'engine_version_retired'],
    ['a session another device has claimed', () => answeredBy(reply(401, { error: 'session_superseded' })), 'session_moved'],
    ['an account that is not active', () => answeredBy(reply(403, { error: 'Account is not active' })), 'account_inactive_forge'],
    ['a lost connection', () => answeredBy(async () => { throw new TypeError('Failed to fetch'); }), 'engine_unavailable'],
    ['a file gone after a new release', () => async () => { throw new TypeError('Failed to fetch dynamically imported module: https://x.test/a.js'); }, 'stale_build'],
  ])) {
    H.run = run(); H.events.length = 0;
    const { thrown, reports, failed } = await forge();
    expect(thrown, name).toBeTruthy();
    expect(reports, name).toEqual([]);
    expect(failed.map((f) => f.error_kind), name).toEqual([reason]);
  } }, 60_000);

  test('a size the account may not forge is a refusal: no report and no failed forge', async () => {
    const store = storeWith({ isTierAllowed: () => false, maxAllowedTier: () => 'town', minAllowedTier: () => 'hamlet' });
    expect(await store.getState().generateSettlement(SEED)).toBeNull();
    expect(sent.wire).toEqual([]);
    expect(H.events.filter(([event]) => event === 'generation_failed')).toEqual([]);
  });
});

describe('the numbers of a real forge', () => {
  test('its services are counted, a rolled priority is no profile, and only a draft forged anew is forged again', async () => {
    const completed = () => H.events.filter(([event]) => event === 'generation_completed').map(([, props]) => props);
    const first = await forge({ randomSliderMode: true });
    expect(first.reports).toEqual([]);
    const services = Object.values(first.store.getState().settlement.availableServices).flat().length;
    expect(services).toBeGreaterThan(5);
    expect(completed()[0]).toMatchObject({ service_count: services, is_regeneration: false, check_status: 'coherent' });
    expect(completed()[0]).not.toHaveProperty('config_archetype');

    await first.store.getState().generateSettlement(OLD); // the draft forged anew
    await vi.waitFor(() => expect(completed()).toHaveLength(2), { timeout: 20_000 });
    expect(completed()[1].is_regeneration).toBe(true);

    first.store.setState({ activeSaveId: 'saved-1', randomSliderMode: false, config: { ...first.store.getState().config, priorityMilitary: 95, priorityEconomy: 50, priorityReligion: 50, priorityCriminal: 50, priorityMagic: 50 } }); // a saved one stands there: this is a new one
    await first.store.getState().generateSettlement(SEED);
    await vi.waitFor(() => expect(completed()).toHaveLength(3), { timeout: 20_000 });
    expect(completed()[2]).toMatchObject({ is_regeneration: false, config_archetype: 'martial' });
    expect(H.events.filter(([event]) => event === 'regeneration_triggered')).toHaveLength(1);
  }, 60_000);
});
