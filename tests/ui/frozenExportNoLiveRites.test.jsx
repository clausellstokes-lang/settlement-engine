/**
 * @vitest-environment jsdom
 *
 * tests/ui/frozenExportNoLiveRites.test.jsx — AUDIT-2.2's floor with REAL rites in the store (S-G1; READER VOICES 3's
 * R3-6, the chair's ruling of 02:03 UTC 2026-11-30), MOVED BY ITS MEANING at POINT 128 U5 (the owner's decision (5),
 * OWNER-ANSWERS-2026-11-30.md, 04:34 UTC: "A lapsed plan's frozen card PDF DOES print the custom rites the DM authored
 * (their own content, read-only), and still never live campaign or world state"; the chair's ruling of 06:26 UTC, U5
 * option (a), RULINGS-128).
 *
 * Until U5 this file pinned the frozen card's export to exactly `{ phase }`: the DM's rites, which reach the card only
 * through the live store (the save carries none), did not cross. Now the frozen card reads ONE thing live: the DM's
 * authored library, `customContent.traditions`, and nothing else from the store. This file mounts the frozen card with a
 * REAL custom rite in the store AND every live world value in reach (a live campaign holding the save, its worldState and
 * regionalGraph, the store's live working settlement differing from the stored one, and the props CampaignFolder hands
 * the card), on a stored record whose page that rite changes (C dp-city-4: the rite's own card speaks there), and asserts:
 *   - the export sends the STORED record, and the options bag holds EXACTLY `phase` and `customTraditions`;
 *   - `customTraditions` is the DM's library, and the rite PRINTS: the quotes the exporter plans from these options are
 *     the stored record's own page with the rite, as the live screen's;
 *   - no live world value crosses, by value identity and by key name, deep;
 *   - with no library loaded, the bag is still those two keys, the rite is `null`, the page is the stored record's own,
 *     and the export does not fail.
 * THE MUTANTS (CONFIRMED): the library not passed reds all three arms (the bag is `{ phase }`, the rite does not print,
 * and the third arm's anchor key is gone); the live worldState passed beside it reds all three (the exact bag, and the
 * live value by identity and by key).
 */
import { describe, test, expect, afterEach, beforeEach, beforeAll, vi } from 'vitest';
// The custom content page is closed (src/lib/underDevelopment.js). This file pins its pages as they are
// with it opened, by the shared helper (tests/helpers/openDoors.js); every assertion is held. The closed
// page is held by tests/components/doorsCuresShownTraditions.test.jsx.
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) =>
  (await import('../helpers/openDoors.js')).openDoors(await importOriginal(), ['custom-content']));
