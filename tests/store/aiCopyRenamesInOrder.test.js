/**
 * tests/store/aiCopyRenamesInOrder.test.js — POINT 124c, unit K2-10 (READER 124's P6; the twelfth chair's ruling of 01:55 UTC on
 * 2026-11-29; the measure `docs/chair/2026-11-28/twelfth/rename-tail/K2-10-MEASURE.md`).
 *
 * THE AI COPY TAKES EVERY RENAME OF ONE COMMIT, IN ORDER. `aiSlice.js :: applyCosmeticRename` read the saved row, then awaited its
 * lazy modules, then wrote what it had computed from the row it read: two renames committed together (the Change Dock's one
 * `commitPendingEdits`) each read the same row, and the later write erased the earlier (a town's rename beside any other lost
 * the first, 6 of 6). And a PERSON's rename through the store never reached the AI copy at all (3 of 3). Now:
 *   (1) ONE PLACE applies a save's renames to the AI copy, in the order they are called, each reading what the one before
 *       wrote (town, power, person; any mix, any count, in one commit);
 *   (2) the person's rename through the store calls it, with the town's shields: the old name inside another stored name is
 *       left as it is; where the old name IS another stored name (a house of that very name), nothing is rewritten;
 *   (3) each case ends with every new name in the saved copy and the session's, no old one, and no other stored name moved;
 *   (4) THE ORDER IS THE CODE's, NOT THE TIMING's: with the rename's lazy module held back (as a browser fetches it), the
 *       second rename still reads the first's result.
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));
// (4): the AI copy's rewrite module arrives late, as a lazy chunk over a network does. Held back the first time it is fetched.
vi.mock('../../src/lib/narrativeMutations.js', async (importOriginal) => {
  await new Promise((r) => setTimeout(r, 150));
  return importOriginal();
});

import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { createAiSlice } from '../../src/store/aiSlice.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { nameOf } from '../../src/domain/rulingPower.js';

const HEAVY = 300_000;
/** @param {unknown} v */ const clone = (v) => JSON.parse(JSON.stringify(v));
const stub = () => ({
  auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town' },
  institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null,
  campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {},
});
const settle = () => new Promise((r) => setTimeout(r, 400));
/** Whole-word occurrences. @param {string} hay @param {string} n */
const count = (hay, n) => (hay.match(new RegExp(`(?<![\\p{L}\\p{N}\\p{M}_])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}\\p{M}_])`, 'gu')) || []).length;

/** @type {any} */ let born;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  // C dp-village-2: two powers and two named people (K2-10-MEASURE's town for every pair)
  born = generateSettlementPipeline({ ...birthConfig({ settType: 'village' }), _seatLawVersion: 2 }, null, { seed: 'dp-village-2', customContent: {} });
}, HEAVY);

/** The town's names: T, F0, F1 (its first two powers), P0, P1 (its first two named people). */
function namesOf(rec) {
  const facs = (rec.powerStructure?.factions || []).filter(Boolean);
  const npcs = (rec.npcs || []).filter((n) => n?.name && n?.id);
  return { T: rec.name, F0: nameOf(facs[0]), F1: nameOf(facs[1]), P0: npcs[0].name, P1: npcs[1].name, P0id: npcs[0].id, P1id: npcs[1].id };
}

/** A store holding the saved active town with a narrative naming all five. @param {any} rec @param {object} [ai] */
function storeWith(rec, ai) {
  const n = namesOf(rec);
  const aiData = ai || {
    aiSettlement: { overview: `${n.T} lies quiet; the ${n.F0} keeps ${n.T}.`, powers: `${n.F0} and ${n.F1} contend.`, people: `${n.P0} speaks with ${n.P1}.` },
    aiDailyLife: { morning: `${n.T} wakes; ${n.P0} opens the gate for the ${n.F0}.` },
    narrativeMode: 'narrated', narrativeGeneratedAt: '2020-01-01T00:00:00.000Z',
  };
  const st = create(immer((...a) => ({ ...stub(...a), ...createAiSlice(...a), ...createSettlementSlice(...a) })));
  st.setState((s) => {
    s.settlement = clone(rec);
    s.savedSettlements = [{ id: 'save-1', name: rec.name, tier: rec.tier, settlement: clone(rec), aiData: clone(aiData), campaignState: { phase: 'draft', eventLog: [], systemState: {}, editedAt: null }, timestamp: '2020-01-01T00:00:00.000Z' }];
    s.activeSaveId = 'save-1'; s.phase = 'draft'; s.eventLog = []; s.systemState = {};
    s.aiSettlement = clone(aiData.aiSettlement); s.aiDailyLife = aiData.aiDailyLife ? clone(aiData.aiDailyLife) : null;
  });
  return st;
}

const NEW = { town: 'Quillmarsh', town2: 'Harrowmere', power0: 'The Ashen Compact', power1: 'The Grey Bench', person0: 'Odalric Venn', person1: 'Maud Ashby' };

/**
 * Stage the renames, commit them in ONE commitPendingEdits, and read both copies.
 * @param {any} rec @param {Array<[string, string]>} steps [kind, newName]
 */
