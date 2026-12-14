/**
 * @vitest-environment jsdom
 *
 * tests/ui/settlementDetailPdfThreading.test.jsx — W4f dead-path fix pin.
 *
 * THE DEFECT THIS PINS AGAINST: the premium PDF "Faith & War" chapter is gated
 * by faithChapterVisible (variants.js) on `faithUnlocked && hasLiveWorld` — but
 * SettlementDetail's handlePdfExport never threaded `campaign` or
 * `faithUnlocked` to generateSettlementPDF, so a PREMIUM user exporting a canon
 * campaign settlement never received the chapter they paid for (dead-pathed in
 * the safe direction).
 *
 * Pins, via a mounted SettlementDetail driving a mocked generateSettlementPDF:
 *   (a) premium + campaign membership → faithUnlocked:true and a `campaign`
 *       payload with a PLAIN-OBJECT nameById (F41: NO function-valued field
 *       anywhere in the options — a nameFor function would DataCloneError the
 *       worker postMessage and silently demote every export to the main-thread
 *       fallback). Membership is String-normalized (number/string id mixes).
 *   (b) free / anon → faithUnlocked:false, and the threaded value keeps
 *       faithChapterVisible shut. The gate stays load-bearing.
 *
 * R3-5 (d) (READER VOICES 4; the thirteenth chair's V-R3-5b): the DM's custom rites in the store reach the
 * export's options bag (V-4 (F): one plan on every LIVE surface). No case here held a rite in the store, so
 * handlePdfExport dropping `customTraditions` survived every test; the case at the end pins the bag.
 *
 * Idioms follow tests/ui/settlementdetail.smoke.test.jsx: mocked store
 * singleton + mocked analytics; ExportSheet is mocked down to a button that
 * fires onExport so the export path runs without the picker chrome.
 */

import { describe, test, expect, afterEach, beforeEach, vi } from 'vitest';
// The custom content page is closed (src/lib/underDevelopment.js). This file pins its pages as they are
// with it opened, by the shared helper (tests/helpers/openDoors.js); every assertion is held. The closed
// page is held by tests/components/doorsCuresShownTraditions.test.jsx.
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) =>
  (await import('../helpers/openDoors.js')).openDoors(await importOriginal(), ['custom-content']));
import { render, cleanup, fireEvent, waitFor } from '@testing-library/react';
import { faithChapterVisible } from '../../src/pdf/variants.js';
import { track, EVENTS } from '../../src/lib/analytics.js';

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

// ExportSheet → a bare trigger so the test can fire onExport without driving
// the variant-picker chrome.
vi.mock('../../src/components/settlement/ExportSheet.jsx', () => ({
  default: ({ onExport }) => (
    <button data-testid="mock-export-trigger" onClick={() => onExport('canon_dossier')}>
      export
    </button>
  ),
}));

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

async function mountAndExport() {
  const SettlementDetail = (await import('../../src/components/SettlementDetail.jsx')).default;
  const utils = render(
    <SettlementDetail
      detail={detail}
      setDetail={noop}
      saves={[]}
      _setSaves={noop}
      linking={false}
      setLinking={noop}
      editNamesOpen={false}
      setEditNamesOpen={noop}
      handleLink={noop}
      removeNeighbour={noop}
      applyRename={noop}
      onLoad={noop}
    />,
  );
  fireEvent.click(utils.getAllByTestId('mock-export-trigger')[0]);
  await waitFor(() => expect(generateSettlementPDF).toHaveBeenCalledTimes(1));
  return generateSettlementPDF.mock.calls[0];
}

/** Deep-walk for function-valued fields — the F41 worker-cloneability pin. */
function findFunctionPaths(value, path = 'options', out = [], seen = new Set()) {
  if (typeof value === 'function') {
    out.push(path);
    return out;
  }
  if (!value || typeof value !== 'object' || seen.has(value)) return out;
  seen.add(value);
  for (const [k, v] of Object.entries(value)) {
    findFunctionPaths(v, `${path}.${k}`, out, seen);
  }
  return out;
}

