/**
 * engineGenerateRecordOpsRest.test.js — THE 32 KB RULE HOLDS EVERY METERED OP (the sixteenth
 * chair's cure 2 on engine-generate, 2026-12-06).
 *
 * `generate` holds everything outside its four toggle bags to 32 KB (remote-path FU-1). `derive`
 * and `regenSection` each carry a record bag (`pins`; `settlement` and `locks`) and were held only
 * to the 1 MiB whole-body cap, so anything else they carried rode that cap too. The rule now: for
 * every metered op, the body outside its record bags and its config's toggle bags is held to
 * 32 KB, with the reply `generate` gives (413 `payload_too_large`, the cap named); the record bags
 * keep the whole-body cap.
 *
 * THE MEASURE (the client's own callers, driven here): the real store, pressed to exclude-all on
 * every bulk control, births a metropolis under the longest name and seed; the DM layer's seat
 * (`settlementRederiveAction.js :: regenerateWithLayerRemote`) and the regeneration's transport
 * (`engineRemote.js :: runRemoteRegenSection`, as `settlementRegenAction.js` calls it) post their
 * bodies to a capturing fetch. Measured at this writing: the largest rest is 3,540 B for
 * `regenSection` and 3,514 B for `derive`, against 32,768. Those bodies are then posted to the
 * REAL handler (e2e/support/engineFunction.js) and are served. Both ops are an account's own, so
 * every body here is posted signed in; one client is made, to know the account.
 */
import { describe, it, expect, vi, beforeAll } from 'vitest';

const captured = [];
vi.mock('../../src/lib/generationClient.js', async (importOriginal) => {
  const real = await importOriginal();
  return {
    ...real,
    runGeneration: async (request) => {
      captured.push(structuredClone(request));
      throw Object.assign(new Error('measured, not generated'), { code: 'measure_only' });
    },
  };
});

const { useStore } = await import('../../src/store/index.js');
const { getInstitutionalCatalog, getFullCatalogWithTierMeta } = await import('../../src/data/institutionLookups.js');
const { INSTITUTION_SERVICES, GOODS_MODIFIERS_BY_TIER } = await import('../../src/data/tradeGoodsData.js');
const { TIER_ORDER } = await import('../../src/generators/helpers.js');
const { resolveServiceCatalogKey } = await import('../../src/generators/services/institutionServices.js');
const { runRemoteRegenSection } = await import('../../src/lib/engineRemote.js');
const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
const { getStepMeta } = await import('../../src/generators/pipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await import('../../src/domain/density/densityCreateBoundary.js');
const { declarationsFor, isEditableCard } = await import('../../src/domain/edit/fieldDeclarations.js');
const { regenerateWithLayerRemote } = await import('../../src/store/settlementRederiveAction.js');
const { storedConfigFor } = await import('../../src/store/editSlice.js');

const REST_CAP = 32 * 1024;
const WHOLE_CAP = 2 * 1024 * 1024;
const TOGGLE_BAGS = ['_institutionToggles', '_categoryToggles', '_goodsToggles', '_servicesToggles'];
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
/** A character JSON.stringify writes as a six-byte escape (the worst per character). */
const WORST_CHAR = '\u0001';

const bytes = (value) => new TextEncoder().encode(typeof value === 'string' ? value : JSON.stringify(value)).length;
/** The body outside its record bags and its config's toggle bags, as the function serialises it. */
function restBytes(body, recordBags) {
  const rest = { ...body };
  for (const bag of recordBags) delete rest[bag];
  const config = { ...rest.config };
  for (const bag of TOGGLE_BAGS) delete config[bag];
  return bytes({ ...rest, config });
}

/** @type {{ handleEngineGenerate: (req: Request, deps?: object) => Promise<Response>, ENGINE_VERSION: string }} */
let fn;
/** @type {import('../../e2e/support/engineFunction.js').adminDouble} */
let adminDouble;
beforeAll(async () => {
  const support = await import('../../e2e/support/engineFunction.js');
  fn = await support.loadEngineFunction();
  adminDouble = support.adminDouble;
  await loadGenerationLawPayloads();
}, 120_000);

const post = (body) => new Request('https://edge.test/functions/v1/engine-generate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'user-agent': UA, 'cf-connecting-ip': '203.0.113.9', Authorization: 'Bearer jwt-u1' },
  body: typeof body === 'string' ? body : JSON.stringify(body),
});

