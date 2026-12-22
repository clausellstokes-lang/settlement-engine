/** @vitest-environment jsdom *
 * RE-AIMED (POP-UPS 8, MONEY $3): "Available at launch" was a dialog; it unfolds as a region of the page under its control,
 * word for word, so each read of the dialog so named reads the region so named, present and absent alike.
 */
/**
 * launchLock.dossier.test.jsx - the pre-launch lockout over the dossier export and
 * edit purchase controls.
 *
 * THE OWNER (2026-09-16): "disable all purchase buttons on the website until we are
 * ready to launch. People can make accounts but temporarily, all buttons for purchase
 * including subscriptions are to have a pill that says available at launch."
 *
 * purchasesOpen() (src/lib/launchGate.js) is NOT mocked here, so this test build is
 * CLOSED: every dossier purchase control below must render disabled with the
 * "Available at launch" pill inside it (inside the rail row, for the Actions rail),
 * and a click on it must do nothing. Supabase is mocked CONFIGURED, so a disabled
 * control is disabled by the launch gate and not by a missing payments setup.
 *
 * The gate is scoped, not blanket, and the same closed build pins that: the ladder's
 * create-account rung, the signed-in save-first rung, a premium owner's Edit dossier, the
 * popup's Not now and the rail's Narrate with AI all stay live with no pill. Since the owner's
 * 2026-11-03 word a non-staff owner's EXPORT (a premium owner's, or a free owner's holding a
 * durable right) is the export launch teaser instead (LaunchGatedExport, X-53; pinned whole by
 * tests/components/exportLaunchTeaser.test.jsx): live, no pill inside, its click opens the
 * Available-at-launch dialog.
 *
 * The open (post-launch) behavior stays pinned by the components' own suites, which
 * mock the gate open (dossierLadderModal, buyThisDossierSaveFirst,
 * actionsPanelRelocation). The render setups here are the ones those suites use.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import.meta.env.VITE_LAUNCH_CONTROLS_SHOWN = 'true'; // the launch-locked controls drawn (lib/launchGate.js :: launchControlsShown; the owner's word of 2026-12-18)
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';

afterEach(() => { cleanup(); vi.clearAllMocks(); mobile.value = false; });

const { storeRef, mobile } = vi.hoisted(() => ({ storeRef: { current: {} }, mobile: { value: false } }));
// THE SWITCH (CURES LOOK B 3, unit (64); config/buyThisDossier.js is OFF for release): ON by default here, so every case
// below holds the control's behaviour as before; the case marked "SWITCH OFF" turns it off and asserts no line is left.
const SW = vi.hoisted(() => ({ on: true }));
vi.mock('../../src/config/buyThisDossier.js', () => ({ get BUY_THIS_DOSSIER_ON() { return SW.on; } }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(storeRef.current);
  useStore.getState = () => storeRef.current;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: true }));
// Inert checkout: a locked confirm must never reach it, and nothing touches the network.
vi.mock('../../src/lib/stripe.js', () => ({ startCheckout: vi.fn(() => Promise.resolve()) }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => mobile.value }));

import { startCheckout } from '../../src/lib/stripe.js';
import { purchasesOpen } from '../../src/lib/launchGate.js';
import { AVAILABLE_AT_LAUNCH } from '../../src/components/primitives/AvailableAtLaunchPill.jsx';
import BuyThisDossier from '../../src/components/BuyThisDossier.jsx';
import DossierLadderModal from '../../src/components/dossier/DossierLadderModal.jsx';
import ExportUnlockDialog from '../../src/components/dossier/ExportUnlockDialog.jsx';
import DossierSessionNotices from '../../src/components/dossier/DossierSessionNotices.jsx';
import NextActionRail from '../../src/components/settlement/NextActionRail.jsx';
import SettlementDetailActions from '../../src/components/settlementDetail/SettlementDetailActions.jsx';

const PILL = 'Available at launch';

/** The control is a disabled button and the pill sits INSIDE it. */
function expectLockedWithPill(button) {
  expect(button.tagName).toBe('BUTTON');
  expect(button.disabled).toBe(true);
  expect(within(button).getByText(PILL)).toBeTruthy();
  expect(button.querySelector('[data-launch-pill]')?.textContent).toBe(PILL);
}

/**
 * THE OWNER (2026-11-09): "Oh in the button buy this dossier, remove the for 2.99 and available
 * at launch. The available at launch is in the pill for the button." The buy button's own words
 * are the bare label: no price and no "Available at launch" outside the pill. The pill is in the
 * button exactly once. The price stays in the unlock dialog title and on the ladder's one-time
 * rung, where a buyer sees it before paying.
 */