describe('SettlementDetail handlePdfExport — W4f campaign/faith threading', () => {
  test('a matching active save exports the live settlement, not the opening detail snapshot', async () => {
    storeState.auth = { tier: 'premium', user: { id: 'u1' } };
    storeState.activeSaveId = 'save-1';
    storeState.settlement = {
      ...detail.settlement,
      name: 'Stoneford After Commit',
      npcs: [{ id: 'npc-1', name: 'Mara', goal: { short: 'restore_order' } }],
    };

    const [settlementArg] = await mountAndExport();

    expect(settlementArg).toBe(storeState.settlement);
    expect(settlementArg.name).toBe('Stoneford After Commit');
  });

  test('a different active save cannot bleed its working settlement into this dossier', async () => {
    storeState.auth = { tier: 'premium', user: { id: 'u1' } };
    storeState.activeSaveId = 'save-9';
    storeState.settlement = {
      id: 'save-9',
      name: 'Farhold Working Copy',
      npcs: [],
      factions: [],
      neighbourNetwork: [],
    };

    const [settlementArg] = await mountAndExport();

    expect(settlementArg).toBe(detail.settlement);
    expect(settlementArg.name).toBe('Stoneford');
  });

  test('premium + campaign membership threads faithUnlocked:true and a plain-data campaign (nameById, never nameFor)', async () => {
    storeState.auth = { tier: 'premium', user: { id: 'u1' } };
    const [settlementArg, options] = await mountAndExport();

    expect(settlementArg).toBe(detail.settlement);
    expect(options.faithUnlocked).toBe(true);
    expect(options.variant).toBe('canon_dossier');

    // The owning campaign resolved by String-normalized membership.
    const c = options.campaign;
    expect(c).toBeTruthy();
    expect(c.settlementId).toBe('save-1');
    expect(c.worldState).toBe(storeState.campaigns[0].worldState);
    expect(c.regionalGraph).toBe(storeState.campaigns[0].regionalGraph);

    // Members only (string 'save-1' + NUMBER 2), non-member 'save-9' excluded.
    expect(c.settlements.map(e => String(e.id)).sort()).toEqual(['2', 'save-1']);

    // nameById is a PLAIN OBJECT keyed by String(id) — not a Map, not a function.
    expect(Object.getPrototypeOf(c.nameById)).toBe(Object.prototype);
    expect(c.nameById).toEqual({ 'save-1': 'Stoneford', 2: 'Mossbridge' });
    expect(c.nameFor).toBeUndefined();

    // F41: NOTHING function-valued crosses generateSettlementPDF's options —
    // a function would DataCloneError the worker postMessage.
    expect(findFunctionPaths(options)).toEqual([]);
    // And the whole options bag survives an actual structured clone.
    expect(() => structuredClone(options)).not.toThrow();
  });

  test('free-with-entitlement export threads faithUnlocked:false — the chapter gate stays shut', async () => {
    // Post-ruling: anon/free cannot export freely (they buy per dossier). A free
    // tier that HAS paid the $2.99 durable right can export — and must still NOT
    // receive the premium Faith & War chapter (faithUnlocked stays false since the
    // buyer is not premium). That is exactly what this pins.
    storeState.auth = { tier: 'free', user: { id: 'u2' } };
    storeState.dossierEntitlements = { 'save-1': true };
    const [, options] = await mountAndExport();

    expect(options.faithUnlocked).toBe(false);
    // Close the loop on the gate itself: even with the live world threaded
    // (hasLiveWorld true), the value this export path passed keeps the
    // Faith & War chapter hidden.
    expect(faithChapterVisible({
      variant: 'canon_dossier',
      phase: 'canon',
      hasLiveWorld: !!options.campaign,
      faithUnlocked: options.faithUnlocked,
    })).toBe(false);
    // Still plain data on the free path too.
    expect(findFunctionPaths(options)).toEqual([]);
  });

  test('a settlement outside every campaign threads campaign:null (byte-identical off-state)', async () => {
    storeState.campaigns = [
      { id: 'c2', name: 'Elsewhere', settlementIds: ['save-9'], worldState: { canonizedAt: 'x' } },
    ];
    storeState.auth = { tier: 'premium', user: { id: 'u1' } };
    const [, options] = await mountAndExport();

    expect(options.campaign).toBeNull();
    // Premium alone doesn't conjure a chapter — no live world, no chapter.
    expect(faithChapterVisible({
      variant: 'canon_dossier',
      phase: 'canon',
      hasLiveWorld: !!options.campaign,
      faithUnlocked: options.faithUnlocked,
    })).toBe(false);
  });
});

/**
 * THE FUNNEL'S DENOMINATOR, PROVEN THROUGH A MOUNTED SURFACE. `PDF_EXPORT_CLICKED`
 * was a frozen constant with a dictionary row, an edge-bundle mirror and a
 * name-assertion in tests/lib/analytics.test.js — and no emitter anywhere in src/,
 * so `PDF_EXPORT_COMPLETED` counted successes against nothing. A source scan guards
 * the class (tests/lib/analytics.test.js); this pins the behaviour on a real export
 * click, through the same mounted SettlementDetail the threading pins above drive.
 *
 * It must fire BEFORE the exporter is reached: the export surfaces load the PDF
 * module by dynamic import, so an emit inside the exporter would miss exactly the
 * failure a denominator exists to reveal — a chunk that never loads.
 */
describe('an export click reports intent (the funnel denominator)', () => {
  test('clicking export emits PDF_EXPORT_CLICKED with the settlement scope', async () => {
    storeState.auth = { tier: 'premium', user: { id: 'u1' } };
    // The mocked track is a file-level spy shared by every test above, so clear it
    // first — otherwise "exactly one" would count this file's earlier exports and
    // the assertion would mean nothing.
    track.mockClear();
    await mountAndExport();
    const clicked = track.mock.calls.filter(([name]) => name === EVENTS.PDF_EXPORT_CLICKED);
    // anchored: exactly one intent per click — not zero, and not a double-fire that
    // would inflate the denominator against COMPLETED.
    expect(clicked).toHaveLength(1);
    expect(clicked[0][1]).toMatchObject({ scope: 'settlement' });
  });
});

describe('R3-5 (d): the saved town\'s export plans its quotes with the DM\'s rites in the store (V-4 (F))', () => {
  test('a custom rite in the store: the options bag is pinned, and its customTraditions is exactly the store\'s rites', async () => {
    const CUSTOM = Object.freeze([{ id: 'lantern-night', name: 'Lantern Night', motifElement: 'harvest', motifAct: 'feast' }]);
    storeState.auth = { tier: 'premium', user: { id: 'u1' } };
    storeState.customContent = { traditions: CUSTOM };
    const [settlementArg, options] = await mountAndExport();
    expect(settlementArg).toBe(detail.settlement);
    // THE BAG, key for key: a dropped or renamed key reds here
    expect(Object.keys(options).sort()).toEqual(['aiDailyLife', 'aiSettlement', 'campaign', 'customTraditions', 'eventLog',
      'faithUnlocked', 'isFounder', 'narrativeMode', 'phase', 'systemState', 'variant']);
    // the store's own rites, the very array the screen's provider reads (OutputContainer.jsx :: voicesAudience)
    expect(options.customTraditions).toBe(CUSTOM);
  });
});
