/** @vitest-environment jsdom */
/**
 * tests/store/powerRenameNameWhole.test.jsx — POINT 124e U1, READER 124e's STOPPER (the thirteenth chair's ruling 124e-6).
 *
 * A TEXT THAT IS THE OLD NAME TAKES THE NEW NAME WHOLE, EXACTLY AS TYPED, ON EVERY RENAME. The one substitution
 * (`factionRename.js :: substituteName`) wrote a power's sentence-head form into a string that IS the old name: for a power
 * born with its article ("The Independent Bloc") renamed to a name with another body ("Ashen Hand"), a name field or a label
 * that held "The Independent Bloc" became "The Ashen Hand". The AI copy rewrites every string of the narrated record, its name
 * fields included, so the narrated owner's page printed "The Ashen Hand" where the DM typed "Ashen Hand"; and the record's own
 * tension party roster (the line's sibling, base and tip alike) took the same head form.
 *   (a) C dp-hamlet-66 and C dp-city-4, narrated, through the store's `renameFaction`: every leaf of the AI copy that was the
 *       old name is the typed new name, and the Power tab rendered from the copy prints the typed name;
 *   (b) C dp-village-10: the record's tension roster takes the typed name;
 *       (RE-KEYED 2026-12-23 (RUN 25): dp-hamlet-2 to dp-hamlet-56, the lowest with "The Highborn Circle" among a tension's sides since the houses
 *       of a place were tuned, 3d53e4737e;
 *       RE-KEYED 2026-12-25: dp-hamlet-56 to dp-village-10, the lowest place with that circle among a tension's sides, and dp-city-39 to dp-city-4, the
 *       lowest city with "The Mages' Compact": the ranks and the powers moved);
 *   (c) a typed name with a slash ("Military/Guard", "Zyx/Quorum") is written as typed in a name field, never its prose form.
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));

import PowerTab from '../../src/components/new/tabs/PowerTab.jsx';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { createAiSlice } from '../../src/store/aiSlice.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';

const HEAVY = 300_000;
/** @param {unknown} v @returns {any} */ const clone = (v) => JSON.parse(JSON.stringify(v));
const stub = () => ({
  auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town' },
  institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null,
  campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {},
});
const settle = () => new Promise((r) => setTimeout(r, 300));
/** the string leaves of a value @param {unknown} v @param {string} [p] @param {Array<[string, string]>} [out] @returns {Array<[string, string]>} */
const leaves = (v, p = '', out = []) => {
  if (typeof v === 'string') out.push([p, v]);
  else if (Array.isArray(v)) v.forEach((x, i) => leaves(x, `${p}[${i}]`, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) leaves(x, `${p}.${k}`, out);
  return out;
};

/** @type {Record<string, any>} */ const born = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const [seed, settType] of [['dp-hamlet-66', 'hamlet'], ['dp-city-4', 'city'], ['dp-village-10', 'village']]) born[seed] = generateSettlementPipeline({ ...birthConfig({ settType }), _seatLawVersion: 2 }, null, { seed, customContent: {} });
}, HEAVY);

