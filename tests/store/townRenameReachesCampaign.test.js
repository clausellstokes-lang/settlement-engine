/**
 * tests/store/townRenameReachesCampaign.test.js — POINT 124c, unit K2-12 (READER 124's second seat, 01:01 UTC; the twelfth chair's
 * ruling of 02:12 UTC on 2026-11-29; the measure `docs/chair/2026-11-28/twelfth/rename-tail/K2-12-MEASURE.md`).
 *
 * A TOWN's RENAME REACHES ITS CAMPAIGN's STORES IN THE SAME ACT. A DM's rename is a correction of the name, not an event in the
 * world, so no page may show the old name as if it had ever been right; the campaign's stores named the town in 1,956 leaves
 * (16 renames summed) that the rename did not write, and the news printed "Quillmarsh: In Spitzmark, …" for one town. And the
 * news's metronome (`worldPulseFeedCuration.js :: isMetronomeRepeat`) matches a repeat by its stored HEADLINE, so the month
 * after a rename emitted a duplicate rumor (1 of 16). Now, by the record's own rule (`townRename.js :: ruleOver`: whole word,
 * every other stored name of every member town shielding, nothing where the old name IS another stored name, fail closed):
 *   (a) the campaign's stores (the news, the pulse history, the proposals, the regional graph, the relationships, the
 *       chronicles) hold the old name nowhere but inside another stored name, and the name FIELDS (`sourceSettlementName`, the
 *       news's `settlementNames`, …) are set by equality;
 *   (b) every OTHER town's name is where it was, as many times;
 *   (c) a rename back restores every store byte for byte;
 *   (d) the campaign's row is saved in the same act;
 *   (e) the month after the rename is the month after no rename, the name put back (the metronome holds).
 *   (f) membership: an ARCHIVED campaign the town is a member of is written too; a campaign the town LEFT is not.
 */
import { describe, expect, it, beforeAll, vi } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

vi.mock('../../src/lib/auth.js', () => ({ auth: { getSession: vi.fn(), onAuthChange: vi.fn(() => () => {}) } }));
vi.mock('../../src/lib/sessionClient.js', () => ({ startValidation: vi.fn(() => () => {}) }));
vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));

import { createStore } from 'zustand/vanilla';
import { immer } from 'zustand/middleware/immer';
import { createAuthSlice } from '../../src/store/authSlice.js';
import { createCampaignSlice } from '../../src/store/campaignSlice.js';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { simulateCampaignWorldPulse } from '../../src/domain/worldPulse/index.js';
import { ensureRegionalGraph } from '../../src/domain/region/index.js';
import { buildSpatialDigest } from '../../src/domain/spatial/index.js';
import { makeGridPack, placeSettlements } from '../fixtures/spatialPackFixtures.js';
import { CONFIGS, SEEDS, discoverSimulationFlags } from '../../scripts/lib/observed-shape-corpus.mjs';

const HEAVY = 600_000;
const NEW = 'Quillmarsh';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const STORES = ['wizardNews', 'worldState', 'regionalGraph', 'chronicles'];
/** @param {unknown} v */ const clone = (v) => JSON.parse(JSON.stringify(v));
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const wordRe = (n) => new RegExp(`(?<![\\p{L}\\p{N}\\p{M}_])${esc(n)}(?![\\p{L}\\p{N}\\p{M}_])`, 'gu');

