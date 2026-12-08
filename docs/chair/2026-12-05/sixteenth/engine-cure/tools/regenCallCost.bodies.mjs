/**
 * ENGINE-CURE 3, part 3, step 1: THE BODIES a section re-roll posts, built by the client's own
 * code and written to files for `regenCallCost.run.mjs` to time against the real handler.
 *
 * Not a test (no `.test.` in its name). Run from the repository root:
 *   OUT_DIR=/some/scratch MEASURE=regenCallCost.bodies.mjs npx vitest run \
 *     --config docs/chair/2026-12-05/sixteenth/engine-cure/tools/vitest.tools.config.mjs
 *
 * The method is the lane's own (`tests/build/engineGenerateRecordOpsRest.test.js`, ENGINE-CURE 1;
 * ENGINE-CURE 2's part A): the real store pressed on every bulk control (institutions over every
 * grid tier and the 'all' browse, every category switched off, every service, every good) to
 * EXCLUDE or to FORCE; a metropolis under the longest name (25 characters, each a six-byte JSON
 * escape); the generate config the store posts captured; the town born by the pipeline from it;
 * then the body `runRemoteRegenSection` posts for that town, as `settlementRegenAction.js` calls
 * it (no seed, no version pin: the client's own call). Written per mode and section:
 *   <OUT_DIR>/<mode>.<section>.json        the body as posted
 *   <OUT_DIR>/bodies.jsonl                  one row per body: mode, section, bytes
 * Modes: `exclude` (the largest body the function admits today), `force` (the town made with
 * every toggle forced), `force-edited` (the forced town carrying a DM layer that sets every npc's
 * name, status and note, every institution's name and note and every faction's name, the notes
 * at the 280-character limit: ENGINE-CURE 2's "edited" shape, rebuilt; its own scratch was lost).
 */
import { describe, it, expect, vi } from 'vitest';
import { writeFileSync, appendFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const captured = [];
vi.mock('../../../../../../src/lib/generationClient.js', async (importOriginal) => {
  const real = /** @type {any} */ (await importOriginal());
  return {
    ...real,
    runGeneration: async (request) => {
      captured.push(structuredClone(request));
      throw Object.assign(new Error('measured, not generated'), { code: 'measure_only' });
    },
  };
});

const { useStore } = await import('../../../../../../src/store/index.js');
const { getInstitutionalCatalog, getFullCatalogWithTierMeta } = await import('../../../../../../src/data/institutionLookups.js');
const { INSTITUTION_SERVICES, GOODS_MODIFIERS_BY_TIER } = await import('../../../../../../src/data/tradeGoodsData.js');
const { TIER_ORDER } = await import('../../../../../../src/generators/helpers.js');
const { resolveServiceCatalogKey } = await import('../../../../../../src/generators/services/institutionServices.js');
const { runRemoteRegenSection } = await import('../../../../../../src/lib/engineRemote.js');
const { generateSettlementPipeline } = await import('../../../../../../src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await import('../../../../../../src/domain/density/densityCreateBoundary.js');

const OUT_DIR = process.env.OUT_DIR || 'regen-bodies';
const WORST_CHAR = '\u0001';
const SEED = 'measure-seed-0';
const NOTE = 'n'.repeat(280);

/** The real store pressed to `mode` on every bulk control; the generate config it posts. */
async function wizardConfig(mode) {
  const state = () => useStore.getState();
  useStore.setState({ auth: { ...state().auth, user: { id: 'cost-measure' }, tier: 'premium' } });
  state().resetAllToggles();
  for (const tier of [...TIER_ORDER, 'all']) {
    const getter = tier === 'all' ? getInstitutionalCatalog : getFullCatalogWithTierMeta;
    state().bulkSetInstitutions(getter, tier, mode);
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
  state().bulkSetServices(mode, [...svcKeys].flatMap((k) => Object.keys(INSTITUTION_SERVICES[k]).map((n) => `${k}_service_${n}`)));
  state().bulkSetGoods(mode, Object.fromEntries(TIER_ORDER.map((t) => [t, GOODS_MODIFIERS_BY_TIER[t] || {}])));
  state().updateConfig({ settType: 'metropolis', customName: WORST_CHAR.repeat(25) });
  const before = captured.length;
  await state().generateSettlement(SEED).catch(() => {});
  expect(captured.length, 'the store reached the generation client').toBe(before + 1);
  return captured.at(-1).payload.fullConfig;
}

/** ENGINE-CURE 2's "edited" record: a DM layer over every npc, institution and faction. */
function edited(record) {
  const roots = {};
  for (const n of record.npcs || []) {
    roots[`npc:${n.id}:name`] = 'N'.repeat(25);
    roots[`npc:${n.id}:status`] = 'S'.repeat(25);
    roots[`npc:${n.id}:note`] = NOTE;
  }
  for (const i of record.institutions || []) {
    const id = i.id ?? i.name;
    roots[`institution:${id}:name`] = 'I'.repeat(25);
    roots[`institution:${id}:note`] = NOTE;
  }
  for (const f of record.powerStructure?.factions || []) roots[`faction:${f.faction ?? f.name}:name`] = 'F'.repeat(25);
  return { ...record, dmLayer: { roots, worldFacts: {}, minted: {}, phantoms: {} } };
}

describe('ENGINE-CURE 3 part 3: the re-roll bodies', () => {
  it('builds exclude, force and force-edited bodies for both sections', async () => {
    await loadGenerationLawPayloads();
    mkdirSync(OUT_DIR, { recursive: true });
    for (const [mode, press, edit] of [['exclude', 'exclude', false], ['force', 'force', false], ['force-edited', 'force', true]]) {
      const fullConfig = await wizardConfig(press);
      const born = generateSettlementPipeline(birthConfig(fullConfig), null, { seed: SEED, customContent: {} });
      const record = edit ? edited(born) : born;
      const cfg = record.config || record._config || fullConfig;
      for (const section of ['npcs', 'history']) {
        let body = null;
        await runRemoteRegenSection(
          { section, settlement: record, config: cfg, ...(section === 'npcs' ? { locks: {} } : {}) },
          { url: 'https://measure/engine-generate', getAccessToken: async () => null,
            fetchImpl: async (_u, init) => { body = init.body; throw new Error('measured'); } },
        ).catch(() => {});
        expect(body, `${mode} ${section}: the transport posted a body`).toBeTypeOf('string');
        writeFileSync(join(OUT_DIR, `${mode}.${section}.json`), body);
        appendFileSync(join(OUT_DIR, 'bodies.jsonl'), `${JSON.stringify({ mode, section, bytes: Buffer.byteLength(body) })}\n`);
      }
    }
  }, 900_000);
});
