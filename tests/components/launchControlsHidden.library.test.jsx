/** @vitest-environment jsdom */
/**
 * launchControlsHidden.library.test.jsx - ROW 4 OF THE CENSUS (the owner, 2026-12-18: "For now we can hide the purple buttons
 * because that's for launch"; the chair's ruling of 00:08 UTC on 2026-12-19): while the launch controls are hidden, a campaign's
 * "Books and export" menu, whose three export rows open only the launch dialog for a viewer whose exports are closed, would hold
 * one row; A MENU LEFT WITH ONE ROW IS NOT DRAWN, and its one row ("Import notes") stands in its place, the same act and word, in
 * the kind the menu's button wore. A staff account (exports open) and a build with the switch on keep the menu as before.
 * RE-AIMED (the owner, 2026-12-24: "The problem with action is that it creates a box"): "Books and export" is no menu, it unfolds a
 * row of buttons in the page's flow; the same rule and the same four acts, read as buttons. The prologue is exportLaunchTeaser.test.jsx's, the switch read from the same hoisted gate.
 */
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';

const { storeRef, gate } = vi.hoisted(() => ({ storeRef: { current: {} }, gate: { open: false, shown: false } }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(storeRef.current);
  useStore.getState = () => storeRef.current;
  useStore.subscribe = () => () => {};
  return { useStore };
});
vi.mock('../../src/lib/launchGate.js', () => ({
  purchasesOpen: () => gate.open,
  PURCHASES_CLOSED_CODE: 'purchases_not_open',
  purchasesClosedError: () => new Error('closed'),
  launchControlsShown: () => gate.open || gate.shown,
}));
// The Realm's page is closed in this build, and while it is "Import notes" is not drawn (MEND 1 (F8)); this file pins the menu as it
// is when that page is open, but for its last cases.
const realm = vi.hoisted(() => ({ open: true }));
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, doorClosed: (name) => (name === actual.DOOR.REALM && realm.open ? false : actual.doorClosed(name)) };
});
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: true, supabase: null }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(),
  Funnel: { track: vi.fn(), paidAction: vi.fn() },
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));
// ExportDraftButton's real handler opens the variant sheet; the stand-in records that it did.
const { sheetOpened } = vi.hoisted(() => ({ sheetOpened: { count: 0 } }));
vi.mock('../../src/components/settlement/ExportSheet.jsx', () => ({
  default: (props) => { if (props.open) sheetOpened.count += 1; return null; },
}));
vi.mock('../../src/utils/generateSettlementPDF.js', () => ({ generateSettlementPDF: vi.fn(() => Promise.resolve()), default: vi.fn(() => Promise.resolve()) }));

import { CampaignFolder } from '../../src/components/settlements/CampaignFolder.jsx';

afterEach(() => { cleanup(); vi.clearAllMocks(); });
beforeEach(() => { gate.open = false; gate.shown = false; realm.open = true; });

const SETTLEMENT = Object.freeze({ id: 'f1', name: 'Stoneford', tier: 'town', npcs: [], factions: [], neighbourNetwork: [] });

/** A premium owner (every non-staff export door open), staff or not. */
function owner(staff) {
  storeRef.current = {
    auth: { tier: 'premium', user: { id: 'u1' } },
    isElevated: () => staff, canExport: () => true, canSave: () => true,
    dossierEntitlements: {}, refreshDossierEntitlement: () => {}, setActiveSaveId: () => {},
    phase: 'canon', eventLog: [], aiSettlement: null, aiDailyLife: null, settlement: SETTLEMENT,
    savedSettlements: [], campaigns: [], advanceInFlight: [], campaignMutationLocks: [],
    getSettlementDeletionBlock: () => null, getCampaignMutationBlock: () => null, getCampaignMembershipBlock: () => null,
    isAdvanceInFlight: () => false, isCampaignMutationLocked: () => false, markExported: vi.fn(),
  };
}

const folder = () => render(<CampaignFolder campaign={{ id: 'c1', name: 'Realm', collapsed: true }} settlements={[{ id: 's1', name: 'A', settlement: SETTLEMENT }]} canManageCampaigns toggleCollapsed={() => {}} />);

describe('row 4: a campaign\'s "Books and export", with the launch controls hidden', () => {
  it('off, not staff: no "Books and export"; "Import notes" stands in its place, in the same kind, and opens the import', () => {
    owner(false);
    folder();
    expect(screen.getByRole('button', { name: 'Rename Realm' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Books and export/ })).toBeNull();
    const imp = screen.getByRole('button', { name: 'Import notes' });
    expect(imp.getAttribute('aria-haspopup')).toBeNull();
    expect(document.querySelector('[data-skin="launch"]')).toBeNull();
    fireEvent.click(imp);
    expect(screen.queryByRole('menu')).toBeNull();
  });

  // POP-UPS 4, N6 (the owner's order of 2026-12-20: the sign-in is the one pop-up the site keeps).
  it('"Import notes" pressed unfolds the import as a row right under the campaign\'s head, no layer; pressed again it folds', async () => {
    owner(false);
    const { container } = folder();
    const imp = screen.getByRole('button', { name: 'Import notes' });
    expect(imp.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(imp);
    const region = await screen.findByRole('region', { name: 'Import notes' });
    expect(imp.getAttribute('aria-expanded')).toBe('true');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(container.querySelector('[aria-modal]')).toBeNull();
    const head = imp.closest('div[style*="border-top"]');
    expect(head.nextElementSibling, 'the row right after the head').toBe(region);
    fireEvent.click(imp);
    expect(screen.queryByRole('region', { name: 'Import notes' })).toBeNull();
    expect(imp.getAttribute('aria-expanded')).toBe('false');
  });

  it('Escape inside the unfolded import folds it, the writing mark back on "Import notes"', async () => {
    owner(false);
    folder();
    const imp = screen.getByRole('button', { name: 'Import notes' });
    fireEvent.click(imp);
    const region = await screen.findByRole('region', { name: 'Import notes' });
    fireEvent.keyDown(region.querySelector('textarea'), { key: 'Escape' });
    expect(screen.queryByRole('region', { name: 'Import notes' })).toBeNull();
    expect(document.activeElement).toBe(imp);
  });

  it('off, staff (exports open): it stands with its four, as before', () => {
    owner(true);
    folder();
    fireEvent.click(screen.getByRole('button', { name: /Books and export/ }));
    for (const name of ['World book', 'Player book', 'Campaign PDF', 'Import notes']) {
      expect(screen.getByRole('button', { name: new RegExp(`^${name}`) }), name).toBeTruthy();
    }
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('on: it stands, its three exports in the launch skin, as before', () => {
    gate.shown = true;
    owner(false);
    folder();
    fireEvent.click(screen.getByRole('button', { name: /Books and export/ }));
    for (const name of ['World book', 'Player book', 'Campaign PDF']) {
      expect(screen.getByRole('button', { name: new RegExp(`^${name}`) }).getAttribute('data-skin'), name).toBe('launch');
    }
  });
});