/** @type {{ campaign: any, saves: any[] }} */ let world;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  // THE CAMPAIGN: observed-shape-corpus.mjs's producer 2 as written (16 towns, every discovered flag lit but the epoch, 12 months)
  const domainFiles = []; (function walk(d) { for (const e of readdirSync(d)) { const p = join(d, e); if (statSync(p).isDirectory()) walk(p); else if (p.endsWith('.js')) domainFiles.push(p); } }(join(ROOT, 'src/domain')));
  const simulationRules = Object.fromEntries(discoverSimulationFlags(readFileSync, domainFiles).map((f) => [f, true])); simulationRules.advanceEpochEnabled = false;
  const generated = []; for (const cfg of CONFIGS) for (const seed of SEEDS) generated.push(generateSettlementPipeline(cfg, null, { seed, customContent: {} }));
  const ids = generated.map((_, i) => `osr${String(i).padStart(3, '0')}`);
  let saves = generated.map((settlement, i) => ({ id: ids[i], name: settlement.name, settlement, campaignState: { phase: 'canon', eventLog: [], locks: {} } }));
  const pack = makeGridPack({ cols: 10, rows: 8 }); const placed = placeSettlements(pack, ids.length);
  const spatialDigest = buildSpatialDigest({ pack, placements: placed.map((p, i) => ({ id: ids[i], cellId: p.cellId })) });
  const edges = []; const channels = [];
  for (let i = 1; i < ids.length; i += 1) { const relationshipType = i % 3 === 0 ? 'rival' : 'trade_partner'; edges.push({ id: `edge.${ids[0]}.${ids[i]}`, from: ids[0], to: ids[i], relationshipType }); if (relationshipType === 'trade_partner') channels.push({ from: ids[0], to: ids[i], type: 'trade_route', status: 'confirmed', strength: 0.6 }); }
  let campaign = { id: 'k212', name: 'K2-12 Campaign', settlementIds: [...ids], worldState: { rngSeed: 'observed-shape-corpus', tick: 1, simulationRules, calendar: { elapsedWeeks: 20, year: 1 }, spatialCanonVersion: 1, spatialDigest, relationshipStates: { [`edge.${ids[0]}.${ids[1]}`]: { relationshipType: 'trade_partner', trust: 0.4, resentment: 0.2 } }, stressors: [] }, regionalGraph: ensureRegionalGraph({ edges, channels }), wizardNews: { currentTick: 1, entries: [] } };
  for (let i = 0; i < 12; i += 1) {
    const out = simulateCampaignWorldPulse({ campaign, saves, interval: 'one_month', commit: true, now: '2026-01-01T00:00:00.000Z' });
    if (out?.worldState) campaign = { ...campaign, worldState: out.worldState };
    if (out?.wizardNews) campaign = { ...campaign, wizardNews: out.wizardNews };
    if (out?.regionalGraph) campaign = { ...campaign, regionalGraph: out.regionalGraph };
    if (Array.isArray(out?.saves) && out.saves.length) saves = out.saves.map((s) => ({ ...s, name: s.settlement?.name || s.name }));
  }
  world = { campaign, saves };
}, HEAVY);