import { render, cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

afterEach(cleanup);

const generateSettlementPDF = vi.fn(() => Promise.resolve());
vi.mock('../../src/utils/generateSettlementPDF.js', () => ({
  generateSettlementPDF: (...args) => generateSettlementPDF(...args),
  default: (...args) => generateSettlementPDF(...args),
}));
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(),
  Funnel: { track: vi.fn(), paidAction: vi.fn() },
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

const CUSTOM = Object.freeze([{ id: 'lantern-night', name: 'Lantern Night', motifElement: 'harvest', motifAct: 'feast' }]);
const LIVE_WORLD_STATE = Object.freeze({ canonizedAt: '2026-01-01T00:00:00.000Z', tick: 42, rngSeed: 'live-seed', stressors: [] });
const LIVE_REGIONAL_GRAPH = Object.freeze({ edges: [{ id: 'edge.frozen-1.other-1', from: 'frozen-1', to: 'other-1', relationshipType: 'rival' }], channels: [] });
const storeState = {};
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

/** @type {any} */ let stored;
/** @type {any} */ let liveSettlement;
/** @type {any} */ let liveCampaign;
beforeAll(async () => {
  const pipe = await import('../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  stored = pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'city' }), null, { seed: 'dp-city-4', customContent: {} });
  // the LIVE working copy: present and DIFFERENT; if the frozen path reached for the store's settlement, this would arrive
  liveSettlement = Object.freeze({ ...stored, name: `${stored.name} After Commit` });
  liveCampaign = Object.freeze({ id: 'c1', name: 'The Ember March', settlementIds: ['frozen-1', 'other-1'], worldState: LIVE_WORLD_STATE, regionalGraph: LIVE_REGIONAL_GRAPH });
}, 120_000);

/** @param {unknown} library the store's customContent.traditions (undefined: no library loaded) */
const baseState = (library) => ({
  // premium, signed in, elevated: every gate a leak could ride is open
  auth: { tier: 'premium', user: { id: 'u1' } },
  isElevated: () => true,
  canExport: () => true,
  dossierEntitlements: { 'frozen-1': true },
  ...(library === undefined ? {} : { customContent: { traditions: library } }),
  settlement: liveSettlement,
  activeSaveId: 'frozen-1',
  campaigns: [liveCampaign],
  savedSettlements: [{ id: 'frozen-1', name: String(stored.name), settlement: stored }, { id: 'other-1', name: 'Mossbridge', settlement: { id: 'other-1', name: 'Mossbridge' } }],
  advanceInFlight: [],
  campaignMutationLocks: [],
  getSettlementDeletionBlock: () => null,
  getCampaignMutationBlock: () => null,
  getCampaignMembershipBlock: () => null,
  setPurchaseModalOpen: vi.fn(),
  markExported: vi.fn(),
});

beforeEach(() => {
  generateSettlementPDF.mockClear();
  for (const k of Object.keys(storeState)) delete storeState[k];
});

/** Every key name anywhere in a value. */
function allKeys(value, out = new Set(), seen = new Set()) {
  if (!value || typeof value !== 'object' || seen.has(value)) return out;
  seen.add(value);
  for (const [k, v] of Object.entries(value)) { if (!Array.isArray(value)) out.add(k); allKeys(v, out, seen); }
  return out;
}
/** The paths at which a live value sits in a value, by identity, deep. */
function livePaths(value, path = 'options', out = [], seen = new Set()) {
  for (const [needle, what] of [[LIVE_WORLD_STATE, 'worldState'], [LIVE_REGIONAL_GRAPH, 'regionalGraph'], [liveSettlement, 'the live settlement'], [liveCampaign, 'the live campaign']]) {
    if (value === needle) out.push(`${path} === ${what}`);
  }
  if (!value || typeof value !== 'object' || seen.has(value)) return out;
  seen.add(value);
  for (const [k, v] of Object.entries(value)) livePaths(v, `${path}.${k}`, out, seen);
  return out;
}

async function mountFrozenCardAndExport(settlement = stored) {
  const { SettlementCard } = await import('../../src/components/settlements/SettlementCard.jsx');
  const save = { id: 'frozen-1', name: String(settlement.name), accessState: 'inactive_plan', settlement,
    campaignState: { phase: 'canon', eventLog: [], locks: {} }, savedAt: Date.parse('2026-02-01T00:00:00.000Z') };
  render(
    <table>
      <tbody>
        <SettlementCard s={save} allModifiers={new Map()} onView={() => {}} deleteId={null} setDeleteId={() => {}}
          deleteConfirmed={() => {}} campaigns={storeState.campaigns} addToCampaign={() => {}} removeFromCampaign={() => {}}
          currentCampaignId="c1" regionalCounts={{}} onReactivate={() => {}} canReactivate reactivatingId={null}
          onCanonize={() => {}} worldState={LIVE_WORLD_STATE} regionalGraph={LIVE_REGIONAL_GRAPH}
          nameFor={(id) => String(id)} onCreateCampaign={() => {}} onNavigate={() => {}} canManageCampaigns />
      </tbody>
    </table>,
  );
  // POSITIVE CONTROL: the frozen arm rendered and exported
  fireEvent.click(await screen.findByRole('button', { name: /Export PDF/i }));
  await waitFor(() => expect(generateSettlementPDF).toHaveBeenCalledTimes(1));
  return generateSettlementPDF.mock.calls[0];
}

describe('U5: the frozen export carries the DM\'s authored rites, and nothing live', () => {
  test('C dp-city-4 stored, a custom rite in the store: the bag is exactly { phase, customTraditions }, and the rite prints', async () => {
    const { printedQuotesOf } = await import('../../src/domain/voices/voicePlan.js');
    Object.assign(storeState, baseState(CUSTOM));
    // THE PLANT BITES: the rite changes this record's printed page (its own card speaks)
    const own = printedQuotesOf(stored);
    const withRite = printedQuotesOf(stored, { customTraditions: CUSTOM });
    const riteCard = Object.keys(withRite).find((k) => k.startsWith('tradition:') && !(k in own));
    expect(riteCard, 'the DM\'s rite prints a card the stored record alone does not').toBeTruthy();

    const [settlementArg, options] = await mountFrozenCardAndExport();
    expect(settlementArg).toBe(stored);
    expect(Object.keys(options).sort()).toEqual(['customTraditions', 'phase']);
    expect(options.phase).toBe('canon');
    expect(options.customTraditions).toEqual(CUSTOM);
    // the rite PRINTS: what the exporter plans from these options is the stored record's page with the rite
    expect(Object.keys(printedQuotesOf(settlementArg, options))).toContain(riteCard);
    expect(printedQuotesOf(settlementArg, options)).toEqual(withRite);
  }, 120_000);

  test('no library loaded: the bag is still { phase, customTraditions: null }, the page is the stored record\'s own, the export does not fail', async () => {
    const { printedQuotesOf } = await import('../../src/domain/voices/voicePlan.js');
    Object.assign(storeState, baseState(undefined));
    const [settlementArg, options] = await mountFrozenCardAndExport();
    expect(settlementArg).toBe(stored);
    expect(options).toEqual({ phase: 'canon', customTraditions: null });
    expect(printedQuotesOf(settlementArg, options)).toEqual(printedQuotesOf(stored));
    expect(screen.queryByRole('alert')).toBeNull();
  }, 120_000);

  test('no live world value crosses the frozen seam, by identity and by key name, deep', async () => {
    Object.assign(storeState, baseState(CUSTOM));
    const [settlementArg, options] = await mountFrozenCardAndExport();
    expect(settlementArg).not.toBe(liveSettlement);
    expect(livePaths(options)).toEqual([]);
    const keys = [...allKeys(options)];
    for (const k of ['campaign', 'worldState', 'regionalGraph', 'nameById', 'nameFor', 'settlements', 'faithUnlocked', 'eventLog', 'systemState']) {
      expectAbsentWithAnchor(keys, k, 'customTraditions', 'a live key in the frozen bag');
    }
  }, 120_000);

  // READER 128's finding 7 and READER 128 DELTA's finding 2; the chair's rulings 128-S7 F7 and 128-S14 (1). The export
  // reads the DM's library LIVE at the click (U5 option (a)), and a LIT save prints none of the DM's traditions (its
  // chapter is the mirror's), so a sentence about "your own traditions" is false for a lit town. The sentence claims only
  // what is true of every town. MOVED BY ITS MEANING from 128-S9's sentence; red first on it by the LIT fixture below.
  // The owner's veto (OWNER-VETO-128b.md, F7).
  test('the frozen card\'s export sentence is true of an unlit and a LIT save alike (it claims nothing of the traditions)', async () => {
    const { deriveFoundingTraditions } = await import('../../src/domain/traditions/genesis.js');
    const { dmRitesChapterVisible } = await import('../../src/pdf/variants.js');
    const lit = { ...stored, traditions: deriveFoundingTraditions(stored) };
    expect(lit.traditions.length).toBeGreaterThan(0);
    for (const save of [stored, lit]) {
      cleanup(); generateSettlementPDF.mockClear();
      Object.assign(storeState, baseState(CUSTOM));
      const [settlementArg] = await mountFrozenCardAndExport(save);
      expect(settlementArg).toBe(save);
      // PLAIN REST 1: the tooltip only repeated the button's label, so it went; the button
      // carries no sentence at all now, and so none about the traditions.
      expect(screen.getByRole('button', { name: /Export PDF/i }).getAttribute('title'))
        .toBeNull();
    }
    // the fact that made the old clause false: a lit save's export prints none of the DM's rites
    expect(dmRitesChapterVisible({ variant: 'canon_dossier', lit: true, dmRites: CUSTOM.length })).toBe(false);
  }, 120_000);
});

