/** @vitest-environment jsdom */
/**
 * versionsTab.test.jsx — P143 / X-7 fold-in contract.
 *
 * Pins that the locked state of the Cartographer-gated Versions tab now
 * routes through the shared LockedDestination primitive (not the old
 * hand-rolled card), while paid users still get the timeline.
 *
 *   • Free tier + flag on → the LockedDestination pitch renders, not the
 *     timeline.
 *   • Paid tier + flag on → the timeline renders, not the locked pitch.
 *   • Flag off → the dev "flip the flag" notice.
 *
 * RE-KEYED BY CAUSE (lane TIER-PARITY-FIX V3, 2026-11-09, the owner's tier law; the chair's
 * ruling V3): version history is at parity, revert included — the locked pitch is struck and
 * the free owner gets the timeline and every lever. The two "free → locked pitch" arms are
 * re-keyed to the cause: the free owner reads the same timeline, snapshot, compare and revert.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { fireEvent, render, screen, cleanup } from '@testing-library/react';

// Purchases OPEN for this file: these pins hold the post-launch behavior of the
// upgrade CTA (enabled, clickable, exact name). The closed pre-launch state is
// pinned in tests/components/launchLock.upsells.test.jsx.
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({ ...(await importOriginal()), purchasesOpen: () => true }));

const flagMock = vi.fn(() => true);
vi.mock('../../src/lib/flags.js', () => ({ flag: (...a) => flagMock(...a) }));

vi.mock('../../src/lib/analytics.js', () => ({
  Funnel: { track: vi.fn() },
  EVENTS: { LOCKED_DESTINATION_SHOWN: 'locked_destination_shown' },
}));

vi.mock('../../src/store/index.js', () => {
  const data = {
    auth: { tier: 'wanderer' },
    setPurchaseModalOpen: vi.fn(),
    revertToSnapshot: vi.fn(() => true),
    recordSnapshot: vi.fn(() => ({ ok: true, after: { snapshotId: 'snap-new' } })),
  };
  function useStore(selector) { return selector(data); }
  useStore.__set = (next) => Object.assign(data, next);
  return { useStore };
});

import VersionsTab from '../../src/components/settlement/VersionsTab.jsx';
import { useStore } from '../../src/store/index.js';

describe('VersionsTab — X-7 locked-destination fold-in', () => {
  beforeEach(() => {
    flagMock.mockReturnValue(true);
    useStore.__set({
      auth: { tier: 'wanderer' },
      setPurchaseModalOpen: vi.fn(),
      revertToSnapshot: vi.fn(() => true),
      recordSnapshot: vi.fn(() => ({ ok: true, after: { snapshotId: 'snap-new' } })),
    });
    try { sessionStorage.clear(); } catch { /* ignore */ }
  });
  afterEach(() => cleanup());

  it('renders the timeline (never a locked pitch) for a free owner — version history is at parity', () => {
    render(<VersionsTab save={{ name: 'Hollowmere', savedAt: Date.now() }} />);
    expect(screen.getByText('Versions')).toBeTruthy();
    expect(screen.queryByText('Cartographer · Version history')).toBeNull(); // anchored: the timeline heading above
    expect(screen.queryByRole('button', { name: 'See Cartographer' })).toBeNull();
  });

  it('renders the timeline (not the pitch) for paid users', () => {
    useStore.__set({ auth: { tier: 'premium' }, setPurchaseModalOpen: vi.fn() });
    render(<VersionsTab save={{ name: 'Hollowmere', savedAt: Date.now() }} />);
    expect(screen.getByText('Versions')).toBeTruthy();
    expect(screen.queryByText('Cartographer · Version history')).toBeNull();
  });

  it('shows the flag-off notice when the feature flag is off', () => {
    flagMock.mockReturnValue(false);
    render(<VersionsTab save={{ name: 'Hollowmere' }} />);
    expect(screen.getByText('Under development')).toBeTruthy(); // RE-AIMED 2026-12-22 (RUN 2, the first pass's rows, group B, 583ca2c8f8)
  });

  it('reverts a paid user to a confirmed saved snapshot', () => {
    const revertToSnapshot = vi.fn(() => true);
    useStore.__set({
      auth: { tier: 'premium' },
      setPurchaseModalOpen: vi.fn(),
      revertToSnapshot,
    });

    render(<VersionsTab save={{
      id: 'save-1',
      name: 'Hollowmere',
      versionHistory: [
        {
          id: 'snap-1',
          ts: '2024-03-10T12:00:00Z',
          label: 'Before the siege',
          settlement: { name: 'Hollowmere' },
        },
      ],
    }} />);

    fireEvent.click(screen.getByRole('button', { name: /Restore this snapshot/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Restore' }));

    expect(revertToSnapshot).toHaveBeenCalledWith({ saveId: 'save-1', snapshotId: 'snap-1' });
  });
});

// ── Queue #18 BUILD: the manual snapshot lever + the side-by-side comparison ──
//
// Both features were sold by the locked pitch and did not exist (Wave R-1
// un-promised them; the owner then ruled BUILD). These pins hold the shipped
// behavior so the pitch can never outrun the surface again.
//
// The snapshot payloads below use the shape the REAL store writer emits
// (`{ id, ts, kind, label, settlement }`, settlementSlice.js#recordSnapshot),
// not the legacy `snapshot` spelling the timeline builder used to read.
// tests/components/versionDiffView.test.jsx proves that shape against the live
// store rather than trusting this fixture.

const paidStore = (over = {}) => ({
  auth: { tier: 'premium' },
  setPurchaseModalOpen: vi.fn(),
  revertToSnapshot: vi.fn(() => true),
  recordSnapshot: vi.fn(() => ({ ok: true, after: { snapshotId: 'snap-new' } })),
  ...over,
});

const savedWith = (versionHistory) => ({
  id: 'save-1',
  name: 'Hollowmere',
  versionHistory,
});

const SNAP_EARLY = {
  id: 'snap-1',
  ts: '2024-03-01T12:00:00Z',
  kind: 'manual',
  label: 'Before the siege',
  settlement: { name: 'Hollowmere', population: 2000 },
};
const SNAP_LATE = {
  id: 'snap-2',
  ts: '2024-03-10T12:00:00Z',
  kind: 'manual',
  label: 'After the siege',
  settlement: { name: 'Hollowmere', population: 1500 },
};

describe('VersionsTab — manual snapshot on demand (queue #18)', () => {
  beforeEach(() => { flagMock.mockReturnValue(true); });
  afterEach(() => cleanup());

  it('dispatches recordSnapshot against the active save with the manual kind', () => {
    const recordSnapshot = vi.fn(() => ({ ok: true, after: { snapshotId: 'snap-new' } }));
    useStore.__set(paidStore({ recordSnapshot }));

    render(<VersionsTab save={savedWith([])} />);
    fireEvent.click(screen.getByRole('button', { name: 'Take a snapshot' }));

    expect(recordSnapshot).toHaveBeenCalledWith({
      saveId: 'save-1',
      kind: 'manual',
      label: 'Snapshot',
    });
  });

  it('passes the typed label through and clears the field', () => {
    const recordSnapshot = vi.fn(() => ({ ok: true, after: { snapshotId: 'snap-new' } }));
    useStore.__set(paidStore({ recordSnapshot }));

    render(<VersionsTab save={savedWith([])} />);
    const input = screen.getByLabelText(/Name this snapshot/i);
    fireEvent.change(input, { target: { value: '  Before session 4  ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Take a snapshot' }));

    expect(recordSnapshot).toHaveBeenCalledWith({
      saveId: 'save-1',
      kind: 'manual',
      label: 'Before session 4',
    });
    expect(input.value).toBe('');
  });

  it('the recorded snapshot appears as a timeline row that can be reverted to and compared', () => {
    useStore.__set(paidStore());
    const { rerender } = render(<VersionsTab save={savedWith([])} />);
    expect(screen.queryByText('Before the siege')).toBeNull();

    // What the store hands back after the write.
    rerender(<VersionsTab save={savedWith([SNAP_EARLY])} />);
    expect(screen.getByText('Before the siege')).toBeTruthy();
    expect(screen.getByRole('button', { name: /Restore this snapshot/i })).toBeTruthy();
    // "Compare" is drawn only once there are two (sheet 10 row 1166).
    expect(screen.queryByRole('button', { name: 'Compare' })).toBeNull(); // anchored: the row above
    rerender(<VersionsTab save={savedWith([SNAP_EARLY, SNAP_LATE])} />);
    expect(screen.getAllByRole('button', { name: 'Compare' })).toHaveLength(2);
  });

  it('surfaces the failure copy and takes no snapshot when the action refuses', () => {
    useStore.__set(paidStore({ recordSnapshot: vi.fn(() => null) }));
    render(<VersionsTab save={savedWith([])} />);
    fireEvent.click(screen.getByRole('button', { name: 'Take a snapshot' }));
    expect(screen.getByText(/was not taken/i)).toBeTruthy();
  });

  it('withholds the lever on an unsaved settlement rather than writing where the tab cannot read', () => {
    // recordSnapshot with no saveId appends to the DRAFT sibling, which this
    // tab never reads. Offering the button there would look like a silent
    // no-op, so the tab says what to do instead.
    useStore.__set(paidStore());
    render(<VersionsTab save={null} />);
    expect(screen.queryByRole('button', { name: 'Take a snapshot' })).toBeNull();
    expect(screen.getByText(/Save this settlement to start taking snapshots/i)).toBeTruthy();
  });

  it('the free owner gets every lever: snapshot, compare and revert (V3, at parity)', () => {
    useStore.__set({ ...paidStore(), auth: { tier: 'free' } });
    render(<VersionsTab save={savedWith([SNAP_EARLY, SNAP_LATE])} />);
    expect(screen.queryByText('Cartographer · Version history')).toBeNull();
    expect(screen.getByRole('button', { name: 'Take a snapshot' })).toBeTruthy();
    expect(screen.getAllByRole('button', { name: 'Compare' })).toHaveLength(2);
    expect(screen.getAllByRole('button', { name: /Restore this snapshot/i })).toHaveLength(2);
  });
});

describe('VersionsTab — side-by-side comparison (queue #18)', () => {
  beforeEach(() => { flagMock.mockReturnValue(true); });
  afterEach(() => cleanup());

  it('compares nothing on one pick, then renders the comparison of the two chosen snapshots', async () => {
    useStore.__set(paidStore());
    render(<VersionsTab save={savedWith([SNAP_EARLY, SNAP_LATE])} />);

    const compareButtons = screen.getAllByRole('button', { name: 'Compare' });
    expect(compareButtons).toHaveLength(2);

    fireEvent.click(compareButtons[0]);
    expect(screen.queryByText('Comparing two snapshots')).toBeNull();

    fireEvent.click(screen.getAllByRole('button', { name: 'Compare' })[0]);
    // The view is a lazy leaf, so it resolves asynchronously.
    expect(await screen.findByText('Comparing two snapshots')).toBeTruthy();
    // Known-different fixtures: population moved 2000 to 1500.
    expect(await screen.findByText('Population')).toBeTruthy();
    expect(screen.getByText('2,000')).toBeTruthy();
    expect(screen.getByText('1,500')).toBeTruthy();
  });

  it('orders the pair oldest-first no matter which was picked first', async () => {
    useStore.__set(paidStore());
    render(<VersionsTab save={savedWith([SNAP_EARLY, SNAP_LATE])} />);

    // Timeline is newest-first, so index 0 is the LATER snapshot; pick it first.
    fireEvent.click(screen.getAllByRole('button', { name: 'Compare' })[0]);
    fireEvent.click(screen.getAllByRole('button', { name: 'Compare' })[0]);

    expect(await screen.findByText(/Before the siege.*to.*After the siege/s)).toBeTruthy();
  });

  it('closing the comparison clears both picks', async () => {
    useStore.__set(paidStore());
    render(<VersionsTab save={savedWith([SNAP_EARLY, SNAP_LATE])} />);
    fireEvent.click(screen.getAllByRole('button', { name: 'Compare' })[0]);
    fireEvent.click(screen.getAllByRole('button', { name: 'Compare' })[0]);
    fireEvent.click(await screen.findByRole('button', { name: 'Close comparison' }));

    expect(screen.queryByText('Comparing two snapshots')).toBeNull();
    expect(screen.getAllByRole('button', { name: 'Compare' })).toHaveLength(2);
  });

  it('offers no comparison for a legacy entry that carries no stored settlement', () => {
    useStore.__set(paidStore());
    render(<VersionsTab save={savedWith([
      { id: 'snap-bare', ts: '2024-03-02T00:00:00Z', label: 'Payload-free' },
      SNAP_EARLY,
      SNAP_LATE,
    ])} />);
    // Every row restores (a restore addresses by id); only those with content compare.
    expect(screen.getAllByRole('button', { name: /Restore this snapshot/i })).toHaveLength(3);
    expect(screen.getAllByRole('button', { name: 'Compare' })).toHaveLength(2);
  });
});