/** The handler's answer and how many service-role clients it made. */
async function answer(body) {
  let made = 0;
  const admin = adminDouble({ users: { 'jwt-u1': 'user-1' } });
  const res = await fn.handleEngineGenerate(post(body), { adminClient: () => { made += 1; return admin(); } });
  const reply = await res.json();
  return { status: res.status, reply, made };
}

/** A list past 32 KB that no bag carries. */
function hostileList() {
  const list = [];
  while (JSON.stringify(list).length < 40 * 1024) list.push(`resource-${list.length}`);
  return list;
}

describe('every metered op holds the body outside its bags to 32 KB', () => {
  it('derive: a config past 32 KB outside its toggle bags is refused 413', async () => {
    const { status, reply, made } = await answer({ op: 'derive', seed: 's', config: { settType: 'city', nearbyResources: hostileList() } });
    expect(status).toBe(413);
    expect(reply).toEqual({ error: 'payload_too_large', maxBytes: REST_CAP });
    expect(made, 'the client that knows the account, and no other').toBe(1);
  }, 120_000);

  it('derive: a key past 32 KB beside the pins bag is refused 413', async () => {
    const { status, reply, made } = await answer({ op: 'derive', seed: 's', config: { settType: 'city' }, pins: {}, extra: hostileList() });
    expect(status).toBe(413);
    expect(reply).toEqual({ error: 'payload_too_large', maxBytes: REST_CAP });
    expect(made).toBe(1);
  }, 120_000);

  it('regenSection: a config past 32 KB outside its toggle bags is refused 413', async () => {
    const { status, reply, made } = await answer({ op: 'regenSection', section: 'npcs', settlement: {}, config: { nearbyResources: hostileList() } });
    expect(status).toBe(413);
    expect(reply).toEqual({ error: 'payload_too_large', maxBytes: REST_CAP });
    expect(made).toBe(1);
  }, 120_000);

  it('regenSection: a key past 32 KB beside the settlement and locks bags is refused 413', async () => {
    const { status, reply, made } = await answer({ op: 'regenSection', section: 'history', settlement: {}, locks: {}, config: {}, extra: hostileList() });
    expect(status).toBe(413);
    expect(reply).toEqual({ error: 'payload_too_large', maxBytes: REST_CAP });
    expect(made).toBe(1);
  }, 120_000);

  it('the record bags keep the whole-body cap: pins, settlement and locks past 32 KB are admitted, past 2 MiB refused', async () => {
    const pad = 'x'.repeat(300 * 1024);
    const derive = await answer({ op: 'derive', seed: 's', config: { settType: 'thorp', _institutionToggles: { pad } }, pins: { pad } });
    expect(derive.status, JSON.stringify(derive.reply).slice(0, 200)).toBe(200);
    // An unreadable record fails in the pass (422), after the caps and the meter.
    const regen = await answer({ op: 'regenSection', section: 'npcs', settlement: { institutions: 5, pad }, locks: { pad }, config: {} });
    expect(regen.status).toBe(422);
    expect(regen.made).toBe(1);
    const huge = await answer({ op: 'regenSection', section: 'npcs', settlement: { pad: 'x'.repeat(WHOLE_CAP) }, config: {} });
    expect(huge.status).toBe(413);
    expect(huge.reply.maxBytes).toBe(WHOLE_CAP);
  }, 120_000);
});

