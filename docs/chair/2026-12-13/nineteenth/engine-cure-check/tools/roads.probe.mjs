/** @vitest-environment jsdom */
/**
 * ENGINE-CURE CHECK 1, item (ii): THE ROADS THE BUILDER DID NOT WALK. Each town is made by the store's own generate action (the
 * Create page's, through `birthConfig`), held in the settlement slice as the repository's own store tests hold it
 * (`tests/store/settlementSlice.test.js`, `regenPreservation.test.js`: the real slice, its companion slices stubbed), and each
 * road is walked by the product's own action or function: the re-rolls (`regenSection`), the Make Changes events
 * (`applyEvent`, `undoLastEvent`), the gallery copy (`importGallerySettlement`, the fetch doubled as its own test doubles it),
 * the account file import (`prepareSettlementEntry`), a load and an older stored shape (`normalizeSettlement`), and the
 * Surveyor's Build (`generateSettlementPipeline` with no boundary, as `ConstructionPanel.jsx` calls it). After each road, every
 * power's stored share and word are read against the one table (the one-Dominant rule after), the Power tab's own model
 * (`derivePowerStrata`) is read for a printed word off its printed share, and every description that moved is listed.
 * Not a test. PROBE=roads.probe.mjs OUT=<file.json> npx vitest run --config <this folder>/vitest.check.config.mjs
 */
import { describe, it, beforeAll, vi } from 'vitest';

