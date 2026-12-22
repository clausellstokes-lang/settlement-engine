/**
 * @vitest-environment jsdom
 *
 * Row 1454: a narrated settlement's house lines go through the same print step as the plain copy's
 * (domain/display/printRecord.js), in the PDF export and in the Foundry module's.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';

const handed = vi.hoisted(() => ({ foundry: null, props: null, store: {} }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
vi.mock('../../src/lib/pricingMoments.js', () => ({ triggerPricingMoment: vi.fn() }));
vi.mock('../../src/foundry/generateFoundryModule.js', () => ({ generateFoundryModule: (...args) => { handed.foundry = args; return Promise.resolve(); } }));
vi.mock('../../src/components/settlement/ExportSheet.jsx', () => ({
  default: ({ onExportFoundry }) => <button data-testid="foundry" onClick={() => onExportFoundry('canon_dossier')}>module</button>,
}));
vi.mock('../../src/lib/flags.js', async (original) => { const real = await original(); return { ...real, flag: (name) => (/foundry/i.test(name) ? true : real.flag(name)) }; });
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(handed.store);
  useStore.subscribe = () => () => {};
  useStore.getState = () => handed.store;
  return { useStore };
});

const STORED = 'Meeting place and administrative center.';
// RE-AIMED 2026-12-22 (RUN 2, row 1312, a3be0182a9): the stored line prints in plain words (display/institutionDescPlain.js)
const PRINTED = 'Where the town meets, and where its affairs are run.';
const town = () => ({ id: 'save-1', name: 'Stoneford', tier: 'town', npcs: [], factions: [], neighbourNetwork: [], institutions: [{ name: 'Town hall', category: 'Government', desc: STORED }] });

beforeEach(() => {
  const noop = vi.fn();
  handed.foundry = null; handed.props = null;
  handed.store = {
    hydrateAiFromSave: noop, hydrateFromSave: noop, revertCurrentToRaw: noop, clearAiSettlement: noop, aiSettlement: town(), aiDailyLife: null,
    phase: 'canon', editMode: false, toggleEditMode: noop, isSettlementEdited: () => false, countSettlementEdits: () => 0,
    auth: { tier: 'premium', user: { id: 'u1' } }, isElevated: () => false, canExport: () => true, dossierEntitlements: {},
    refreshDossierEntitlement: noop, setPurchaseModalOpen: noop, setEditMode: noop, systemState: {}, eventLog: [], isFounder: () => false,
    markExported: noop, campaigns: [], savedSettlements: [],
  };
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe('the narrated copy is printed as the plain one is', () => {
  test('the Foundry module is handed the narrated line as printed', async () => {
    const { default: SettlementDetail } = await import('../../src/components/SettlementDetail.jsx');
    const noop = () => {};
    const s = town();
    const { getAllByTestId } = render(<SettlementDetail detail={{ name: s.name, settlement: s, saveData: { id: 'save-1' }, config: {}, institutionToggles: {}, categoryToggles: {} }}
      setDetail={noop} saves={[]} _setSaves={noop} linking={false} setLinking={noop} editNamesOpen={false} setEditNamesOpen={noop} handleLink={noop} removeNeighbour={noop} applyRename={noop} onLoad={noop} />);
    fireEvent.click(getAllByTestId('foundry')[0]);
    await waitFor(() => expect(handed.foundry).not.toBeNull(), { timeout: 30_000 });
    expect(handed.foundry[1].narrativeMode).toBe(true);
    expect(handed.foundry[0].institutions[0].desc, 'the plain copy').toBe(PRINTED);
    expect(handed.foundry[1].aiSettlement.institutions[0].desc).toBe(PRINTED);
  }, 60_000);

  test('the PDF is handed the narrated line as printed, and the stored line stays', async () => {
    vi.stubGlobal('Worker', class { postMessage({ id, props }) { handed.props = props; queueMicrotask(() => this.onmessage({ data: { id, ok: true, blob: new Blob(['x']) } })); } terminate() {} });
    URL.createObjectURL = () => 'blob:x'; URL.revokeObjectURL = () => {};
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const { generateSettlementPDF } = await import('../../src/utils/generateSettlementPDF.js');
    const ai = town();
    await generateSettlementPDF(town(), { aiSettlement: ai, narrativeMode: true });
    expect(handed.props.settlement.institutions[0].desc, 'the plain copy').toBe(PRINTED);
    expect(handed.props.aiSettlement.institutions[0].desc).toBe(PRINTED);
    expect(ai.institutions[0].desc).toBe(STORED);
  }, 60_000);
});