/** The real store pressed to exclude-all on every bulk control; the posted generate config. */
async function wizardConfig() {
  const state = () => useStore.getState();
  useStore.setState({ auth: { ...state().auth, user: { id: 'rest-measure' }, tier: 'premium' } });
  state().resetAllToggles();
  for (const tier of [...TIER_ORDER, 'all']) {
    const getter = tier === 'all' ? getInstitutionalCatalog : getFullCatalogWithTierMeta;
    state().bulkSetInstitutions(getter, tier, 'exclude');
    for (const category of Object.keys(getter(tier))) {
      if (state().isCategoryEnabled(tier, category)) state().toggleCategory(tier, category);
    }
  }
  const svcKeys = new Set();
  for (const cat of [getFullCatalogWithTierMeta(), getInstitutionalCatalog('all')]) {
    for (const insts of Object.values(cat)) {
      for (const name of Object.keys(insts)) {
        const svcKey = resolveServiceCatalogKey(name);
        if (svcKey && INSTITUTION_SERVICES[svcKey] && Object.keys(INSTITUTION_SERVICES[svcKey]).length) svcKeys.add(svcKey);
      }
    }
  }
  state().bulkSetServices('exclude', [...svcKeys].flatMap((k) => Object.keys(INSTITUTION_SERVICES[k]).map((n) => `${k}_service_${n}`)));
  state().bulkSetGoods('exclude', Object.fromEntries(TIER_ORDER.map((t) => [t, GOODS_MODIFIERS_BY_TIER[t] || {}])));
  state().updateConfig({ settType: 'metropolis', customName: WORST_CHAR.repeat(25) });
  const before = captured.length;
  await state().generateSettlement(WORST_CHAR.repeat(256)).catch(() => {});
  expect(captured.length, 'the store reached the generation client').toBe(before + 1);
  return captured.at(-1).payload.fullConfig;
}

describe('the client\'s own derive and regenSection bodies hold under the rule', () => {
  it('a metropolis with every toggle set: the largest derive and regenSection rests are under 32 KB, and the bodies are served', async () => {
    const fullConfig = await wizardConfig();
    const seed = WORST_CHAR.repeat(256);
    const record = generateSettlementPipeline(birthConfig(fullConfig), null, { seed, customContent: {} });
    const pin = fn.ENGINE_VERSION;
    const transport = (onBody) => ({ url: 'https://measure/engine-generate', getAccessToken: async () => null, engineVersion: pin, fetchImpl: onBody });
    const bodies = [];
    for (const section of ['npcs', 'history']) {
      const cfg = record.config || record._config || fullConfig;
      await runRemoteRegenSection({ section, settlement: record, config: cfg, ...(section === 'npcs' ? { locks: {} } : {}), seed },
        transport(async (_u, init) => { bodies.push(init.body); throw new Error('measured'); })).catch(() => {});
    }
    const layer = { roots: Object.fromEntries((record.npcs || []).map((n) => [`npc:${n.id}:status`, n.status])), worldFacts: {}, minted: {}, phantoms: {} };
    const stored = storedConfigFor({ savedSettlements: [{ id: 'save-1', config: fullConfig }] }, 'save-1', record);
    for (const cfg of [stored, record.config]) {
      await regenerateWithLayerRemote(record, cfg, layer, { declarationsFor, isEditableCard }, transport(async (_u, init) => {
        if (JSON.parse(init.body).op === 'stepMeta') return { ok: true, status: 200, json: async () => JSON.parse(JSON.stringify({ stepMeta: getStepMeta(), engineVersion: pin })) };
        bodies.push(init.body);
        throw new Error('measured');
      })).catch(() => {});
    }
    expect(bodies.map((b) => JSON.parse(b).op)).toEqual(['regenSection', 'regenSection', 'derive', 'derive']);
    const rows = bodies.map((b) => {
      const body = JSON.parse(b);
      return { op: body.op, whole: bytes(b), rest: restBytes(body, body.op === 'derive' ? ['pins'] : ['settlement', 'locks']) };
    });
    process.stderr.write(`\n[engine-generate rest rule] ${JSON.stringify(rows)}; rule ${REST_CAP} B\n`);
    for (const row of rows) {
      expect(row.rest, `${row.op}: the honest rest is past 32 KB: bring the number to the chair`).toBeLessThanOrEqual(REST_CAP);
      // Not vacuous: the toggle bags rode the config, past the rule.
      expect(row.whole).toBeGreaterThan(REST_CAP);
      expect(row.whole).toBeLessThanOrEqual(WHOLE_CAP);
    }
    for (const b of bodies) {
      const { status, reply } = await answer(b);
      expect(status, `${JSON.parse(b).op}: ${JSON.stringify(reply).slice(0, 200)}`).toBe(200);
    }
  }, 600_000);
});
