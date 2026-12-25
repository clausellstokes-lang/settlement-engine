/** @vitest-environment jsdom */
/**
 * librarySettlementDestroy.test.jsx — the Library's type-the-name destruction
 * control (dead-op dispositions, wiring half: `destroySavedSettlement`).
 *
 * WHAT THIS HOLDS. Wave R-1 gave `destroySavedSettlement` a confirm gate at the
 * ACTION boundary precisely because the operations registry was that lane's only
 * surface — the registry advertised a one-way canon act no player could reach.
 * tests/store/destroyConfirmGate.test.js pins the gate; this pins the door, and it
 * drives the REAL store action rather than a spy, so a gate change reds here too.
 *
 * Properties:
 *   1. The affordance exists on a canonized Library row, and NOT on a draft (whose
 *      campaign timeline the act would silently open) or on a settlement the canon
 *      already records as destroyed.
 *   2. Confirming with the exact name performs the destruction: status flips and
 *      the DESTROY_SETTLEMENT row lands in the save's event log with the cause the
 *      GM typed.
 *   3. A non-matching name cannot be submitted, and a refusal from the action
 *      itself renders as text instead of a silent no-op.
 *   4. The confirm sentence promises the dossier "stays in your library, marked
 *      destroyed" — so the Library row MUST carry that mark. The Phase column
 *      stacks a "Destroyed" rubric under the phase word off the same
 *      `status === 'destroyed'` derivation that hides the affordance, and a
 *      standing row is untouched. Without this the promise was copy with no
 *      surface behind it (the state the fold-scope review found).
 *
 * RE-AIMED (the owner, 2026-12-24: "The problem with action is that it creates a box"): the row's
 * menu is gone and the affordance is a press of the line itself. It follows the switch of its
 * sister "Canonize" (config/bookmarkLines.js :: CANONIZE_LINE_SHOWN), closed for release: this file
 * reads the row with the switch open, and one case holds that closed no row offers the act.
 */

import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

vi.mock('../../src/lib/saves.js', () => ({
  saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false },
}));
const SWITCH = vi.hoisted(() => ({ canonize: true }));
vi.mock('../../src/config/bookmarkLines.js', () => ({
  get CANONIZE_LINE_SHOWN() { return SWITCH.canonize; }, FULL_EDITOR_LINE_SHOWN: false, NEW_CAMPAIGN_SHOWN: false,
}));

import { SettlementCard } from '../../src/components/settlements/SettlementCard.jsx';
import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';

// SettlementCard reads campaign actions DURING RENDER, and since the cold-slice
// split at 6e7acc4d those names are always-present delegates that THROW until the
// runtime chunk preloads. Production only ever mounts this card behind AppViews'
// `campaignLazy` gate, which awaits exactly this preload first — both facts are
// pinned by tests/store/campaignRuntimeRouteGate.test.js. Render it the way
// production does instead of outside its gate; no assertion below changes.
beforeAll(async () => { await preloadCampaignRuntimeForStore(useStore); });

const baseProps = {
  allModifiers: new Map(),
  onView: vi.fn(),
  deleteId: null,
  setDeleteId: vi.fn(),
  deleteConfirmed: vi.fn(),
  removeFromCampaign: vi.fn(),
  onCanonize: vi.fn(),
  currentCampaignId: null,
};

/** A canonized Library row whose settlement name differs from the save name. */
function canonSave(overrides = {}) {
  return {
    id: 's-doom',
    name: 'The Doomed Save',
    tier: 'town',
    timestamp: Date.now(),
    campaignState: { phase: 'canon', eventLog: [] },
    settlement: { name: 'Ashford', tier: 'town', institutions: [], npcs: [] },
    ...overrides,
  };
}

function seedStore(save) {
  useStore.setState({ savedSettlements: save ? [structuredClone(save)] : [] });
}

beforeEach(() => { seedStore(null); SWITCH.canonize = true; });
afterEach(() => { cleanup(); seedStore(null); });

describe('the destruction affordance appears only where the act is coherent', () => {
  test('a canonized, standing settlement offers it', () => {
    const save = canonSave();
    seedStore(save);
    render(<SettlementCard s={save} {...baseProps} />);
    expect(screen.getByRole('button', { name: 'Record its destruction: The Doomed Save' })).toBeTruthy();
  });

  test('with its switch closed, as this build has it, no row offers it', () => {
    SWITCH.canonize = false;
    const save = canonSave();
    seedStore(save);
    render(<SettlementCard s={save} {...baseProps} />);
    expect(screen.getAllByRole('button', { name: 'Visit The Doomed Save' })[1], 'the line stands').toBeTruthy();
    expect(screen.queryByRole('button', { name: /Record its destruction/ })).toBeNull();
  });

  test('a draft does not (the act would open a canon timeline behind the GM)', () => {
    const save = canonSave({ campaignState: { phase: 'draft', eventLog: [] } });
    seedStore(save);
    render(<SettlementCard s={save} {...baseProps} />);
    expect(screen.getByRole('button', { name: 'Canonize The Doomed Save' }), 'its sister stands, so the switch is open').toBeTruthy();
    expect(screen.queryByRole('button', { name: /Record its destruction/ })).toBeNull();
  });

  test('an already-destroyed settlement does not (no destroying it twice)', () => {
    const save = canonSave();
    save.settlement.status = 'destroyed';
    seedStore(save);
    render(<SettlementCard s={save} {...baseProps} />);
    expect(screen.getAllByRole('button', { name: 'Visit The Doomed Save' })[1], 'the line stands').toBeTruthy();
    expect(screen.queryByRole('button', { name: /Record its destruction/ })).toBeNull();
  });
});