function installLocalStorage() {
  const data = new Map();
  globalThis.localStorage = { getItem: (k) => data.get(String(k)) ?? null, setItem: (k, v) => { data.set(String(k), String(v)); }, removeItem: (k) => { data.delete(String(k)); }, clear: () => data.clear(), get length() { return data.size; }, key: (i) => [...data.keys()][i] ?? null };
  return data;
}
const stub = () => ({ config: { settType: 'town' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {} });
/** The real settlement and campaign slices; the campaigns and the saves as loaded. @param {any[]} campaigns */
function storeWith(campaigns, saves) {
  const st = createStore(immer((set, get) => ({ ...stub(), ...createAuthSlice(set, get), ...createCampaignSlice(set, get), ...createSettlementSlice(set, get) })));
  st.setState((s) => { s.campaigns = clone(campaigns); s.campaignsLoaded = true; s.savedSettlements = clone(saves); s.activeSaveId = null; s.phase = 'draft'; });
  return st;
}
/** The stores' text. @param {any} c */
const storesText = (c) => JSON.stringify(STORES.map((k) => c?.[k] ?? null));
/** Occurrences of `name` as a word that are NOT inside another stored name of the campaign's towns. */
function bareOccurrences(text, name, others) {
  let t = text;
  for (const o of others) if (o !== name && wordRe(name).test(o)) t = t.split(o).join('');
  return (t.match(wordRe(name)) || []).length;
}
/** Every stored proper name of the campaign's towns (the people, houses, powers, quarters, and the towns). @param {any[]} saves */
function namesOf(saves) {
  const out = [];
  for (const s of saves) {
    const r = s.settlement || {}; out.push(r.name);
    for (const l of [r.npcs, r.institutions]) for (const e of l || []) if (e?.name) out.push(e.name);
    for (const f of r.powerStructure?.factions || []) { if (f?.name) out.push(f.name); if (f?.faction) out.push(f.faction); }
    for (const q of r.spatialLayout?.quarters || []) if (q?.name) out.push(q.name);
  }
  return [...new Set(out.filter((n) => typeof n === 'string' && n))];
}

describe('(a)-(d) the rename reaches the campaign in the same act', () => {
  it('on each of the 16 towns: the old name nowhere bare, every other town as it was, a rename back byte for byte, the row saved', () => {
    const { campaign, saves } = world;
    const towns = saves.map((s) => s.settlement.name);
    const before = storesText(campaign);
    let oldSeen = 0;
    for (const save of saves) {
      const old = save.settlement.name;
      const others = namesOf(saves).filter((n) => n !== old);
      oldSeen += bareOccurrences(before, old, others);
      const data = installLocalStorage();
      const st = storeWith([campaign], saves);
      st.getState().renameSettlement(save.id, NEW);
      const after = storesText(st.getState().campaigns[0]);
      expect(st.getState().savedSettlements.find((s) => s.id === save.id).settlement.name, `${old}: the premise`).toBe(NEW);
      expect(bareOccurrences(after, old, others), `${old}: the old name, bare, in the campaign's stores`).toBe(0);
      for (const t of towns) if (t !== old && !wordRe(old).test(t)) expect((after.match(wordRe(t)) || []).length, `${old}: ${t} unmoved`).toBe((before.match(wordRe(t)) || []).length);
      const persisted = [...data.values()].join('\n');
      expect(persisted.includes(NEW), `${old}: the campaign row was saved with the new name`).toBe(true);
      st.getState().renameSettlement(save.id, old);
      expect(storesText(st.getState().campaigns[0]), `${old}: a rename back`).toBe(before);
    }
    expect(oldSeen, 'the premise: the stores named the towns').toBeGreaterThan(100);
  }, HEAVY);
});

describe('(e) the month after the rename is the month after no rename', () => {
  it('Weißworth (K2-12-MEASURE\'s one): the next pulse equals the un-renamed one, the name put back', () => {
    const { campaign, saves } = world;
    const save = saves.find((s) => s.settlement.name === 'Weißworth');
    expect(save, 'the premise: the corpus town').toBeTruthy();
    installLocalStorage();
    const st = storeWith([campaign], saves);
    st.getState().renameSettlement(save.id, NEW);
    const c1 = st.getState().campaigns[0]; const s1 = st.getState().savedSettlements;
    const p0 = simulateCampaignWorldPulse({ campaign, saves, interval: 'one_month', commit: true, now: '2026-01-01T00:00:00.000Z' });
    const p1 = simulateCampaignWorldPulse({ campaign: c1, saves: s1, interval: 'one_month', commit: true, now: '2026-01-01T00:00:00.000Z' });
    const pick = (p) => JSON.stringify({ w: p?.worldState, n: p?.wizardNews, g: p?.regionalGraph });
    expect(pick(p1).split(NEW).join('Weißworth')).toBe(pick(p0));
  }, HEAVY);
});

describe('(f) membership', () => {
  it('an archived campaign the town is a member of is written; a campaign the town left is not', () => {
    const { campaign, saves } = world;
    const save = saves[0]; const old = save.settlement.name;
    installLocalStorage();
    const archived = { ...clone(campaign), id: 'k212-archived', accessState: 'archived' };
    const left = { ...clone(campaign), id: 'k212-left', settlementIds: campaign.settlementIds.filter((x) => x !== save.id) };
    const st = storeWith([campaign, archived, left], saves);
    st.getState().renameSettlement(save.id, NEW);
    const others = namesOf(saves).filter((n) => n !== old);
    const [a, b, c] = st.getState().campaigns;
    expect(bareOccurrences(storesText(a), old, others), 'the active campaign').toBe(0);
    expect(bareOccurrences(storesText(b), old, others), 'the archived campaign it is a member of').toBe(0);
    expect(storesText(c), 'the campaign it left: untouched').toBe(storesText(left));
  }, HEAVY);
});