const saveMock = vi.fn(() => Promise.resolve('new-save-id'));
vi.mock('../../../../../../src/lib/saves.js', () => ({ saves: { save: (...a) => saveMock(...a), update: vi.fn(() => Promise.resolve()), delete: vi.fn(() => Promise.resolve()), isConfigured: false } }));
const fetchDossierForImport = vi.fn();
vi.mock('../../../../../../src/lib/gallery.js', () => ({ fetchDossierForImport: (...a) => fetchDossierForImport(...a) }));
vi.mock('../../../../../../src/lib/analytics.js', () => ({ track: vi.fn(), EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import { writeFileSync } from 'node:fs';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from '../../../../../../src/store/settlementSlice.js';
import { createCampaignSlice } from '../../../../../../src/store/campaignSlice.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';
import { loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { powerLabelOf, keepOneDominant } from '../../../../../../src/domain/factions/powerBands.js';
import { derivePowerStrata } from '../../../../../../src/domain/dossier/powerStrata.js';
import { AFFORDANCE_MANIFEST } from '../../../../../../src/domain/events/affordanceManifest.js';
import { prepareSettlementEntry, ensureNormalizeLoaded } from '../../../../../../src/lib/accountImport.js';
import { normalizeSettlement } from '../../../../../../src/domain/normalizeSettlement.js';

const TOWNS = [
  { size: 'hamlet', culture: 'germanic', terrainOverride: 'forest', tradeRouteAccess: 'isolated' },
  { size: 'town', culture: 'germanic', terrainOverride: 'plains', tradeRouteAccess: 'road' },
  { size: 'city', culture: 'germanic', terrainOverride: 'plains', tradeRouteAccess: 'road' },
  { size: 'metropolis', culture: 'germanic', terrainOverride: 'plains', tradeRouteAccess: 'road' },
];
const SEED = 'golden-master-v3';
const stubSlice = (cfg) => (set) => ({
  auth: { user: { id: 'u1' }, tier: 'premium', loading: false }, canCustomizePreGeneration: () => true, config: cfg, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {},
  customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true, setCampaignRegionalGraph: () => {}, isTierAllowed: () => true,
  canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {},
});
const makeStore = (cfg) => create(immer((...a) => ({ ...stubSlice(cfg)(...a), ...createSettlementSlice(...a) })));
const clone = (x) => JSON.parse(JSON.stringify(x));

/** every power's share, word and band (the one table, the one-Dominant rule after), the sum, and the Power tab's model */
function readRoster(s) {
  const rows = (s?.powerStructure?.factions || []).map((f) => ({ faction: f.faction ?? f.name, share: f.power, word: f.powerLabel, gov: f.isGoverning === true, desc: typeof f.desc === 'string' ? f.desc : null }));
  const want = rows.map((r) => ({ power: r.share, powerLabel: typeof r.share === 'number' ? powerLabelOf(r.share) : undefined })); keepOneDominant(want);
  const off = rows.map((r, i) => ({ ...r, band: want[i].powerLabel })).filter((r) => r.word !== r.band);
  let printedOff = [];
  try { printedOff = derivePowerStrata(s).roster.filter((r) => typeof r.power === 'number' && r.powerLabel && r.powerLabel !== powerLabelOf(r.power)).map((r) => `${r.name} ${r.power} ${r.powerLabel}`); } catch (e) { printedOff = [`(model threw: ${e.message})`]; }
  return { rows, sum: rows.reduce((a, r) => a + (Number(r.share) || 0), 0), off: off.map((r) => `${r.faction} ${r.share} ${r.word} (band ${r.band})`), printedOff };
}
function compare(before, after) {
  const moved = [];
  const names = new Set([...before.rows.map((r) => r.faction), ...after.rows.map((r) => r.faction)]);
  for (const n of names) {
    const a = before.rows.find((r) => r.faction === n); const b = after.rows.find((r) => r.faction === n);
    if (!a) { moved.push({ faction: n, change: 'added', share: b.share, word: b.word ?? null }); continue; }
    if (!b) { moved.push({ faction: n, change: 'gone' }); continue; }
    const c = [];
    if (a.share !== b.share) c.push(`share ${a.share} -> ${b.share}`);
    if (a.word !== b.word) c.push(`word ${a.word} -> ${b.word}`);
    if (a.gov !== b.gov) c.push(`seat ${a.gov} -> ${b.gov}`);
    if (a.desc !== b.desc) c.push(`desc: "${String(a.desc).slice(0, 90)}" -> "${String(b.desc).slice(0, 90)}"`);
    if (c.length) moved.push({ faction: n, change: c.join('; ') });
  }
  return moved;
}

describe('ENGINE-CURE CHECK 1: the roads', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); }, 180000);
  it('walks', async () => {
    const out = [];
    const note = (road, size, before, after, extra = {}) => out.push({ road, size, sumBefore: before?.sum, sumAfter: after?.sum, offAfter: after?.off, printedOffAfter: after?.printedOff, moved: before && after ? compare(before, after) : null, ...extra });
    for (const t of TOWNS) {
      const cfg = { ...DEFAULT_CONFIG, settType: t.size, culture: t.culture, terrainOverride: t.terrainOverride, tradeRouteAccess: t.tradeRouteAccess, monsterThreat: 'civilized' };
      const born = async () => { const st = makeStore(cfg); await st.getState().generateSettlement(SEED); return st; };
      // THE CREATE ROAD ITSELF (the store's generate action), the base every road starts from
      let st = await born();
      const town = clone(st.getState().settlement);
      const R0 = readRoster(town);
      note('create (the store generate action)', t.size, null, R0, { rows: R0.rows.map((r) => `${r.faction} ${r.share} ${r.word}${r.gov ? ' (seat)' : ''}`) });
      // RE-ROLL A PART
      for (const part of ['npcs', 'history']) {
        try { st = await born(); st.setState((s) => { s.phase = 'draft'; }); await st.getState().regenSection(part); note(`re-roll ${part}`, t.size, R0, readRoster(st.getState().settlement)); }
        catch (e) { note(`re-roll ${part}`, t.size, null, null, { error: e.message }); }
      }
      // MAKE CHANGES: the events, as the composer hands them
      const targets = (() => { try { return AFFORDANCE_MANIFEST.CHANGE_RULING_POWER.targetOptions(town) || []; } catch (e) { return [`(threw ${e.message})`]; } })();
      const targetId = (x) => (typeof x === 'string' ? x : x?.value ?? x?.id ?? x?.name ?? x?.faction);
      for (const cause of ['coup', 'election']) for (const tg of targets) {
        try {
          st = makeStore(cfg); st.setState((s) => { s.settlement = clone(town); });
          const r = st.getState().applyEvent({ id: `ev-${cause}`, type: 'CHANGE_RULING_POWER', targetId: targetId(tg), payload: { cause }, cause: 'player_action' });
          note(`event: change of ruling power (${cause})`, t.size, R0, readRoster(st.getState().settlement), { target: targetId(tg), result: r && typeof r === 'object' ? { ok: r.ok, veto: r.veto?.code } : r });
        } catch (e) { note(`event: change of ruling power (${cause})`, t.size, null, null, { target: targetId(tg), error: e.message }); }
      }
      for (const [label, ev] of [
        ['event: add a faction', { id: 'ev-af', type: 'ADD_FACTION', targetId: 'The Lantern Society', payload: {}, cause: 'player_action' }],
        ['event: shift the size (promotion)', { id: 'ev-up', type: 'SHIFT_TIER', payload: { direction: 'promotion' }, cause: 'player_action' }],
        ['event: shift the size (demotion)', { id: 'ev-dn', type: 'SHIFT_TIER', payload: { direction: 'demotion' }, cause: 'player_action' }],
      ]) {
        try { st = makeStore(cfg); st.setState((s) => { s.settlement = clone(town); }); const r = st.getState().applyEvent(ev); note(label, t.size, R0, readRoster(st.getState().settlement), { result: r && typeof r === 'object' ? { ok: r.ok, veto: r.veto?.code } : r }); }
        catch (e) { note(label, t.size, null, null, { error: e.message }); }
      }
      // UNDO, in canon (the timeline): a change of ruling power applied and taken back
      try {
        st = makeStore(cfg); st.setState((s) => { s.settlement = clone(town); }); st.getState().canonize();
        st.getState().applyEvent({ id: 'ev-undo', type: 'CHANGE_RULING_POWER', targetId: targetId(targets[0]), payload: { cause: 'coup' }, cause: 'player_action' });
        const mid = readRoster(st.getState().settlement); st.getState().undoLastEvent();
        note('event undone (canon)', t.size, R0, readRoster(st.getState().settlement), { offWhileApplied: mid.off });
      } catch (e) { note('event undone (canon)', t.size, null, null, { error: e.message }); }
      // THE GALLERY COPY (the client's half; the served record handed in whole)
      try {
        saveMock.mockClear(); fetchDossierForImport.mockReset();
        fetchDossierForImport.mockResolvedValue({ id: 'src', name: town.name, tier: town.tier, settlement: clone(town) });
        const cs = create(immer((set, get, api) => ({ auth: { user: { id: 'u1' }, tier: 'premium', role: 'user' }, savedSettlements: [], maxSaves: () => 50, ...createCampaignSlice(set, get, api) })));
        await cs.getState().importGallerySettlement('slug');
        note('gallery copy (client)', t.size, R0, readRoster(saveMock.mock.calls[0]?.[0]?.settlement));
      } catch (e) { note('gallery copy (client)', t.size, null, null, { error: e.message }); }
      // THE ACCOUNT FILE IMPORT
      try { await ensureNormalizeLoaded(); const e = prepareSettlementEntry({ id: 'x1', name: town.name, tier: town.tier, settlement: clone(town), config: cfg }); note('account file import', t.size, R0, readRoster(e?.entry?.settlement), { result: { ok: e?.ok, reason: e?.reason } }); }
      catch (e) { note('account file import', t.size, null, null, { error: e.message }); }
      // A LOAD, AND AN OLDER STORED SHAPE (no schemaVersion: the migrations run)
      try { note('load (normalizeSettlement)', t.size, R0, readRoster(normalizeSettlement(clone(town)))); } catch (e) { note('load', t.size, null, null, { error: e.message }); }
      try { const old = clone(town); delete old.schemaVersion; note('older stored shape (no schemaVersion)', t.size, R0, readRoster(normalizeSettlement(old))); } catch (e) { note('older shape', t.size, null, null, { error: e.message }); }
      // THE SURVEYOR'S BUILD (no boundary)
      try { note("Surveyor's Build (no boundary)", t.size, null, readRoster(generateSettlementPipeline({ ...DEFAULT_CONFIG, settType: t.size }, null, { seed: SEED }))); }
      catch (e) { note("Surveyor's Build", t.size, null, null, { error: e.message }); }
    }
    writeFileSync(process.env.OUT || '/dev/stdout', JSON.stringify(out, null, 1));
  }, 3600000);
});
