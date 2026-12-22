/**
 * @vitest-environment jsdom
 *
 * actionsPanelRelocation.test.jsx — owner order (2026-07-22): the saved-view
 * header verbs move into the renamed "Actions" panel (NextActionRail), and the
 * free-tier export pitch becomes a popup (ExportUnlockDialog) instead of an
 * always-visible card.
 *
 * The load-bearing pins:
 *  · useNextActionRailHandlers wires the relocated verbs (Session Mode / Export
 *    Image / Share) and routes Export by entitlement + Edit by premium.
 *  · NextActionRail renders under the "Actions" kicker and carries those rungs.
 *  · ExportUnlockDialog shows the $2.99 title + explainer only when opened.
 *  · BuyThisDossier's unpurchased state renders NO static explainer paragraph —
 *    the explainer lives in the popup the button opens.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { renderHook } from '@testing-library/react';

afterEach(() => { cleanup(); vi.clearAllMocks(); });

const { storeRef } = vi.hoisted(() => ({ storeRef: { current: {} } }));
// THE SWITCH ON (CURES LOOK B 3, unit (64); config/buyThisDossier.js is OFF for release): this file holds the control's own
// behaviour, so it runs with the control shown; nothing here is loosened.
vi.mock('../../src/config/buyThisDossier.js', () => ({ BUY_THIS_DOSSIER_ON: true }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(storeRef.current);
  useStore.getState = () => storeRef.current;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: true }));
// Keep the checkout inert — the popup's confirm must not touch the network.
vi.mock('../../src/lib/stripe.js', () => ({ startCheckout: vi.fn(() => Promise.resolve()) }));
// Purchases OPEN for this file: it pins the unlock button and its popup as it behaves after launch.
// The pre-launch closed state is pinned in tests/components/launchLock.dossier.test.jsx.
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({ ...(await importOriginal()), purchasesOpen: () => true }));

import { useNextActionRailHandlers } from '../../src/components/settlementDetail/useNextActionRailHandlers.js';
import NextActionRail from '../../src/components/settlement/NextActionRail.jsx';
import ExportUnlockDialog from '../../src/components/dossier/ExportUnlockDialog.jsx';
import BuyThisDossier from '../../src/components/BuyThisDossier.jsx';
import { startCheckout } from '../../src/lib/stripe.js';

const baseDeps = {
  saveId: 'save-1', phase: 'draft', editMode: false, narrated: false, canNarrate: true,
  toggleEditMode: () => {}, canonize: () => {}, setConfirmCanonizeOpen: () => {}, openExportSheet: () => {},
};
const handlers = (over) => renderHook(() => useNextActionRailHandlers({ ...baseDeps, ...over })).result.current.railHandlers;

describe('useNextActionRailHandlers — relocated verbs + routing', () => {
  test('the relocated verbs are wired from their openers', () => {
    const openSessionMode = vi.fn(), exportImage = vi.fn(), openShare = vi.fn();
    const h = handlers({ canEdit: true, openSessionMode, exportImage, openShare });
    expect(h.onSessionMode).toBe(openSessionMode);
    expect(h.onExportImage).toBe(exportImage);
    expect(h.onShare).toBe(openShare);
  });

  test('Export routes by entitlement — sheet for entitled, popup for free', () => {
    const openExportSheet = vi.fn(), openExportUnlock = vi.fn();
    const entitled = handlers({ canEdit: true, exportAllowed: true, openExportSheet, openExportUnlock });
    expect(entitled.onExport).toBe(openExportSheet);
    const free = handlers({ canEdit: false, exportAllowed: false, openExportSheet, openExportUnlock });
    expect(free.onExport).toBe(openExportUnlock);
  });

  // RE-AIMED (the owner's order of 13:15 UTC, the chair's ruling of 14:02 UTC on 2026-12-20: the old paid editor left the site, EDITOR OUT 1): old, a free owner's Edit
  // opened the purchase modal; new, no owner of any tier is handed an Edit, and nothing opens the modal.
  test('no Edit is handed to a free owner or a paid one, and nothing opens the purchase modal', () => {
    for (const canEdit of [false, true]) {
      const setPurchaseModalOpen = vi.fn();
      const h = handlers({ canEdit, setPurchaseModalOpen });
      expect(h.onEdit, `canEdit ${canEdit}`).toBeUndefined();
      expect(setPurchaseModalOpen).not.toHaveBeenCalled();
    }
  });
});

describe('NextActionRail — the "Actions" panel census', () => {
  test('renders under the Actions kicker with the relocated verb rungs', () => {
    storeRef.current = { phase: 'draft', eventLog: [], aiSettlement: null, aiDailyLife: null };
    const rail = {
      onCanonize: vi.fn(), onSessionMode: vi.fn(), onExportImage: vi.fn(),
      onShare: vi.fn(), onEdit: vi.fn(), onExport: vi.fn(),
    };
    render(<NextActionRail settlement={{ name: 'X' }} save={{}} handlers={rail} canEdit={false} galleryPublished={false} />);
    expect(screen.getByText('Actions')).toBeTruthy();
    // Session mode + the premium-gated Edit rung are present (one name for the act, whoever looks: FRAME WORDS 1, W5).
    expect(screen.getByRole('button', { name: 'Session mode' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Full editor' })).toBeTruthy();
    // Share may sit under "Show more" (5-item cap) — reveal it.
    const more = screen.queryByRole('button', { name: /show \d+ more/i });
    if (more) fireEvent.click(more);
    // RE-AIMED (EDIT TABS 6, unit (c); the chair's word of 11:44 UTC on 2026-12-19, (viii)): "Share" left the reading pages: it stands only in the bookmark of the Sharing
    // page; was `getByRole('button', { name: 'Share' })` present
    expect(screen.queryByRole('button', { name: 'Share' })).toBeNull();
    // Export Image is WITHHELD (the owner, 2026-09-19): its map is still being made.
    // anchored: Session mode and Full editor are proven present above, so this rail rendered.
    expect(screen.queryByRole('button', { name: 'Export Image' })).toBeNull();
  });

  test('with purchases open, a free owner\'s Edit dossier and Export rungs are live, unpilled, and fire their handlers', () => {
    storeRef.current = { phase: 'draft', eventLog: [], aiSettlement: null, aiDailyLife: null, auth: { tier: 'wanderer' } };
    const rail = { onEdit: vi.fn(), onExport: vi.fn() };
    render(<NextActionRail settlement={{ name: 'X' }} save={{ id: 'save-1' }} handlers={rail} canEdit={false} />);
    const edit = screen.getByRole('button', { name: 'Full editor' });
    const exportRung = screen.getByRole('button', { name: 'Export dossier' });
    for (const rung of [edit, exportRung]) {
      expect(rung.disabled).toBe(false);
      expect(rung.querySelector('[data-launch-pill]')).toBeNull();
    }
    // The Export rung carries no hint of its own, exactly as before the lockout.
    expect(exportRung.getAttribute('aria-describedby')).toBeNull();
    fireEvent.click(edit);
    fireEvent.click(exportRung);
    expect(rail.onEdit).toHaveBeenCalledTimes(1);
    expect(rail.onExport).toHaveBeenCalledTimes(1);
  });
});

describe('ExportUnlockDialog — the export-unlock popup', () => {
  test('shows the $2.99 title + explainer only when open', () => {
    storeRef.current = { dossierEntitlements: { 's-1': false } }; // read, and a "no" (the second pass, row 1036)
    const { rerender } = render(<ExportUnlockDialog open={false} saveId="s-1" onClose={() => {}} />);
    expect(screen.queryByText(/Unlock this settlement’s dossier PDF/i)).toBeNull();
    rerender(<ExportUnlockDialog open saveId="s-1" onClose={() => {}} />);
    expect(screen.getByText(/Unlock this settlement’s dossier PDF · \$2\.99/i)).toBeTruthy();
    expect(screen.getByText(/One payment unlocks this settlement’s dossier as a PDF/i)).toBeTruthy();
    expect(screen.getByRole('button', { name: /continue to checkout/i })).toBeTruthy();
  });

  test('with purchases open, Continue to checkout is live, unpilled, and starts the durable checkout', () => {
    storeRef.current = { dossierEntitlements: { 's-1': false } }; // read, and a "no" (the second pass, row 1036)
    render(<ExportUnlockDialog open saveId="s-1" onClose={() => {}} />);
    const checkout = screen.getByRole('button', { name: 'Continue to checkout' });
    expect(checkout.disabled).toBe(false);
    expect(checkout.querySelector('[data-launch-pill]')).toBeNull();
    fireEvent.click(checkout);
    expect(startCheckout).toHaveBeenCalledTimes(1);
    expect(startCheckout.mock.calls[0][0]).toBe('single_dossier');
    expect(startCheckout.mock.calls[0][1].saveId).toBe('s-1');
  });
});

describe('BuyThisDossier — the unpurchased pitch is a popup, not a static caption', () => {
  test('renders no static explainer paragraph; the button opens the popup', () => {
    storeRef.current = {
      auth: { tier: 'wanderer' },
      isElevated: () => false,
      canExport: () => false,      // free-export gate OFF ⇒ not export-capable
      canSave: () => true,
      dossierEntitlements: { 'save-1': false },      // read, no durable right ⇒ the 'unpurchased' rung
      refreshDossierEntitlement: () => {},
      setActiveSaveId: () => {},
    };
    render(<BuyThisDossier settlement={{ name: 'Testburg', tier: 'wanderer' }} saveId="save-1" />);
    // The explainer is NOT on the surface as a static block before any click.
    expect(screen.queryByText(/One payment unlocks this settlement’s dossier as a PDF/i)).toBeNull();
    // The unlock button IS present…
    const btn = screen.getByRole('button', { name: /^Unlock the dossier PDF$/i });
    // …and clicking it surfaces the explainer inside the popup.
    fireEvent.click(btn);
    expect(screen.getByText(/One payment unlocks this settlement’s dossier as a PDF/i)).toBeTruthy();
  });

  test('the unsaved save-first state renders no static export-pitch caption (order-6 extension)', () => {
    storeRef.current = {
      auth: { tier: 'wanderer' },
      isElevated: () => false,
      canExport: () => false,   // not export-capable ⇒ the gate is on
      canSave: () => true,      // can save ⇒ the save-first (not at-cap) rung
      dossierEntitlements: {},
      refreshDossierEntitlement: () => {},
      setActiveSaveId: () => {},
    };
    render(<BuyThisDossier settlement={{ name: 'Testburg', tier: 'wanderer' }} saveId={null} />);
    // The save-first CTA button is present…
    expect(screen.getByRole('button', { name: /save this settlement first/i })).toBeTruthy();
    // …but the static save-first export-pitch explainer renders nowhere.
    expect(screen.queryByText(/Export rights attach to a saved settlement/i)).toBeNull();
  });
});