describe('the library row carries the mark the confirm sentence promises', () => {
  /** The Phase cell — the row's single lifecycle encoding (3rd column, no select mode). */
  const phaseCell = () => screen.getByTestId('settlement-card').children[2];

  test('a destroyed settlement is marked destroyed on its row', () => {
    const save = canonSave();
    save.settlement.status = 'destroyed';
    seedStore(save);
    render(<SettlementCard s={save} {...baseProps} />);
    // The mark sits WITH the phase word, not loose in the row: a second lifecycle
    // encoding elsewhere is the defect the 2026-07-22 legibility wave removed.
    expect(phaseCell().textContent).toBe('CanonDestroyed');
  });

  test('a standing row is untouched — the phase cell still reads only its phase', () => {
    const save = canonSave();
    seedStore(save);
    render(<SettlementCard s={save} {...baseProps} />);
    expect(phaseCell().textContent).toBe('Canon');
    expect(screen.queryByText('Destroyed')).toBeNull();
  });

  test('the mark lands in the same repaint that removes the affordance', async () => {
    // The Library re-renders each row from the store (useOwnerScopedSaves
    // subscribes to savedSettlements). This drives the REAL action, then hands the
    // row the save the action wrote — the exact prop the Library would pass next.
    const save = canonSave();
    seedStore(save);
    const { rerender } = render(<SettlementCard s={save} {...baseProps} />);
    fireEvent.click(screen.getByRole('button', { name: /Record its destruction/ }));
    await waitFor(() => screen.getByRole('button', { name: 'Record the destruction' }));
    fireEvent.change(screen.getByLabelText('Type its exact name'), { target: { value: 'Ashford' } });
    fireEvent.click(screen.getByRole('button', { name: 'Record the destruction' }));

    const stored = useStore.getState().savedSettlements[0];
    expect(stored.settlement.status).toBe('destroyed');
    rerender(<SettlementCard s={stored} {...baseProps} />);
    expect(phaseCell().textContent).toBe('CanonDestroyed');
    // Same derivation, same repaint: the affordance is gone in the very render
    // that gained the mark.
    expect(screen.queryByRole('button', { name: /Record its destruction/ })).toBeNull();
  });
});

describe('the control drives the real confirm-gated action', () => {
  async function openConfirm(save) {
    render(<SettlementCard s={save} {...baseProps} />);
    fireEvent.click(screen.getByRole('button', { name: /Record its destruction/ }));
    return waitFor(() => screen.getByRole('button', { name: 'Record the destruction' }));
  }

  test('the SETTLEMENT name is what must be typed, not the save row name', async () => {
    const save = canonSave();
    seedStore(save);
    const confirmButton = await openConfirm(save);
    expect(confirmButton.disabled).toBe(true);

    // The save row is called "The Doomed Save"; the gate wants "Ashford".
    fireEvent.change(screen.getByLabelText('Type its exact name'), {
      target: { value: 'The Doomed Save' },
    });
    expect(screen.getByRole('button', { name: 'Record the destruction' }).disabled).toBe(true);

    fireEvent.change(screen.getByLabelText('Type its exact name'), { target: { value: 'Ashford' } });
    expect(screen.getByRole('button', { name: 'Record the destruction' }).disabled).toBe(false);
  });

  test('confirming records the destruction with the cause the GM gave', async () => {
    const save = canonSave();
    seedStore(save);
    await openConfirm(save);
    fireEvent.change(screen.getByLabelText('Type its exact name'), { target: { value: 'Ashford' } });
    fireEvent.change(screen.getByLabelText('Cause (optional)'), { target: { value: 'a winter siege' } });
    fireEvent.click(screen.getByRole('button', { name: 'Record the destruction' }));

    const stored = useStore.getState().savedSettlements[0];
    expect(stored.settlement.status).toBe('destroyed');
    expect(stored.settlement.destroyedReason).toBe('a winter siege');
    const log = stored.campaignState.eventLog;
    expect(log[log.length - 1].type).toBe('DESTROY_SETTLEMENT');
    // The row closes on success; the confirm is gone.
    expect(screen.queryByRole('button', { name: 'Record the destruction' })).toBeNull();
  });

  test('a refusal from the action renders instead of vanishing', async () => {
    // The row is on screen but the store no longer holds that save (a stale list,
    // or a sibling surface deleted it). The action returns its not-found envelope.
    const save = canonSave();
    seedStore(canonSave({ id: 'some-other-save' }));
    await openConfirm(save);
    fireEvent.change(screen.getByLabelText('Type its exact name'), { target: { value: 'Ashford' } });
    fireEvent.click(screen.getByRole('button', { name: 'Record the destruction' }));

    expect(screen.getByRole('alert').textContent).toBe('The destruction was not recorded. Try again.');
    expect(useStore.getState().savedSettlements[0].settlement.status).toBeUndefined();
  });
});
