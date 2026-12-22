/**
 * tests/store/powerRenameNeighbourCopy.test.js — POINT 124e, READER 124e's F3 (the thirteenth chair's ruling 124e-7 (b)).
 *
 * A RENAME REACHES A NEIGHBOUR ONLY THROUGH A KEYED REFERENCE. `renameFactionImpl` (and the library lane) hand the AI copy of
 * every partner save whose link moved to `applyCosmeticRename`, and with 124e-2 that copy took the host power's whole prose
 * substitution: C dp-town-15's own "Military/Guard" ("The Guard keeps the north gate of Pengarth") was rewritten when C
 * dp-town-14 renamed ITS "Military/Guard". The neighbour's record takes only its link's keyed fields
 * (`applyFactionRenameToPartner`: a link pointing AT the host, by its exact faction fields); its AI copy now takes the same and
 * nothing else: no text of another settlement moves by a name match.
 *   (a) C dp-town-14 renames "Military/Guard" "Iron Watch" (store, the active save); C dp-town-15, narrated, holds its own
 *       "Military/Guard" and a link to the host's: its copy's link follows, as its record's does; its copy's prose stays,
 *       every form; every leaf of its copy equals its record's;
 *   (b) the plain-name class ("Merchant Guilds", which the neighbour also holds): the same.
 * A birth now writes the simpler name "Military", never the label "Military/Guard" (the chair's ruling of 2026-12-21, O
 * labels): (a)'s two towns are C dp-town-14 and C dp-town-15 read as stored before the simpler names (`asStoredBefore`).
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));

import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { createAiSlice } from '../../src/store/aiSlice.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { BASE_POWER_RENAMES } from '../../src/data/basePowerNames.js';
import { applyFactionRenameToSettlement } from '../../src/domain/factionRename.js';
import { resolveFactionLabelsAtClose } from '../../src/generators/power/factionLabelClose.js';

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

/**
 * A town as one stored before the simpler names (the chair's ruling of 2026-12-21, O labels): born now, then each simpler
 * base name written back as the old name the birth wrote for it (BASE_POWER_RENAMES read in reverse; "Nobility" by the
 * town's size; "Military" as the declared label "Military/Guard") through the converged rename cascade
 * (`applyFactionRenameToSettlement`), so every copy of the name and its sentence form reads as the birth wrote it ("the
 * Guard"), and the birth's close run as it ran (`resolveFactionLabelsAtClose`: the label kept where a guard stands, its
 * twin "Military Party" where none does).
 * @param {any} rec @returns {any}
 */
const asStoredBefore = (rec) => {
  const back = Object.fromEntries(Object.entries(BASE_POWER_RENAMES)
    .filter(([old]) => old !== 'Military Party' && old !== (rec.tier === 'metropolis' ? 'Noble Families' : 'Noble Houses'))
    .map(([old, now]) => [now, old]));
  const stored = clone(rec);
  for (const now of (stored.powerStructure?.factions || []).map((/** @type {any} */ f) => String(f.faction))) {
    if (Object.hasOwn(back, now)) applyFactionRenameToSettlement(stored, now, back[now]);
  }
  resolveFactionLabelsAtClose(stored);
  return stored;
};

/** @type {any} */ let host; /** @type {any} */ let neighbour;
/** the two towns as stored before the simpler names @type {any} */ let storedHost; /** @type {any} */ let storedNeighbour;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  host = generateSettlementPipeline({ ...birthConfig({ settType: 'town' }), _seatLawVersion: 2 }, null, { seed: 'dp-town-14', customContent: {} });
  neighbour = generateSettlementPipeline({ ...birthConfig({ settType: 'town' }), _seatLawVersion: 2 }, null, { seed: 'dp-town-15', customContent: {} });
  storedHost = asStoredBefore(host);
  storedNeighbour = asStoredBefore(neighbour);
}, HEAVY);

/** the host active, the neighbour narrated (its copy: its record with a sentence about its OWN power P), linked to the host's P @param {string} P @param {string} said @param {any} host @param {any} neighbour */
function twoSaves(P, said, host, neighbour) {
  const n = clone(neighbour);
  n.interSettlementRelationships = [...(n.interSettlementRelationships || []), { partnerSettlement: host.name, factionName: P, partnerFactionName: P, type: 'trade', description: 'a planted link' }];
  const own = `${said} keeps the north gate of ${n.name}; folk say the ${said.replace(/^The /, '')} answers to no one here. Trade with ${host.name} runs through its ${P}.`;
  const aiData = { aiSettlement: { ...clone(n), overview: own }, aiDailyLife: { morning: `${said} drills at dawn.` }, narrativeMode: 'narrated', narrativeGeneratedAt: '2020-01-01T00:00:00.000Z' };
  const st = create(immer((/** @type {any[]} */ ...a) => ({ ...stub(), .../** @type {any} */ (createAiSlice)(...a), .../** @type {any} */ (createSettlementSlice)(...a) })));
  const entry = (/** @type {string} */ id, /** @type {any} */ rec, /** @type {any} */ ai) => ({ id, name: rec.name, tier: rec.tier, settlement: clone(rec), ...(ai ? { aiData: clone(ai) } : {}), campaignState: { phase: 'draft', eventLog: [], systemState: {}, editedAt: null }, timestamp: '2020-01-01T00:00:00.000Z' });
  st.setState((/** @type {any} */ s) => {
    s.settlement = clone(host);
    s.savedSettlements = [entry('H', host, null), entry('N', n, aiData)];
    s.activeSaveId = 'H'; s.phase = 'draft'; s.eventLog = []; s.systemState = {};
  });
  return { st, aiData };
}

describe('a neighbour\'s AI copy takes only its keyed link', () => {
  for (const [label, P, said, B, stored] of /** @type {Array<[string, string, string, string, boolean]>} */ ([['(a)', 'Military/Guard', 'The Guard', 'Iron Watch', true], ['(b)', 'Merchants', 'Merchants', 'Salt Guilds', false]])) {
    it(`${label} C dp-town-14 renames "${P}" "${B}": C dp-town-15's copy keeps its own words; its link follows`, async () => {
      const [h, n] = stored ? [storedHost, storedNeighbour] : [host, neighbour];
      const fi = h.powerStructure.factions.findIndex((/** @type {any} */ f) => f.faction === P);
      expect(fi, `the host holds ${P}`).toBeGreaterThanOrEqual(0);
      expect(n.powerStructure.factions.map((/** @type {any} */ f) => f.faction), `the neighbour holds its own ${P}`).toContain(P);
      const { st, aiData } = twoSaves(P, said, h, n);
      const r = await st.getState().renameFaction(fi, B); await settle();
      expect(r.modifiedSaveIds).toEqual(['N']);
      const saved = st.getState().savedSettlements.find((/** @type {any} */ s) => s.id === 'N');
      // the record: its link keyed to the host moved, nothing else
      expect(saved.settlement.interSettlementRelationships.at(-1).partnerFactionName).toBe(B);
      const copy = saved.aiData.aiSettlement;
      expect(copy.overview, 'the neighbour\'s own words about its own power').toBe(aiData.aiSettlement.overview);
      expect(saved.aiData.aiDailyLife).toEqual(aiData.aiDailyLife);
      expect(copy.interSettlementRelationships.at(-1).partnerFactionName, 'the copy\'s link follows, keyed').toBe(B);
      // every leaf of the copy but its own overview equals the neighbour's record
      const rec = new Map(leaves(saved.settlement));
      expect(leaves(copy).filter(([p, t]) => p !== '.overview' && rec.get(p) !== t)).toEqual([]);
    }, HEAVY);
  }
});