function expectLabelOnlyThenPill(button, label) {
  const pills = button.querySelectorAll('[data-launch-pill]');
  expect(pills.length).toBe(1);
  const clone = button.cloneNode(true);
  clone.querySelectorAll('[data-launch-pill]').forEach((n) => n.remove());
  const own = clone.textContent.trim();
  // The button's own words are EXACTLY the label: no "$", no "Available at launch" outside the pill.
  expect(own).toBe(label);
  // The accessible name says the reason once: the label, then the pill's words.
  expect(button.textContent.match(/Available at launch/g)).toHaveLength(1);
}

/** A non-purchase control stays live and wears no pill. */
function expectLiveWithoutPill(button) {
  expect(button.tagName).toBe('BUTTON');
  expect(button.disabled).toBe(false);
  expect(button.querySelector('[data-launch-pill]')).toBeNull();
}

/** A free (wanderer) account: no export gate, no durable right unless given. */
function freeOwnerStore(overrides = {}) {
  return {
    phase: 'draft', eventLog: [], aiSettlement: null, aiDailyLife: null,
    auth: { tier: 'wanderer' },
    isElevated: () => false,
    canExport: () => false,
    canSave: () => true,
    dossierEntitlements: { 'save-1': false }, // read, and a "no" (the second pass, row 1036)
    refreshDossierEntitlement: () => {},
    setActiveSaveId: () => {},
    ...overrides,
  };
}

describe('launch lock (dossier): the build under test is closed', () => {
  it('purchasesOpen() is false here, so every assertion below measures the closed state', () => {
    expect(purchasesOpen()).toBe(false);
    expect(AVAILABLE_AT_LAUNCH).toBe(PILL);
  });
});

