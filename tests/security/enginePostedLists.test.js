/**
 * enginePostedLists.test.js: A POSTED TOWN IS MEASURED BEFORE IT IS READ. Driven on the real
 * `engine-generate` handler (e2e/support/engineFunction.js): the length of every list a metered
 * body carries is held before the meter and any generation, and the largest towns the site
 * itself forges are served.
 */
import { describe, it, expect, vi, beforeAll } from 'vitest';

const captured = [];
vi.mock('../../src/lib/generationClient.js', async (importOriginal) => ({
  ...(await importOriginal()),
  runGeneration: async (request) => {
    captured.push(structuredClone(request));
    throw Object.assign(new Error('measured, not generated'), { code: 'measure_only' });
  },
}));

const { useStore } = await import('../../src/store/index.js');
const { getInstitutionalCatalog, getFullCatalogWithTierMeta } = await import('../../src/data/institutionLookups.js');
const { INSTITUTION_SERVICES, GOODS_MODIFIERS_BY_TIER } = await import('../../src/data/tradeGoodsData.js');
const { TIER_ORDER } = await import('../../src/generators/helpers.js');
const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await import('../../src/domain/density/densityCreateBoundary.js');
const { loadEngineFunction, adminDouble } = await import('../../e2e/support/engineFunction.js');

const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
const NAMED = { critical: 60, primaryImports: 60, primaryExports: 120, stressTypes: 60, tradeDependencies: 80, activeChains: 75 };
const LIMITS = { ...NAMED, words: 600, rows: 700 };
const bytes = (value) => new TextEncoder().encode(JSON.stringify(value)).length;
const words = (n) => Array.from({ length: n }, (_, i) => `w${i}`);
const rows = (n) => Array.from({ length: n }, (_, i) => ({ i }));

let handle;
beforeAll(async () => {
  ({ handleEngineGenerate: handle } = await loadEngineFunction());
  await loadGenerationLawPayloads();
}, 60_000);

/** The handler's status and reply to a caller signed in, and how many service-role clients it made: derive and regenSection make one,
 * to know the account, before the body is measured; a generate makes none until it is. */
