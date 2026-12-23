/**
 * tests/store/powerRenameAiCopyOnce.test.js — POINT 124e U1, THE AI COPY (the thirteenth chair's ruling 124e-2; READER 124d's
 * T3: "The P" planted, 100 of 100 wrote "the The P").
 *
 * A POWER's RENAME REACHES THE AI COPY BY THE RECORD's OWN SUBSTITUTION. `aiSlice.js :: applyCosmeticRename` ran a plain
 * whole-word substitution for a power, which does not know a power's article: "Trade runs through the Elder Council" renamed
 * "The Elder Council" read "through the The Elder Council", and "Old Elder Council" read "the Old Elder Council" only by luck
 * of one pass. The store now passes `kind: 'power'` and the AI copy takes `factionRename.js :: powerRenameOfAiCopy`, the very
 * substitution the record's prose takes; the town's and the person's paths are untouched.
 *   (a) every power of C dp-hamlet-0, four containing shapes, through the store's `renameFaction`: the saved AI copy and the
 *       session's hold each form written once, as the record's own sentences are; the rename back is byte for byte;
 *   (b) a power renamed to a name with no relation to the old still reaches every sentence of the AI copy (C dp-hamlet-6).
 * RE-KEYED 2026-12-23 (RUN 25): (b) alone, dp-hamlet-0 to dp-hamlet-6. Since the houses of a place were tuned (3d53e4737e) no Elder Council
 * stands in dp-hamlet-0; dp-hamlet-6 is the lowest where one does.
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));

import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { createAiSlice } from '../../src/store/aiSlice.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { powerNameAfterArticle } from '../../src/domain/display/powerSentenceName.js';

const HEAVY = 300_000;
/** @param {unknown} v @returns {any} */ const clone = (v) => JSON.parse(JSON.stringify(v));
const stub = () => ({
  auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town' },
  institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null,
  campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {},
});
const settle = () => new Promise((r) => setTimeout(r, 300));

/** @type {any} */ let born;
/** @type {any} (b)'s own: an Elder Council stands there */ let bornB;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  born = generateSettlementPipeline({ ...birthConfig({ settType: 'hamlet' }), _seatLawVersion: 2 }, null, { seed: 'dp-hamlet-0', customContent: {} });
  bornB = generateSettlementPipeline({ ...birthConfig({ settType: 'hamlet' }), _seatLawVersion: 2 }, null, { seed: 'dp-hamlet-6', customContent: {} });
}, HEAVY);

/** the AI copy a narrated save holds for a power P: its article form inside a sentence, at a sentence's head, and bare @param {string} town @param {string} p */
const aiOf = (town, p) => ({
  aiSettlement: { overview: `Trade in ${town} runs through the ${powerNameAfterArticle(p)}. The ${powerNameAfterArticle(p)} meets at dusk.`, powers: [{ name: p, note: `The ledgers are kept by ${p}.` }] },
  aiDailyLife: { morning: `Word comes down from the ${powerNameAfterArticle(p)} before dawn.` },
  narrativeMode: 'narrated', narrativeGeneratedAt: '2020-01-01T00:00:00.000Z',
});
/** a store holding the saved active town with that AI copy @param {any} rec @param {any} aiData */
function storeWith(rec, aiData) {
  const st = create(immer((/** @type {any[]} */ ...a) => ({ ...stub(), .../** @type {any} */ (createAiSlice)(...a), .../** @type {any} */ (createSettlementSlice)(...a) })));
  st.setState((/** @type {any} */ s) => {
    s.settlement = clone(rec);
    s.savedSettlements = [{ id: 'save-1', name: rec.name, tier: rec.tier, settlement: clone(rec), aiData: clone(aiData), campaignState: { phase: 'draft', eventLog: [], systemState: {}, editedAt: null }, timestamp: '2020-01-01T00:00:00.000Z' }];
    s.activeSaveId = 'save-1'; s.phase = 'draft'; s.eventLog = []; s.systemState = {};
    s.aiSettlement = clone(aiData.aiSettlement); s.aiDailyLife = clone(aiData.aiDailyLife);
  });
  return st;
}
/** @param {any} st */ const savedCopy = (st) => st.getState().savedSettlements[0].aiData;
/** @param {any} st */ const sessionCopy = (st) => ({ aiSettlement: st.getState().aiSettlement, aiDailyLife: st.getState().aiDailyLife });

describe('(a) the four containing shapes reach the AI copy once', () => {
  it('every power of C dp-hamlet-0: each form written once, in the saved and the session copy; the rename back byte for byte', async () => {
    /** @type {string[]} */ const failures = [];
    const town = String(born.name);
    const powers = born.powerStructure.factions.map((/** @type {any} */ f) => String(f.faction));
    let renames = 0;
    for (const [i, p] of powers.entries()) {
      for (const to of [`Old ${p}`, `${p} II`, `${p} of ${town}`, ...(/^The /i.test(p) ? [] : [`The ${p}`])]) {
        const ai = aiOf(town, p);
        renames += 1;
        const st = storeWith(born, ai);
        await st.getState().renameFaction(i, to); await settle();
        const want = { aiSettlement: aiOf(town, to).aiSettlement, aiDailyLife: aiOf(town, to).aiDailyLife };
        // the record's own rule for a list entry's name field: a power renamed IS its new name there
        const got = savedCopy(st);
        if (JSON.stringify({ aiSettlement: got.aiSettlement, aiDailyLife: got.aiDailyLife }) !== JSON.stringify(want)) failures.push(`${p} -> ${to}: saved ${JSON.stringify(got.aiSettlement.overview)} | ${JSON.stringify(got.aiDailyLife.morning)}`);
        if (JSON.stringify(sessionCopy(st)) !== JSON.stringify(want)) failures.push(`${p} -> ${to}: the session copy differs`);
        await st.getState().renameFaction(i, p); await settle();
        if (JSON.stringify(savedCopy(st)) !== JSON.stringify(ai)) failures.push(`${p} -> ${to} -> back: ${JSON.stringify(savedCopy(st).aiSettlement.overview)}`);
      }
    }
    expect(failures).toEqual([]);
    // anchored: the shapes ran (a town with no power would pass vacuously)
    expect(renames).toBeGreaterThanOrEqual(4);
  }, HEAVY);
});

describe('(b) an unrelated new name reaches every sentence', () => {
  it('"Elder Council" renamed "Zyx Quorum": every form in the AI copy follows', async () => {
    const town = String(bornB.name);
    const i = bornB.powerStructure.factions.findIndex((/** @type {any} */ f) => f.faction === 'Elder Council');
    expect(i, 'premise: an Elder Council').toBeGreaterThanOrEqual(0);
    const st = storeWith(bornB, aiOf(town, 'Elder Council'));
    await st.getState().renameFaction(i, 'Zyx Quorum'); await settle();
    const got = savedCopy(st);
    expect(got.aiSettlement).toEqual(aiOf(town, 'Zyx Quorum').aiSettlement);
    expect(got.aiDailyLife).toEqual(aiOf(town, 'Zyx Quorum').aiDailyLife);
  }, HEAVY);
});
