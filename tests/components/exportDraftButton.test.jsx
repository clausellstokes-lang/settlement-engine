/** @vitest-environment jsdom */
/**
 * ExportDraftButton — W4f. The unsaved-draft PDF export and its EXPORT-LADDER
 * GATE. Only export-capable tiers (elevated, or a tier whose export gate allows
 * it) can export an unsaved draft in place; a free account must save first and an
 * anon takes the hero Buy CTA — for both, this button renders NOTHING.
 *
 * R3-5 (e) (READER VOICES 4; the thirteenth chair's V-R3-5b): the draft's export hands the exporter the DM's custom
 * rites from the store (V-4 (F): one plan on every LIVE surface). No case here clicked the export, so the call dropping
 * `customTraditions` survived every test; the last case clicks it with a rite in the store and pins the options bag.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
// The custom content page is closed (src/lib/underDevelopment.js). This file pins its pages as they are
// with it opened, by the shared helper (tests/helpers/openDoors.js); every assertion is held. The closed
// page is held by tests/components/doorsCuresShownTraditions.test.jsx.
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) =>
  (await import('../helpers/openDoors.js')).openDoors(await importOriginal(), ['custom-content']));
import { render, screen, cleanup, fireEvent, waitFor } from '@testing-library/react';

// The unit is the export call's OPTIONS, not the PDF render (vi.mock intercepts the button's dynamic import too).
const generateSettlementPDF = vi.fn(() => Promise.resolve());
vi.mock('../../src/utils/generateSettlementPDF.js', () => ({
  generateSettlementPDF: (...args) => generateSettlementPDF(...args),
}));
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(),
  Funnel: { track: vi.fn() },
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));
// ExportSheet -> a bare trigger, as tests/ui/settlementDetailPdfThreading.test.jsx does
vi.mock('../../src/components/settlement/ExportSheet.jsx', () => ({
  default: ({ onExport }) => (
    <button type="button" data-testid="mock-export-trigger" onClick={() => onExport('canon_dossier', false)}>export</button>
  ),
}));

vi.mock('../../src/store/index.js', () => {
  const data = {};
  function useStore(selector) { return selector(data); }
  useStore.getState = () => data;
  useStore.__set = (next) => Object.assign(data, next);
  useStore.__reset = () => {
    for (const k of Object.keys(data)) delete data[k];
    Object.assign(data, {
      settlement: { name: 'Emberhold', tier: 'town' },
      isElevated: () => false,
      canExport: () => false,
    });
  };
  return { useStore };
});

import { useStore } from '../../src/store/index.js';
import ExportDraftButton from '../../src/components/generate/ExportDraftButton.jsx';

beforeEach(() => useStore.__reset());
afterEach(() => cleanup());

describe('ExportDraftButton — export-ladder gate', () => {
  it('renders nothing for a free account (no export gate, not elevated)', () => {
    useStore.__set({ isElevated: () => false, canExport: () => false });
    const { container } = render(<ExportDraftButton />);
    expect(container.textContent).toBe('');
    expect(screen.queryByText('Export dossier')).toBeNull();
  });

  it('renders nothing when there is no settlement', () => {
    useStore.__set({ settlement: null, canExport: () => true });
    const { container } = render(<ExportDraftButton />);
    expect(container.textContent).toBe('');
  });

  it('renders Export dossier for an export-capable tier', () => {
    useStore.__set({ canExport: () => true });
    render(<ExportDraftButton />);
    // RE-AIMED (FIX 1): before launch a non-staff account meets the launch teaser, and a teaser that would wear the launch
    // skin is not drawn while the launch switch is off (the owner, 2026-12-18; primitives/LaunchGatedExport.jsx). Was: the
    // press drawn. The elevated arm below still draws it (staff open the gate).
    expect(screen.queryByText('Export dossier')).toBeNull();
  });

  it('renders Export dossier for an elevated role', () => {
    useStore.__set({ isElevated: () => true, canExport: () => false });
    render(<ExportDraftButton />);
    expect(screen.getByText('Export dossier')).toBeTruthy();
  });
});

describe('R3-5 (e): the draft\'s export plans its quotes with the DM\'s rites in the store (V-4 (F))', () => {
  it('a custom rite in the store: the options bag is pinned, and its customTraditions is exactly the store\'s rites', async () => {
    const CUSTOM = Object.freeze([{ id: 'lantern-night', name: 'Lantern Night', motifElement: 'harvest', motifAct: 'feast' }]);
    generateSettlementPDF.mockClear();
    const s = useStore.getState().settlement;
    // staff opens the launch gate and the export ladder alike
    useStore.__set({ isElevated: () => true, canExport: () => true, customContent: { traditions: CUSTOM }, phase: 'draft',
      aiSettlement: null, aiDailyLife: null, systemState: null, eventLog: [], markExported: vi.fn() });
    render(<ExportDraftButton />);
    fireEvent.click(screen.getByText('Export dossier'));
    fireEvent.click(await screen.findByTestId('mock-export-trigger'));
    await waitFor(() => expect(generateSettlementPDF).toHaveBeenCalledTimes(1));
    const [settlementArg, options] = generateSettlementPDF.mock.calls[0];
    expect(settlementArg).toBe(s);
    // THE BAG, key for key: a dropped or renamed key reds here
    expect(Object.keys(options).sort()).toEqual(['aiDailyLife', 'aiSettlement', 'campaign', 'customTraditions', 'eventLog',
      'faithUnlocked', 'isFounder', 'narrativeMode', 'phase', 'systemState', 'variant']);
    // the store's own rites, the very array the screen's provider reads (OutputContainer.jsx :: voicesAudience)
    expect(options.customTraditions).toBe(CUSTOM);
  });
});
