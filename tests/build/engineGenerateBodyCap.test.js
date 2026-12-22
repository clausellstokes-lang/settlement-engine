/**
 * engineGenerateBodyCap.test.js — THE `generate` BODY CAP IS DERIVED FROM THE CATALOGS
 * (remote-path R4, D4 of the chair's flagged-path walk, 2026-11-10).
 *
 * engine-generate held a `generate` body to 32 KB. The generate action sends EVERY stored
 * toggle of every bag (`_institutionToggles`, `_categoryToggles`, `_goodsToggles`,
 * `_servicesToggles`), and the wizard's own bulk presses fill them: the chair measured the
 * grid's "exclude all" on six tiers at 454 keys and a 39,940-byte body. Such an account got a
 * 413 on every generation until it cleared its toggles; local generation never had a limit.
 *
 * THE DERIVATION. The REAL store, as a premium account (whose forge takes its stored config and
 * bags), is driven through the wizard's own bulk actions to the largest bags they can build:
 *   - InstitutionalGrid: `bulkSetInstitutions` by the grid's own getter rule on every grid tier
 *     (each of the six tiers chosen by hand presses over the FULL catalog, keyed under that
 *     tier; the 'all' browse over the merged catalog), plus `toggleCategory` off on every
 *     category;
 *   - ServicesTogglePanel: `bulkSetServices` with its own key list over the widest catalog it
 *     can show;
 *   - TradeDynamicsPanel: `bulkSetGoods` with every good of every tier;
 * each press taking the LONGER of its 'force' / 'exclude' value spelling; the longest custom
 * name the field admits (25) and the longest seed the function admits (256), both of a
 * character JSON writes as a six-byte escape; and a pinned engineVersion. The body is the one
 * the remote transport itself posts (`runRemoteGeneration`, a capturing fetch), measured in
 * UTF-8 bytes.
 *
 * THE CAP must hold that bound with MARGIN (1.1×), and stay under the chair's ceiling (256 KB,
 * above which the number goes back to the chair). Measured at this writing: 233,119 bytes
 * (1,622 institution keys, 77 category keys, 874 service keys, 61 goods keys), so the 256 KB cap
 * holds it with 1.12×; a margin of 1.5× would need 342 KB, past the ceiling. The cap is read from the function's source
 * by its own declaration. If the catalogs ever outgrow the cap, this reds.
 */
import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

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
const { runRemoteGeneration } = await import('../../src/lib/engineRemote.js');
const { resolveServiceCatalogKey } = await import('../../src/generators/services/institutionServices.js');

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const FUNCTION_SRC = readFileSync(join(ROOT, 'supabase/functions/engine-generate/index.ts'), 'utf8');

/** The chair's ceiling: a derived bound above it goes back to the chair with the number. */
const CEILING_BYTES = 256 * 1024;
/** The stated margin the cap must hold over the derived bound. */
const MARGIN = 1.1;
/** The longest custom name the configuration field admits (ConfigurationPanel.jsx, maxLength). */
const NAME_MAX = 25;
/** The function's own seed ceiling (index.ts, MAX_SEED_CHARS). */
const SEED_MAX = Number(FUNCTION_SRC.match(/const MAX_SEED_CHARS = (\d+);/)?.[1]);
/** A character JSON.stringify writes as a six-byte escape (the worst per character). */
const WORST_CHAR = '\u0001';

/** The `generate` cap, read from its declaration in the function. */
function generateCapBytes() {
  const m = FUNCTION_SRC.match(/const MAX_BODY_BYTES = ([0-9* ]+);/);
  expect(m, 'MAX_BODY_BYTES is declared in engine-generate/index.ts').toBeTruthy();
  return m[1].split('*').map((x) => Number(x.trim())).reduce((a, b) => a * b, 1);
}

/**
 * Drive the real store's bulk actions to their largest bags; answer the posted body's bytes.
 * @param {'longest'|'force'|'exclude'} [mode] 'longest' keeps the longer spelling of each bag
 *   (the derived bound); 'force' / 'exclude' press every bulk control one way (the wizard's two
 *   real extremes, which the function must still serve).
 * @param {string|null} [pin] the engineVersion the body pins
 */
