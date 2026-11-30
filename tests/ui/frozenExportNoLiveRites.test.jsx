/**
 * @vitest-environment jsdom
 *
 * tests/ui/frozenExportNoLiveRites.test.jsx — AUDIT-2.2's floor with REAL rites in the store (S-G1; READER VOICES 3's
 * R3-6, the chair's ruling of 02:03 UTC 2026-11-30).
 *
 * V-4 (F) once threaded the store's `customContent.traditions` into the frozen card's export as well, and
 * `tests/ui/frozenExportRightsFloor.test.jsx` caught it only as a stray `customTraditions: null`, because its store
 * holds no rites. This file mounts the frozen card with a REAL custom rite in the store, on a stored record whose page
 * that rite would change (C dp-city-4: the rite's own card speaks there). The export must still send exactly the phase,
 * and the quotes it prints must be the stored record's own. The mutant (the threading put back) reds both arms.
 *
 * "One plan on every surface" is the LIVE surfaces (SettlementDetail, ExportDraftButton, SessionMode): the frozen card
 * prints the stored record's plan. The floor file itself is the owner's, and this file leaves it byte-identical.
 */
import { describe, test, expect, afterEach, beforeEach, vi } from 'vitest';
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
const storeState = {};
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

/** @param {Record<string, unknown>} stored */
const baseState = (stored) => ({
  // premium, signed in, elevated, and the DM's own rite in the store: every gate a leak could ride is open
  auth: { tier: 'premium', user: { id: 'u1' } },
  isElevated: () => true,
  canExport: () => true,
  dossierEntitlements: { 'frozen-1': true },
  customContent: { traditions: CUSTOM },
  activeSaveId: 'frozen-1',
  campaigns: [{ id: 'c1', name: 'The Ember March', settlementIds: ['frozen-1'] }],
  savedSettlements: [{ id: 'frozen-1', name: String(stored.name), settlement: stored }],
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

describe('R3-6: the frozen export carries no live rite, with a REAL rite in the store', () => {
  test('C dp-city-4 stored, a custom rite in the store: the options are exactly { phase }, and the printed quotes are the stored record\'s own', async () => {
    const pipe = await import('../../src/generators/generateSettlementPipeline.js');
    const dens = await import('../../src/domain/density/densityCreateBoundary.js');
    const { printedQuotesOf } = await import('../../src/domain/voices/voicePlan.js');
    await dens.loadGenerationLawPayloads();
    const stored = pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'city' }), null, { seed: 'dp-city-4', customContent: {} });
    Object.assign(storeState, baseState(stored));
    // THE PLANT BITES: the store's rite would change this record's printed page (its own card speaks), so a frozen
    // export that carried it would print the live rite
    const own = printedQuotesOf(stored);
    const withRite = printedQuotesOf(stored, { customTraditions: CUSTOM });
    const riteCard = Object.keys(withRite).find((k) => k.startsWith('tradition:') && !(k in own));
    expect(riteCard, 'the store\'s rite prints a card the stored record does not').toBeTruthy();
    expectAbsentWithAnchor(Object.keys(own), riteCard, Object.keys(own)[0], 'the stored record prints no live rite');

    const { SettlementCard } = await import('../../src/components/settlements/SettlementCard.jsx');
    const save = { id: 'frozen-1', name: String(stored.name), accessState: 'inactive_plan', settlement: stored,
      campaignState: { phase: 'canon', eventLog: [], locks: {} }, savedAt: Date.parse('2026-02-01T00:00:00.000Z') };
    render(
      <table>
        <tbody>
          <SettlementCard s={save} allModifiers={new Map()} onView={() => {}} deleteId={null} setDeleteId={() => {}}
            deleteConfirmed={() => {}} campaigns={storeState.campaigns} addToCampaign={() => {}} removeFromCampaign={() => {}}
            currentCampaignId="c1" regionalCounts={{}} onReactivate={() => {}} canReactivate reactivatingId={null}
            onCanonize={() => {}} nameFor={(id) => String(id)} onCreateCampaign={() => {}} onNavigate={() => {}} canManageCampaigns />
        </tbody>
      </table>,
    );
    // POSITIVE CONTROL: the frozen arm rendered and exported
    fireEvent.click(await screen.findByRole('button', { name: /Export PDF/i }));
    await waitFor(() => expect(generateSettlementPDF).toHaveBeenCalledTimes(1));
    const [settlementArg, options] = generateSettlementPDF.mock.calls[0];
    expect(settlementArg).toBe(stored);
    // EXACTLY the phase: no rite, not even a null key
    expect(options).toEqual({ phase: 'canon' });
    // and what the exporter prints from these options is the stored record's own page
    expect(printedQuotesOf(settlementArg, options)).toEqual(own);
  }, 120_000);
});