async function commit(rec, steps) {
  const n = namesOf(rec); const st = storeWith(rec);
  for (const [k, nn] of steps) {
    if (k === 'town') await st.getState().queueEdit('rename-settlement', { newName: nn });
    if (k === 'power0') await st.getState().queueEdit('rename-faction', { factionIndex: 0, newName: nn });
    if (k === 'power1') await st.getState().queueEdit('rename-faction', { factionIndex: 1, newName: nn });
    if (k === 'person0') await st.getState().queueEdit('rename-npc', { npcId: n.P0id, newName: nn });
    if (k === 'person1') await st.getState().queueEdit('rename-npc', { npcId: n.P1id, newName: nn });
  }
  const r = await st.getState().commitPendingEdits();
  await settle();
  const g = st.getState();
  return { n, applied: r?.applied?.length ?? 0, saved: JSON.stringify(g.savedSettlements[0].aiData), session: JSON.stringify({ a: g.aiSettlement, d: g.aiDailyLife }) };
}

/** Every new name in, every old one of a renamed thing out, every other name as it was. */
function expectLanded(out, renamed) {
  const { n } = out;
  const olds = { town: n.T, power0: n.F0, power1: n.F1, person0: n.P0, person1: n.P1 };
  const base = `${n.T} ${n.T} ${n.T} ${n.F0} ${n.F0} ${n.F0} ${n.F1} ${n.P0} ${n.P0} ${n.P1}`; // the narrative's own counts
  for (const copy of ['saved', 'session']) {
    for (const [k, nn] of Object.entries(renamed)) {
      expect(count(out[copy], nn), `${copy}: ${k} new "${nn}"`).toBeGreaterThan(0);
      expect(count(out[copy], olds[k]), `${copy}: ${k} old "${olds[k]}"`).toBe(0);
    }
    for (const [k, old] of Object.entries(olds)) {
      if (k in renamed) continue;
      expect(count(out[copy], old), `${copy}: ${k} "${old}" untouched`).toBe(count(base, old));
    }
  }
}

describe('(4) the order is the code\'s, not the timing\'s', () => {
  it('two renames called in one tick while the rewrite module is still arriving: the second reads the first\'s result', async () => {
    const st = storeWith(born); const n = namesOf(born);
    const a = st.getState().applyCosmeticRename({ saveId: 'save-1', oldName: n.F0, newName: NEW.power0 });
    const b = st.getState().applyCosmeticRename({ saveId: 'save-1', oldName: n.F1, newName: NEW.power1 });
    await Promise.all([a, b]);
    const saved = JSON.stringify(st.getState().savedSettlements[0].aiData);
    expect(count(saved, NEW.power0), 'the first').toBeGreaterThan(0);
    expect(count(saved, NEW.power1), 'the second').toBeGreaterThan(0);
    expect(count(saved, n.F0) + count(saved, n.F1), 'no old power name').toBe(0);
  });
});

describe('(1)-(3) the renames of one commit reach the AI copy, in order', () => {
  it('town + town: the second name stands, the first is not lost under the old', async () => {
    const out = await commit(born, [['town', NEW.town], ['town', NEW.town2]]);
    expect(out.applied).toBe(2);
    expectLanded(out, { town: NEW.town2 });
    expect(count(out.saved, NEW.town)).toBe(0);
  });
  it('town + power, and power + town: both land', async () => {
    expectLanded(await commit(born, [['town', NEW.town], ['power0', NEW.power0]]), { town: NEW.town, power0: NEW.power0 });
    expectLanded(await commit(born, [['power0', NEW.power0], ['town', NEW.town]]), { town: NEW.town, power0: NEW.power0 });
  });
  it('a person alone reaches the AI copy', async () => {
    expectLanded(await commit(born, [['person0', NEW.person0]]), { person0: NEW.person0 });
  });
  it('person + person, and person + power: all land', async () => {
    expectLanded(await commit(born, [['person0', NEW.person0], ['person1', NEW.person1]]), { person0: NEW.person0, person1: NEW.person1 });
    expectLanded(await commit(born, [['person0', NEW.person0], ['power0', NEW.power0]]), { person0: NEW.person0, power0: NEW.power0 });
  });
});

describe('(2) the person\'s rename takes the town\'s shields', () => {
  it('the old name inside another stored name is left; the person\'s own name moves', async () => {
    const rec = clone(born); const { P0 } = namesOf(rec);
    rec.institutions = [...(rec.institutions || []), { name: `${P0} Hall`, category: 'Civic' }];
    const st = storeWith(rec, { aiSettlement: { overview: `${P0} Hall stands, and ${P0} keeps it.` }, narrativeMode: 'narrated' });
    await st.getState().queueEdit('rename-npc', { npcId: namesOf(rec).P0id, newName: NEW.person0 });
    await st.getState().commitPendingEdits(); await settle();
    expect(st.getState().savedSettlements[0].aiData.aiSettlement.overview).toBe(`${P0} Hall stands, and ${NEW.person0} keeps it.`);
  });
  it('where the old name IS another stored name (a house of that very name), nothing is rewritten', async () => {
    // (two people of one name cannot stand here: the record's own cascade, `applyNpcRenameToSettlement`, renames by name, so
    // both are renamed in the record and the AI copy rightly follows; a HOUSE of the person's name is left by that cascade)
    const rec = clone(born); const { P0 } = namesOf(rec);
    rec.institutions = [...(rec.institutions || []), { name: P0, category: 'Civic' }];
    const st = storeWith(rec, { aiSettlement: { overview: `${P0} keeps the gate.` }, narrativeMode: 'narrated' });
    await st.getState().queueEdit('rename-npc', { npcId: namesOf(rec).P0id, newName: NEW.person0 });
    await st.getState().commitPendingEdits(); await settle();
    expect(st.getState().settlement.npcs.find((p) => p.id === namesOf(rec).P0id)?.name, 'the premise: the person is renamed').toBe(NEW.person0);
    expect(st.getState().savedSettlements[0].aiData.aiSettlement.overview).toBe(`${P0} keeps the gate.`);
  });
});