async function largestWizardBody(mode = 'longest', pin = 'f'.repeat(16)) {
  const state = () => useStore.getState();
  useStore.setState({ auth: { ...state().auth, user: { id: 'cap-measure' }, tier: 'premium' } });
  expect(state().canCustomizePreGeneration(), 'the forge takes the stored bags').toBe(true);
  state().resetAllToggles();
  const gridTiers = [...TIER_ORDER, 'all'];
  for (const tier of gridTiers) {
    // InstitutionalGrid's own rule: a manual tier presses over the FULL catalog (keyed under
    // that tier), the 'all' browse over the merged tier catalog. 'force' then 'exclude': the
    // later write stands, and 'exclude' is the longer spelling.
    const getter = tier === 'all' ? getInstitutionalCatalog : getFullCatalogWithTierMeta;
    for (const press of mode === 'longest' ? ['force', 'exclude'] : [mode]) state().bulkSetInstitutions(getter, tier, press);
    for (const category of Object.keys(getter(tier))) {
      if (state().isCategoryEnabled(tier, category)) state().toggleCategory(tier, category);
    }
  }
  // ServicesTogglePanel's key list over the widest catalog it can show (a manual tier's full
  // catalog, unfiltered, with the 'all' browse's names beside it), by its own spelling.
  const svcKeys = new Set();
  for (const cat of [getFullCatalogWithTierMeta(), getInstitutionalCatalog('all')]) {
    for (const insts of Object.values(cat)) {
      for (const name of Object.keys(insts)) {
        const svcKey = resolveServiceCatalogKey(name);
        if (svcKey && INSTITUTION_SERVICES[svcKey] && Object.keys(INSTITUTION_SERVICES[svcKey]).length) svcKeys.add(svcKey);
      }
    }
  }
  const serviceKeys = [...svcKeys]
    .flatMap((svcKey) => Object.keys(INSTITUTION_SERVICES[svcKey]).map((name) => `${svcKey}_service_${name}`));
  const tierData = Object.fromEntries(TIER_ORDER.map((t) => [t, GOODS_MODIFIERS_BY_TIER[t] || {}]));
  // The longer value spelling of each bag ('exclude' writes `false,false,true`, one byte longer
  // per entry than 'force''s `true,true,false`), measured rather than assumed:
  const longer = (a, b) => (JSON.stringify(a).length >= JSON.stringify(b).length ? a : b);
  const pick = (bag, write) => {
    write('force'); const forced = structuredClone(state()[bag]);
    write('exclude'); const excluded = structuredClone(state()[bag]);
    if (mode === 'force') return forced;
    if (mode === 'exclude') return excluded;
    return longer(forced, excluded);
  };
  const services = pick('servicesToggles', (m) => state().bulkSetServices(m, serviceKeys));
  state().setServiceToggles(services);
  const goods = pick('goodsToggles', (m) => state().bulkSetGoods(m, tierData));
  state().setGoodsToggles(goods);
  state().updateConfig({ settType: 'metropolis', customName: WORST_CHAR.repeat(NAME_MAX) });

  const before = captured.length;
  const seed = WORST_CHAR.repeat(SEED_MAX);
  await state().generateSettlement(seed).catch(() => {});
  expect(captured.length, 'the store reached the generation client').toBe(before + 1);
  const request = captured.at(-1);
  const counts = {
    institutions: Object.keys(request.payload.fullConfig._institutionToggles || {}).length,
    categories: Object.keys(request.payload.fullConfig._categoryToggles || {}).length,
    services: Object.keys(request.payload.fullConfig._servicesToggles || {}).length,
    goods: Object.keys(request.payload.fullConfig._goodsToggles || {}).length,
  };
  // The body the transport itself posts, with a pinned version riding it.
  let body = null;
  await runRemoteGeneration(request, {
    url: 'https://measure/engine-generate',
    getAccessToken: async () => null,
    engineVersion: pin,
    fetchImpl: async (_url, init) => { body = init.body; throw new Error('measured'); },
  }).catch(() => {});
  expect(body, 'the transport posted a body').toBeTypeOf('string');
  return { bytes: new TextEncoder().encode(body).length, counts, body };
}