async function answer(body) {
  let made = 0;
  const admin = adminDouble({ users: { 'jwt-u1': 'user-1' } });
  const res = await handle(new Request('https://edge.test/functions/v1/engine-generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'user-agent': UA, 'cf-connecting-ip': '203.0.113.9', Authorization: 'Bearer jwt-u1' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  }), { adminClient: () => { made += 1; return admin(); } });
  return { status: res.status, reply: await res.json(), made };
}
/** A record the pass itself refuses (422), so an admitted body costs no generation. */
const regen = (lists) => answer({ op: 'regenSection', section: 'npcs', config: {}, settlement: { institutions: 5, ...lists } });

/** The longest list of each kind a value carries. */
function longest(value, name = '', out = Object.fromEntries(Object.keys(LIMITS).map((k) => [k, 0]))) {
  if (Array.isArray(value)) {
    const kind = name in NAMED ? name : value.some((v) => v !== null && typeof v === 'object') ? 'rows' : 'words';
    out[kind] = Math.max(out[kind], value.length);
    for (const v of value) longest(v, name, out);
  } else if (value !== null && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) longest(v, k, out);
  }
  return out;
}

describe('engine-generate: a posted town is measured before it is read', () => {
  it('each named list holds its own number of entries', async () => {
    for (const [name, max] of Object.entries(NAMED)) {
      for (const list of [words, rows]) {
        expect(await regen({ deep: [{ [name]: list(max + 1) }] }), name).toEqual({
          status: 413, reply: { error: 'payload_too_large', maxEntries: max }, made: 1,
        });
        expect((await regen({ deep: [{ [name]: list(max) }] })).status, name).toBe(422);
      }
      expect((await regen({ [name]: [words(max + 1)] })).status, name).toBe(413);
    }
  });

  it('any other list of words holds six hundred, a list of rows seven hundred', async () => {
    expect(await regen({ names: words(601) })).toEqual({ status: 413, reply: { error: 'payload_too_large', maxEntries: 600 }, made: 1 });
    expect((await regen({ names: words(600) })).status).toBe(422);
    expect((await regen({ names: [...words(600), null] })).status).toBe(413);
    expect(await regen({ npcs: rows(701) })).toEqual({ status: 413, reply: { error: 'payload_too_large', maxEntries: 700 }, made: 1 });
    expect((await regen({ npcs: rows(700) })).status).toBe(422);
  });

  it('a word of a named list, and a faction, a resource, a pair or a party, holds two hundred letters', async () => {
    const refusal = { status: 413, reply: { error: 'payload_too_large', maxChars: 200 }, made: 1 };
    for (const at of [
      ...Object.keys(NAMED).map((name) => (word) => ({ [name]: [word] })),
      (word) => ({ npcs: [{ faction: word }] }),
      (word) => ({ rows: [{ resource: word }] }),
      (word) => ({ rows: [{ pair: [word] }] }),
      (word) => ({ rows: [{ parties: ['a', word] }] }),
    ]) {
      expect(await regen(at('w'.repeat(201)))).toEqual(refusal);
      expect((await regen(at('w'.repeat(200)))).status).toBe(422);
    }
    expect((await regen({ history: { plotHooks: ['w'.repeat(900)] } })).status, 'a sentence elsewhere is not held').toBe(422);
  });

  it('a pins bag carries nothing of the run itself', async () => {
    for (const key of ['config', 'importedNeighbour', '_seed', '_traceClock']) {
      expect(await answer({ op: 'derive', seed: 's', config: { settType: 'thorp' }, pins: { npcs: [], [key]: {} } }), key)
        .toEqual({ status: 400, reply: { error: 'invalid_pins' }, made: 1 });
    }
  });

  it('every metered op is held, wherever the list stands in its body', async () => {
    const config = { settType: 'thorp' };
    for (const body of [
      { seed: 's', config: { ...config, stressTypes: words(61) } },
      { seed: 's', config: { ...config, nearbyResources: words(601) } },
      { seed: 's', config: { ...config, _goodsToggles: { grain: words(601) } } },
      { op: 'derive', seed: 's', config, pins: { a: { b: rows(701) } } },
      { op: 'regenSection', section: 'history', config: { stressTypes: words(61) }, settlement: {} },
      { op: 'regenSection', section: 'npcs', config: {}, settlement: {}, locks: { npcs: words(601) } },
    ]) {
      const { status, made } = await answer(body);
      expect({ status, made }, JSON.stringify(body).slice(0, 60)).toEqual({ status: 413, made: body.op ? 1 : 0 });
    }
  });

  it('an object that says it has a length is held as a list of that length', async () => {
    const refused = { status: 413, reply: { error: 'payload_too_large', maxEntries: 600 }, made: 1 };
    for (const length of [601, 10_000_000, '601', [601], { n: 601 }]) {
      expect(await regen({ npcs: { length } }), JSON.stringify(length)).toEqual(refused);
      expect(await answer({ op: 'derive', seed: 's', config: {}, pins: { npcs: { length } } }), `derive ${JSON.stringify(length)}`).toEqual(refused);
    }
    for (const length of [600, 0, 'long', null]) expect((await regen({ npcs: { length } })).status, JSON.stringify(length)).toBe(422);
  });

  it('a town of any depth is measured', async () => {
    const depth = 20_000;
    const deep = `${'[{"a":'.repeat(depth)}[${words(601).map((w) => `"${w}"`).join(',')}]${'}]'.repeat(depth)}`;
    const body = `{"op":"regenSection","section":"npcs","config":{},"settlement":{"institutions":5,"deep":${deep}}}`;
    expect(await answer(body)).toEqual({ status: 413, reply: { error: 'payload_too_large', maxEntries: 600 }, made: 1 });
  });
});

/** The posted config of the wizard with every bulk control pressed one way, on one tier. */
async function wizardConfig(press, settType) {
  const state = () => useStore.getState();
  useStore.setState({ auth: { ...state().auth, user: { id: 'measure' }, tier: 'premium' } });
  state().resetAllToggles();
  for (const tier of [...TIER_ORDER, 'all']) {
    state().bulkSetInstitutions(tier === 'all' ? getInstitutionalCatalog : getFullCatalogWithTierMeta, tier, press);
  }
  state().bulkSetServices(press, Object.entries(INSTITUTION_SERVICES).flatMap(([k, v]) => Object.keys(v).map((n) => `${k}_service_${n}`)));
  state().bulkSetGoods(press, Object.fromEntries(TIER_ORDER.map((t) => [t, GOODS_MODIFIERS_BY_TIER[t] || {}])));
  state().updateConfig({ settType });
  await state().generateSettlement('largest').catch(() => {});
  return captured.at(-1).payload.fullConfig;
}
const forge = (config, seed) => JSON.parse(JSON.stringify(generateSettlementPipeline(birthConfig(config), null, { seed, customContent: {} })));

describe('engine-generate: the largest towns the site forges', () => {
  it('a town forged with everything on holds within two thirds of each length, on every tier', async () => {
    const most = longest(null);
    for (const tier of TIER_ORDER) {
      const config = await wizardConfig('force', tier);
      const found = longest({ config, record: forge(config, 'largest') });
      for (const kind of Object.keys(most)) most[kind] = Math.max(most[kind], found[kind]);
    }
    process.stderr.write(`\n[engine-generate lists] longest forged ${JSON.stringify(most)}; held to ${JSON.stringify(LIMITS)}\n`);
    expect(most.rows, 'not vacuous').toBeGreaterThan(200);
    for (const kind of Object.keys(LIMITS)) expect(most[kind], kind).toBeLessThanOrEqual((LIMITS[kind] * 2) / 3);
  }, 120_000);

  it('a metropolis forged with everything on, sent back for its people and its history, is served', async () => {
    const settlement = forge(await wizardConfig('force', 'metropolis'), 'largest');
    expect(bytes(settlement)).toBeGreaterThan(1024 * 1024);
    for (const section of ['npcs', 'history']) {
      expect((await answer({ op: 'regenSection', section, settlement, config: settlement.config, seed: 'again' })).status, section).toBe(200);
    }
  }, 60_000);

  it('the wizard\'s own body with everything on, and a forged metropolis sent back for its people and its history, are served', async () => {
    const config = await wizardConfig('force', 'metropolis');
    expect((await answer({ seed: 'largest', config })).status).toBe(200);
    const settlement = forge({ settType: 'metropolis' }, 'largest');
    expect(bytes(settlement)).toBeGreaterThan(200 * 1024);
    for (const section of ['npcs', 'history']) {
      expect((await answer({ op: 'regenSection', section, settlement, config: settlement.config, seed: 'again' })).status, section).toBe(200);
    }
  }, 60_000);
});