/** a narrated save whose AI copy is the record itself (the refinement starts as a deep clone of the source) @param {any} rec */
function narrated(rec) {
  const aiData = { aiSettlement: clone(rec), aiDailyLife: { morning: 'The town wakes.' }, narrativeMode: 'narrated', narrativeGeneratedAt: '2020-01-01T00:00:00.000Z' };
  const st = create(immer((/** @type {any[]} */ ...a) => ({ ...stub(), .../** @type {any} */ (createAiSlice)(...a), .../** @type {any} */ (createSettlementSlice)(...a) })));
  st.setState((/** @type {any} */ s) => {
    s.settlement = clone(rec);
    s.savedSettlements = [{ id: 'save-1', name: rec.name, tier: rec.tier, settlement: clone(rec), aiData: clone(aiData), campaignState: { phase: 'draft', eventLog: [], systemState: {}, editedAt: null }, timestamp: '2020-01-01T00:00:00.000Z' }];
    s.activeSaveId = 'save-1'; s.phase = 'draft'; s.eventLog = []; s.systemState = {};
    s.aiSettlement = clone(aiData.aiSettlement); s.aiDailyLife = clone(aiData.aiDailyLife);
  });
  return st;
}
/** rename `from` to `to` through the store; the saved AI copy and the record after @param {any} rec @param {string} from @param {string} to */
async function renameNarrated(rec, from, to) {
  const st = narrated(rec);
  const i = rec.powerStructure.factions.findIndex((/** @type {any} */ f) => f.faction === from);
  expect(i, `${from} is a power`).toBeGreaterThanOrEqual(0);
  await st.getState().renameFaction(i, to); await settle();
  return { copy: st.getState().savedSettlements[0].aiData.aiSettlement, record: clone(st.getState().settlement) };
}
/** every leaf of `before` that IS `from`, read at the same path of `after`, that is not exactly `to` @param {any} before @param {any} after @param {string} from @param {string} to */
const notTyped = (before, after, from, to) => {
  const now = new Map(leaves(after));
  return leaves(before).filter(([, t]) => t === from).map(([p]) => [p, now.get(p)]).filter(([, t]) => t !== to).map(([p, t]) => `${p}: ${t}`);
};

describe('(a) the narrated page prints the typed name', () => {
  // each with the label line the reader rendered: dp-hamlet-66's contender line, dp-city-4's roster row (name, then share);
  // in the tab's form of today: a card reads its name, its word and its weight; a roster row its name, then its share
  for (const [seed, from, to, line] of [['dp-hamlet-66', 'The Independent Bloc', 'Ashen Hand', 'Ashen Hand Contender · Dominant'], ['dp-city-4', "The Mages' Compact", 'Q', 'Q6%']]) {
    it(`C ${seed}: "${from}" renamed "${to}"`, async () => {
      const rec = born[seed];
      const { copy, record } = await renameNarrated(rec, from, to);
      expect(notTyped(rec, copy, from, to), 'the AI copy').toEqual([]);
      expect(notTyped(rec, record, from, to), 'the record').toEqual([]);
      // the narrated page draws from the copy; the copy began as the record, so its Power tab prints what the record's does
      const page = (/** @type {any} */ s) => { const { container } = render(<PowerTab powerStructure={s.powerStructure} settlement={s} narrativeNote={null} />); const t = container.textContent || ''; cleanup(); return t; };
      const fromCopy = page(copy);
      expect(fromCopy).toBe(page(record));
      // the label prints the typed name (the reader's lines: "The Ashen Hand", "The Q")
      expect(fromCopy).toContain(line);
    }, HEAVY);
  }
});

describe('(b) the record\'s tension roster takes the typed name', () => {
  it('C dp-village-10: "The Highborn Circle" renamed "Ashen Hand"', async () => {
    const rec = born['dp-village-10'];
    const roster = (/** @type {any} */ r) => (r.history?.currentTensions || []).flatMap((/** @type {any} */ t) => t.factions || []);
    expect(roster(rec), 'premise: a side of a tension').toContain('The Highborn Circle');
    const { record } = await renameNarrated(rec, 'The Highborn Circle', 'Ashen Hand');
    expect(roster(record)).toContain('Ashen Hand');
    expect(notTyped(rec, record, 'The Highborn Circle', 'Ashen Hand')).toEqual([]);
  }, HEAVY);
});

describe('(c) a typed name with a slash is written as typed in a name field', () => {
  for (const to of ['Military/Guard', 'Zyx/Quorum']) {
    it(`C dp-hamlet-66: "The Independent Bloc" renamed "${to}"`, async () => {
      const rec = born['dp-hamlet-66'];
      const { copy, record } = await renameNarrated(rec, 'The Independent Bloc', to);
      expect(notTyped(rec, copy, 'The Independent Bloc', to), 'the AI copy').toEqual([]);
      expect(notTyped(rec, record, 'The Independent Bloc', to), 'the record').toEqual([]);
      expect(copy.powerStructure.factions.map((/** @type {any} */ f) => f.faction)).toContain(to);
    }, HEAVY);
  }
});