describe('the engine-generate `generate` body cap holds the largest body the wizard can build', () => {
  it('derived bound × margin ≤ cap ≤ the chair\'s ceiling', async () => {
    const { bytes, counts } = await largestWizardBody();
    // The derivation is not vacuous: every bag is filled.
    expect(counts.institutions).toBeGreaterThan(400);
    expect(counts.categories).toBeGreaterThan(0);
    expect(counts.services).toBeGreaterThan(0);
    expect(counts.goods).toBeGreaterThan(0);
    process.stderr.write(`\n[engine-generate body cap] derived bound ${bytes} B `
      + `(${JSON.stringify(counts)}); × ${MARGIN} = ${Math.ceil(bytes * MARGIN)} B; cap ${generateCapBytes()} B\n`);
    expect(bytes, 'the derived bound is past the chair\'s ceiling: bring the number').toBeLessThanOrEqual(CEILING_BYTES);
    expect(generateCapBytes(), 'the cap is past the chair\'s ceiling').toBeLessThanOrEqual(CEILING_BYTES);
    expect(generateCapBytes(), `the cap must hold the derived bound (${bytes} B) with ${MARGIN}× margin. `
      + 'The catalogs grew: raise MAX_BODY_BYTES in supabase/functions/engine-generate/index.ts DELIBERATELY, '
      + `in its own commit that quotes this new bound (${bytes} B); past the 256 KB ceiling the number goes to the chair.`)
      .toBeGreaterThanOrEqual(Math.ceil(bytes * MARGIN));
  }, 120_000);

  it('the record ops keep their own 2 MiB cap', () => {
    expect(FUNCTION_SRC).toMatch(/const MAX_DERIVE_BODY_BYTES = 2 \* 1024 \* 1024;/);
  });
});

/**
 * FU-1 (the review's F1, the chair's ruling 2026-11-10): THE 256 KB ADMITS ONLY WHAT IT WAS RAISED
 * FOR. The function validates nothing inside `config`, so the cap was the only bound on one call's
 * work, and a hostile list at 256 KB cost seconds of CPU and megabytes of reply. The four toggle
 * bags may fill the derived bound; the REST of the body stays under the old 32 KB. Driven on the
 * REAL handler, bundled from supabase/functions/engine-generate/index.ts exactly as the flagged
 * browser spec does (e2e/support/engineFunction.js).
 */
describe('the generate cap admits the toggle bags and nothing else', () => {
  const ORDINARY_UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
  const post = (body) => new Request('https://edge.test/functions/v1/engine-generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'user-agent': ORDINARY_UA, 'cf-connecting-ip': '203.0.113.9' },
    body,
  });

  it('a 256 KB body of anything but the toggle bags is refused 413 before any generation', async () => {
    const { loadEngineFunction, adminDouble } = await import('../../e2e/support/engineFunction.js');
    const { handleEngineGenerate } = await loadEngineFunction();
    let clientMade = 0;
    const admin = adminDouble();
    const nearbyResources = [];
    while (JSON.stringify(nearbyResources).length < 250 * 1024) nearbyResources.push(`resource-${nearbyResources.length}`);
    const body = JSON.stringify({ seed: 'hostile', config: { settType: 'metropolis', nearbyResources } });
    expect(new TextEncoder().encode(body).length).toBeLessThanOrEqual(generateCapBytes());
    const res = await handleEngineGenerate(post(body), { adminClient: () => { clientMade += 1; return admin(); } });
    expect(res.status).toBe(413);
    expect((await res.json()).maxBytes).toBe(32 * 1024);
    expect(clientMade, 'refused on bytes, before identity, the meter or any generation').toBe(0);
  }, 120_000);

  // Literal titles over one helper (not a loop of registrations), so the lighting census reads them.
  async function wizardBodyIsServed(mode) {
    const { loadEngineFunction, adminDouble } = await import('../../e2e/support/engineFunction.js');
    const { handleEngineGenerate, ENGINE_VERSION } = await loadEngineFunction();
    const { body, bytes } = await largestWizardBody(mode, ENGINE_VERSION);
    expect(bytes, 'the body is past the old 32 KB, so the bags are what the cap admits').toBeGreaterThan(32 * 1024);
    const res = await handleEngineGenerate(post(body), { adminClient: adminDouble() });
    expect(res.status, `${mode}-all, ${bytes} B`).toBe(200);
  }
  it('the wizard\'s force-all body (every bulk control pressed \'force\') is served 200', () => wizardBodyIsServed('force'), 240_000);
  it('the wizard\'s exclude-all body (every bulk control pressed \'exclude\') is served 200', () => wizardBodyIsServed('exclude'), 240_000);
});

