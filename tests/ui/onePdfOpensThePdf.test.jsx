/**
 * @vitest-environment jsdom
 *
 * onePdfOpensThePdf.test.jsx: ONE BOUGHT PDF OPENS THE PDF AND NOTHING ELSE (MEND 1, unit (H); the twenty-fifth chair's ruling R24).
 * The saved settlement's export sheet is handed the Foundry module for a person whose plan holds exports, and never for the buyer of
 * that settlement's PDF; the PDF is handed to both. (The harness is settlementDetailPdfThreading.test.jsx's.)
 */
import { describe, test, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';

afterEach(cleanup);

// Analytics is fire-and-forget; stub it so the mount path stays quiet.
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(),
  Funnel: { track: vi.fn() },
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

// Pricing moments fire after a canon export — stub so no localStorage/upsell
// wiring runs inside the test.
vi.mock('../../src/lib/pricingMoments.js', () => ({
  triggerPricingMoment: vi.fn(),
}));

// The unit under test is handlePdfExport's OPTIONS, not the PDF render.
// vi.mock intercepts SettlementDetail's dynamic import of this module too.
const generateSettlementPDF = vi.fn(() => Promise.resolve());
vi.mock('../../src/utils/generateSettlementPDF.js', () => ({
  generateSettlementPDF: (...args) => generateSettlementPDF(...args),
}));

// The sheet draws "Foundry VTT Module" where it is handed that export, and only there (tests/components/lookPanelsExportSheet.test.jsx).
const handed = [];
vi.mock('../../src/components/settlement/ExportSheet.jsx', () => ({ default: (props) => { handed.push(props); return null; } }));
vi.mock('../../src/lib/flags.js', async (importOriginal) => ({ ...(await importOriginal()), flag: (name) => name === 'foundryExport' }));

// Store mock — a mutable singleton drives every selector; useStore.getState()
// returns it for handlePdfExport's imperative reads. Reset per test.
const storeState = {};
const baseState = () => ({
  hydrateAiFromSave: vi.fn(),
  hydrateFromSave: vi.fn(),
  revertCurrentToRaw: vi.fn(() => Promise.resolve()),
  clearAiSettlement: vi.fn(),
  aiSettlement: null,
  aiDailyLife: null,
  phase: 'canon',
  editMode: false,
  toggleEditMode: vi.fn(),
  isSettlementEdited: () => false,
  countSettlementEdits: () => 0,
  auth: { tier: 'anon', user: null },
  isElevated: () => false,
  // Export-access seam (owner ruling: only premium exports freely; free buys per
  // dossier). SettlementDetail's Export button now gates on canExport()/entitlement,
  // so the mock must answer them: premium is export-capable; a durable right lights
  // the button for a free tier. Read the tier live so per-test overrides apply.
  canExport: () => storeState.auth?.tier === 'premium',
  dossierEntitlements: {},
  refreshDossierEntitlement: vi.fn(),
  setPurchaseModalOpen: vi.fn(),
  setEditMode: vi.fn(),
  systemState: {},
  eventLog: [],
  isFounder: () => false,
  markExported: vi.fn(),
  // The live campaign world this fix threads. settlementIds mixes a string and
  // a NUMBER on purpose — membership and nameById must String-normalize.
  campaigns: [
    {
      id: 'c1',
      name: 'The Ember March',
      settlementIds: ['save-1', 2],
      worldState: { canonizedAt: '2026-01-01T00:00:00.000Z', tick: 12 },
      regionalGraph: { edges: [] },
    },
    // A second campaign this save does NOT belong to — must not be picked.
    { id: 'c2', name: 'Elsewhere', settlementIds: ['save-9'], worldState: { canonizedAt: 'x' } },
  ],
  savedSettlements: [
    { id: 'save-1', name: 'Stoneford', settlement: { id: 'save-1', name: 'Stoneford' } },
    { id: 2, settlement: { id: 2, name: 'Mossbridge' } },
    // Non-member — must be filtered OUT of campaign.settlements / nameById.
    { id: 'save-9', name: 'Farhold', settlement: { id: 'save-9', name: 'Farhold' } },
  ],
});

beforeEach(() => {
  generateSettlementPDF.mockClear();
  for (const k of Object.keys(storeState)) delete storeState[k];
  Object.assign(storeState, baseState());
});

vi.mock('../../src/store/index.js', () => {
  function useStore(selector) {
    return selector(storeState);
  }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

const detail = {
  name: 'Stoneford',
  settlement: { id: 'save-1', name: 'Stoneford', npcs: [], factions: [], neighbourNetwork: [] },
  saveData: { id: 'save-1' },
  config: {},
  institutionToggles: {},
  categoryToggles: {},
};

const noop = () => {};


async function sheetFor(over) {
  handed.length = 0;
  Object.assign(storeState, over);
  const { default: SettlementDetail } = await import('../../src/components/SettlementDetail.jsx');
  render(<SettlementDetail detail={detail} saves={[]} onBack={noop} onNavigate={noop} onSettlementClick={noop} />);
  const last = handed.at(-1);
  expect(last, 'anchored: the sheet is mounted').toBeTruthy();
  return [typeof last.onExport, typeof last.onExportFoundry];
}
const signedIn = (tier) => ({ auth: { tier, user: { id: 'u1' } } });

describe('what the export sheet is handed', () => {
  test('the buyer of this settlement\'s PDF: the PDF alone', async () => {
    expect(await sheetFor({ ...signedIn('free'), dossierEntitlements: { 'save-1': true } })).toEqual(['function', 'undefined']);
  });
  test('a plan that holds exports: the PDF and the module, a bought right beside it or not', async () => {
    expect(await sheetFor(signedIn('premium'))).toEqual(['function', 'function']);
    cleanup();
    expect(await sheetFor({ ...signedIn('premium'), dossierEntitlements: { 'save-1': true } })).toEqual(['function', 'function']);
  });
  test('a staff account: both, as before', async () => {
    expect(await sheetFor({ ...signedIn('free'), isElevated: () => true })).toEqual(['function', 'function']);
  });
});