describe('launch lock (dossier): BuyThisDossier', () => {
  it('the anonymous "Buy this dossier" button is disabled, wears the pill, and a click opens no ladder', () => {
    storeRef.current = freeOwnerStore({ auth: { tier: 'anon' }, canSave: () => false });
    render(<BuyThisDossier settlement={{ name: 'Testburg', tier: 'anon' }} saveId={null} />);
    const buy = screen.getByRole('button', { name: /^buy this dossier/i });
    expectLockedWithPill(buy);
    // The label text comes first, so the button still reads as the buy action.
    expect(buy.textContent.startsWith('Buy this dossier')).toBe(true);
    expectLabelOnlyThenPill(buy, 'Buy this dossier');
    fireEvent.click(buy);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('the signed-in "Unlock the dossier PDF" button is disabled, wears the pill, and a click opens no popup', () => {
    storeRef.current = freeOwnerStore();
    render(<BuyThisDossier settlement={{ name: 'Testburg', tier: 'wanderer' }} saveId="save-1" />);
    const unlock = screen.getByRole('button', { name: /^unlock the dossier pdf/i });
    expectLockedWithPill(unlock);
    expectLabelOnlyThenPill(unlock, 'Unlock the dossier PDF');
    // No hover title: one that only repeated the label goes (FRAME WORDS 1, W1), so no price and no second "Available at launch".
    expect(unlock.getAttribute('title')).toBeNull();
    fireEvent.click(unlock);
    expect(screen.queryByText(/One payment unlocks this settlement’s dossier as a PDF/i)).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('on a phone the locked buy button lets the pill wrap below its label; on desktop it stays one line', () => {
    storeRef.current = freeOwnerStore();
    mobile.value = true;
    const { unmount } = render(<BuyThisDossier settlement={{ name: 'Testburg', tier: 'wanderer' }} saveId="save-1" />);
    const phoneButton = screen.getByRole('button', { name: /^unlock the dossier pdf/i });
    expectLockedWithPill(phoneButton);
    expect(phoneButton.style.flexWrap).toBe('wrap');
    unmount();
    mobile.value = false;
    render(<BuyThisDossier settlement={{ name: 'Testburg', tier: 'wanderer' }} saveId="save-1" />);
    const desktopButton = screen.getByRole('button', { name: /^unlock the dossier pdf/i });
    expectLockedWithPill(desktopButton);
    expect(desktopButton.style.flexWrap).toBe('');
  });

  it('the save-first rung is a save, not a purchase: it stays live with no pill', () => {
    storeRef.current = freeOwnerStore();
    render(<BuyThisDossier settlement={{ name: 'Testburg', tier: 'wanderer' }} saveId={null} />);
    expectLiveWithoutPill(screen.getByRole('button', { name: /save this settlement first/i }));
  });
});

describe('launch lock (dossier): DossierLadderModal', () => {
  it('the Cartographer and one-time rungs are locked with the pill; the create-account rung stays live', () => {
    const handlers = { onClose: vi.fn(), onCreateAccount: vi.fn(), onCartographer: vi.fn(), onOneTime: vi.fn() };
    const { container } = render(<DossierLadderModal {...handlers} />);
    const rung = (id) => container.querySelector(`[data-rung="${id}"]`);

    expectLockedWithPill(rung('cartographer'));
    expectLockedWithPill(rung('oneTime'));
    fireEvent.click(rung('cartographer'));
    fireEvent.click(rung('oneTime'));
    expect(handlers.onCartographer).toHaveBeenCalledTimes(0);
    expect(handlers.onOneTime).toHaveBeenCalledTimes(0);

    expectLiveWithoutPill(rung('account'));
    fireEvent.click(rung('account'));
    expect(handlers.onCreateAccount).toHaveBeenCalledTimes(1);
  });
});

describe('launch lock (dossier): ExportUnlockDialog', () => {
  it('"Continue to checkout" is disabled with the pill and never starts a checkout; Not now stays live', () => {
    const onClose = vi.fn();
    render(<ExportUnlockDialog open saveId="save-1" onClose={onClose} />);
    const checkout = screen.getByRole('button', { name: /continue to checkout/i });
    expectLockedWithPill(checkout);
    fireEvent.click(checkout);
    expect(startCheckout).toHaveBeenCalledTimes(0);

    const notNow = screen.getByRole('button', { name: 'Not now' });
    expectLiveWithoutPill(notNow);
    fireEvent.click(notNow);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('the dialog title keeps the price: the buyer sees it before paying (the button no longer does)', () => {
    render(<ExportUnlockDialog open saveId="save-1" onClose={vi.fn()} />);
    expect(screen.getByText('Unlock this settlement’s dossier PDF · $2.99')).toBeTruthy();
  });
});

describe('launch lock (dossier): DossierSessionNotices', () => {
  it('the credits error keeps its notice, but "View plans" is disabled with the pill and opens nothing', () => {
    const openCreditsMoment = vi.fn();
    render(
      <DossierSessionNotices
        showNarrative={false}
        aiError="You are out of credits."
        aiErrorIsCredits
        openCreditsMoment={openCreditsMoment}
        regenDelta={null}
      />,
    );
    expect(screen.getByRole('alert').textContent).toContain('You are out of credits.');
    const viewPlans = screen.getByRole('button', { name: /^View plans/ });
    expectLockedWithPill(viewPlans);
    fireEvent.click(viewPlans);
    expect(openCreditsMoment).toHaveBeenCalledTimes(0);
  });
});

describe('launch lock (dossier): NextActionRail', () => {
  it('a free owner: "Edit dossier" and "Export dossier" are locked with the pill; Narrate with AI stays live', () => {
    storeRef.current = freeOwnerStore();
    const handlers = { onEdit: vi.fn(), onExport: vi.fn(), onPolishAi: vi.fn() };
    render(<NextActionRail settlement={{ name: 'X' }} save={{ id: 'save-1' }} handlers={handlers} canEdit={false} />);

    const edit = screen.getByRole('button', { name: 'Full editor' });
    const exportRung = screen.getByRole('button', { name: 'Export dossier' });
    expectLockedWithPill(edit);
    expectLockedWithPill(exportRung);
    // The pill is announced with the row: it sits in the hint the row is described by.
    expect(document.getElementById(exportRung.getAttribute('aria-describedby')).textContent).toBe(PILL);
    expect(document.getElementById(edit.getAttribute('aria-describedby')).textContent)
      .toBe(`Cartographer${PILL}`);
    // THE OWNER (2026-11-09): the pill alone says "Available at launch". The row's tooltip is its
    // label, not the words a second time, so the reason is said once (name + title + description).
    for (const [rung, label] of [[edit, 'Full editor'], [exportRung, 'Export dossier']]) {
      expect(rung.getAttribute('title')).toBe(label);
      const said = [rung.getAttribute('aria-label'), rung.getAttribute('title'),
        document.getElementById(rung.getAttribute('aria-describedby')).textContent].join(' | ');
      expect(said.match(/Available at launch/g)).toHaveLength(1);
      expect(rung.querySelectorAll('[data-launch-pill]')).toHaveLength(1);
    }
    fireEvent.click(edit);
    fireEvent.click(exportRung);
    expect(handlers.onEdit).toHaveBeenCalledTimes(0);
    expect(handlers.onExport).toHaveBeenCalledTimes(0);

    const polish = screen.getByRole('button', { name: 'Narrate with AI' });
    expectLiveWithoutPill(polish);
    fireEvent.click(polish);
    expect(handlers.onPolishAi).toHaveBeenCalledTimes(1);
  });

  // THE OWNER (2026-11-03): "export (outside of gallery) buttons are not to work are to say
  // available at launch" / "Anyone that is not a developer can only have access to the free
  // account version." A non-staff owner's Export rung is no longer a purchase lock but the
  // EXPORT teaser (LaunchGatedExport, X-53): live, unpilled inside, and a click opens the
  // Available-at-launch dialog instead of the export. Edit dossier is untouched.
  it('a premium owner: Edit dossier stays live; Export dossier is the export launch teaser, not a purchase lock', () => {
    storeRef.current = freeOwnerStore({ auth: { tier: 'premium' }, canExport: () => true });
    const handlers = { onEdit: vi.fn(), onExport: vi.fn() };
    render(<NextActionRail settlement={{ name: 'X' }} save={{ id: 'save-1' }} handlers={handlers} canEdit />);

    const edit = screen.getByRole('button', { name: 'Full editor' });
    const exportRung = screen.getByRole('button', { name: 'Export dossier' });
    expectLiveWithoutPill(edit);
    expectLiveWithoutPill(exportRung);
    expect(exportRung.getAttribute('data-skin')).toBe('launch');
    fireEvent.click(exportRung);
    expect(handlers.onExport).toHaveBeenCalledTimes(0);
    expect(screen.getByRole('region', { name: PILL })).toBeTruthy();
  });

  it('a free owner holding the durable right for this save: Export is the export launch teaser, Edit dossier stays locked', () => {
    storeRef.current = freeOwnerStore({ dossierEntitlements: { 'save-1': true } });
    const handlers = { onEdit: vi.fn(), onExport: vi.fn() };
    render(<NextActionRail settlement={{ name: 'X' }} save={{ id: 'save-1' }} handlers={handlers} canEdit={false} />);

    const exportRung = screen.getByRole('button', { name: 'Export dossier' });
    expectLiveWithoutPill(exportRung);
    expect(exportRung.getAttribute('data-skin')).toBe('launch');
    fireEvent.click(exportRung);
    expect(handlers.onExport).toHaveBeenCalledTimes(0);
    expect(screen.getByRole('region', { name: PILL })).toBeTruthy();
    expectLockedWithPill(screen.getByRole('button', { name: 'Full editor' }));
  });
});

describe('launch lock (dossier): SettlementDetailActions', () => {
  const baseProps = {
    settlement: { name: 'Testburg', tier: 'wanderer' }, saveId: 'save-1',
    editMode: true, toggleEditMode: vi.fn(),
    sessionModeEnabled: false, onOpenSession: vi.fn(),
    exporting: false, onOpenExportSheet: vi.fn(),
    imageExporting: false, onExportImage: vi.fn(),
    shareOpen: false, onToggleShare: vi.fn(), galleryPublished: false,
  };

  it('a non-premium owner: "Edit (Cartographer)" is locked with the pill and opens no pricing modal; the buy rung is locked too', () => {
    storeRef.current = freeOwnerStore();
    const setPurchaseModalOpen = vi.fn();
    render(<SettlementDetailActions {...baseProps} canEdit={false} setPurchaseModalOpen={setPurchaseModalOpen} exportAllowed={false} />);

    const edit = screen.getByRole('button', { name: /^Edit \(Cartographer\)/ });
    expectLockedWithPill(edit);
    fireEvent.click(edit);
    expect(setPurchaseModalOpen).toHaveBeenCalledTimes(0);
    // The non-entitled export branch is BuyThisDossier's unlock button.
    expectLockedWithPill(screen.getByRole('button', { name: /^unlock the dossier pdf/i }));
  });

  it('SWITCH OFF (unit (64), hidden for release): a non-premium owner\'s detail actions keep no buy rung; the control draws nothing', () => {
    SW.on = false;
    try {
      storeRef.current = freeOwnerStore();
      render(<SettlementDetailActions {...baseProps} canEdit={false} setPurchaseModalOpen={vi.fn()} exportAllowed={false} />);
      expect(screen.getByRole('button', { name: /^Edit \(Cartographer\)/ }), 'the actions are drawn').toBeTruthy();
      expect(screen.queryByRole('button', { name: /^unlock the dossier pdf/i })).toBeNull();
      cleanup();
      const { container } = render(<BuyThisDossier settlement={{ name: 'Dunham' }} saveId="save-1" />);
      expect(container.innerHTML).toBe('');
    } finally { SW.on = true; }
  });

  it('a premium editor: Stop Editing stays live with no pill; Export dossier is the export launch teaser', () => {
    storeRef.current = freeOwnerStore({ auth: { tier: 'premium' }, canExport: () => true });
    const toggleEditMode = vi.fn();
    render(<SettlementDetailActions {...baseProps} canEdit toggleEditMode={toggleEditMode} setPurchaseModalOpen={vi.fn()} exportAllowed />);

    const stop = screen.getByRole('button', { name: 'Stop Editing' });
    expectLiveWithoutPill(stop);
    fireEvent.click(stop);
    expect(toggleEditMode).toHaveBeenCalledTimes(1);
    const exportDossier = screen.getByRole('button', { name: 'Export dossier' });
    expectLiveWithoutPill(exportDossier);
    expect(exportDossier.getAttribute('data-skin')).toBe('launch');
  });
});
