/**
 * @vitest-environment jsdom
 *
 * tests/ui/libraryLivingSurface.test.jsx — W4a "Library living surface" lock-in.
 *
 * Pins the load-bearing contracts of the Library living-surface adoption so a
 * future refactor can't silently drift them:
 *   1. The Library folder renders NO advance control at any tier (re-keyed,
 *      LIBRARY-SIMPLE, owner 2026-11-10 — a campaign advances on the Realm alone).
 *   2. Bulk-select actions — the extracted hook canonizes only active drafts and
 *      the BulkActionBar hides the campaign actions from free tier.
 *   3. SaveQuotaMeter reads the REAL cap passed in (never a hardcoded 3).
 *   4. Living-world signals are DORMANCY-QUIET — a peaceful, deity-free,
 *      non-campaign settlement produces no signal row and no health pip.
 */

import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, renderHook, act, fireEvent, within } from '@testing-library/react';

afterEach(cleanup);

// Store mock — SettlementCard reads isSettlementClockBound plus the three campaign block
// readers. All return benign defaults so the components render deterministically.
// The block readers are listed even though nothing here asserts on them: the real
// store always installs them (campaignSliceEntry's stable delegates), so a mock
// that omits them would only pass while the call sites carried a vestigial `?.`.
const storeState = {
  isSettlementClockBound: () => false,
  getSettlementDeletionBlock: () => null,
  getCampaignMutationBlock: () => null,
  getCampaignMembershipBlock: () => null,
};
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

// ── 1. The Library folder advances nothing, at every tier ──────────────────
// RE-KEYED (LIBRARY-SIMPLE). This block pinned the folder's advance button as
// premium-gated and canonize-gated. The owner removed the Library's advance
// (2026-11-10, verbatim): "I now want to simplify the library page. No longer does
// it advance time. That will only be accessible in isolated (not in campaign
// settlements) or the realm page." The same three states — free, premium dormant,
// premium canonized with a member — now each pin that NO advance control renders,
// with the premium folder's own header pinned present so the absence is real.
describe('CampaignFolder — the Library renders no advance control at any tier', () => {
  const baseCampaign = { id: 'c1', name: 'The Reach', settlementIds: [], collapsed: false };
  const noop = () => {};
  const folderProps = {
    settlements: [], allModifiers: new Map(), onViewSettlement: noop,
    deleteId: null, setDeleteId: noop, deleteConfirmed: noop, campaigns: [],
    addToCampaign: noop, removeFromCampaign: noop, onDeleteCampaign: noop,
    onRenameCampaign: noop, toggleCollapsed: noop, onReactivate: noop,
    canReactivate: false, reactivatingId: null,
    onCanonize: noop, onCreateCampaign: noop, onNavigate: noop,
  };

  test('free tier (canManageCampaigns=false) renders NO advance button', async () => {
    const { CampaignFolder } = await import('../../src/components/settlements/CampaignFolder.jsx');
    render(<CampaignFolder {...folderProps} campaign={baseCampaign} canManageCampaigns={false} />);
    // The non-premium folder collapses to the retained/upgrade stub — no controls.
    expect(screen.queryByRole('button', { name: /advance time/i })).toBeNull();
    expect(screen.queryByText(/Advance Time/i)).toBeNull();
  });

  test('premium, world not canonized → the header renders and NO advance button', async () => {
    const { CampaignFolder } = await import('../../src/components/settlements/CampaignFolder.jsx');
    render(<CampaignFolder {...folderProps} campaign={baseCampaign} canManageCampaigns />);
    expect(screen.getByRole('button', { name: 'Rename The Reach' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /advance time/i })).toBeNull();
  });

  test('premium + canonized + a member → the header renders and NO advance button', async () => {
    const { CampaignFolder } = await import('../../src/components/settlements/CampaignFolder.jsx');
    const member = { id: 's1', name: 'Hearthfell', tier: 'town', settlement: { name: 'Hearthfell', config: {}, npcs: [], factions: [], neighbourNetwork: [] } };
    render(
      <CampaignFolder
        {...folderProps}
        settlements={[member]}
        campaign={{ ...baseCampaign, settlementIds: ['s1'], worldState: { canonizedAt: '2026-01-01T00:00:00Z' } }}
        canManageCampaigns
      />,
    );
    expect(screen.getByRole('button', { name: 'Rename The Reach' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /advance time/i })).toBeNull();
    expect(screen.queryByLabelText('Advance interval')).toBeNull();
  });
});

// ── 2. Bulk-select actions ─────────────────────────────────────────────────
describe('useLibraryBulkSelect — canonize gates to active drafts', () => {
  test('canonizeBulk canonizes ONLY active drafts among the selection', async () => {
    const { useLibraryBulkSelect } = await import('../../src/hooks/useLibraryBulkSelect.js');
    const canonizeSavedSettlement = vi.fn();
    const saves = [
      { id: 'draft1', campaignState: { phase: 'draft' } },
      { id: 'canon1', campaignState: { phase: 'canon' } },
    ];
    const { result } = renderHook(() => useLibraryBulkSelect({
      saves,
      addToCampaign: vi.fn(),
      canonizeSavedSettlement,
      bulkDeleteConfirmed: vi.fn(),
      isActive: () => true,
      isDraft: (s) => s.campaignState?.phase === 'draft',
    }));

    act(() => { result.current.toggleSelect('draft1'); });
    act(() => { result.current.toggleSelect('canon1'); });
    expect(result.current.selectedIds.size).toBe(2);

    act(() => { result.current.canonizeBulk(); });
    expect(canonizeSavedSettlement).toHaveBeenCalledTimes(1);
    expect(canonizeSavedSettlement).toHaveBeenCalledWith('draft1');
    // clear() ran after the bulk op.
    expect(result.current.selectedIds.size).toBe(0);
  });

  test('bulk re-home preflights every selected id and refuses without a partial move', async () => {
    const { useLibraryBulkSelect } = await import('../../src/hooks/useLibraryBulkSelect.js');
    const addToCampaign = vi.fn();
    const getCampaignMembershipBlock = vi.fn((_campaignId, saveId) =>
      saveId === 'busy' ? { ok: false, reason: 'advance_in_flight' } : null);
    const { result } = renderHook(() => useLibraryBulkSelect({
      saves: [{ id: 'safe' }, { id: 'busy' }],
      addToCampaign,
      canonizeSavedSettlement: vi.fn(),
      bulkDeleteConfirmed: vi.fn(),
      getCampaignMembershipBlock,
      isActive: () => true,
      isDraft: () => true,
    }));
    act(() => {
      result.current.toggleSelect('safe');
      result.current.toggleSelect('busy');
    });

    let refusal;
    act(() => {
      refusal = result.current.addToCampaignBulk('camp-1');
    });
    expect(refusal).toEqual({ ok: false, reason: 'advance_in_flight' });
    expect(addToCampaign).not.toHaveBeenCalled();
    expect(result.current.selectedIds.size).toBe(2);
  });

  test('selection keys normalize numeric save ids at the hook boundary', async () => {
    const { useLibraryBulkSelect } = await import('../../src/hooks/useLibraryBulkSelect.js');
    const canonizeSavedSettlement = vi.fn();
    const { result } = renderHook(() => useLibraryBulkSelect({
      saves: [{ id: 7 }],
      addToCampaign: vi.fn(),
      canonizeSavedSettlement,
      bulkDeleteConfirmed: vi.fn(),
      isActive: () => true,
      isDraft: () => true,
    }));

    act(() => {
      result.current.toggleSelect(7);
    });
    expect([...result.current.selectedIds]).toEqual(['7']);
    act(() => {
      result.current.canonizeBulk();
    });
    expect(canonizeSavedSettlement).toHaveBeenCalledWith('7');
  });
});

describe('BulkActionBar — free tier hides the campaign actions', () => {
  const makeBulk = () => ({
    selectedIds: new Set(['a', 'b']),
    exportError: '', deleteConfirm: false,
    setDeleteConfirm: () => {}, clear: () => {},
    addToCampaignBulk: () => {}, canonizeBulk: () => {},
    exportBulk: () => {}, confirmDelete: () => {},
  });

  test('canManageCampaigns=false → no Add-to-campaign / Canonize, but Export + Delete + count', async () => {
    const BulkActionBar = (await import('../../src/components/settlements/BulkActionBar.jsx')).default;
    render(<BulkActionBar bulk={makeBulk()} campaigns={[]} canManageCampaigns={false} />);
    expect(screen.getByText('2 selected')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /add to campaign/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /canonize/i })).toBeNull();
    expect(screen.getByRole('button', { name: /delete/i })).toBeTruthy();
    // RE-AIMED 2026-12-22 (RUN 2, the owner's word of 2026-12-18, "For now we can hide the purple buttons because that's for launch"; row 776):
    // Export opens at launch and is not drawn before; with the launch controls shown it stands here, on the free plan as well
    expect(screen.queryByRole('button', { name: /export/i })).toBeNull();
    cleanup();
    vi.stubEnv('VITE_LAUNCH_CONTROLS_SHOWN', 'true');
    try {
      render(<BulkActionBar bulk={makeBulk()} campaigns={[]} canManageCampaigns={false} />);
      expect(screen.getByRole('button', { name: /export settlements/i })).toBeTruthy();
      expect(screen.queryByRole('button', { name: /add to campaign/i })).toBeNull();
    } finally { vi.unstubAllEnvs(); }
  });

  // RE-AIMED (MEND 2 (H)): OLD "Canonize" present; NEW it stands behind its closed switch (config/bookmarkLines.js); both branches: tests/ui/bookmarkLinesSwitch.test.jsx.
  test('canManageCampaigns=true → Add-to-campaign present, Canonize behind its closed switch', async () => {
    const BulkActionBar = (await import('../../src/components/settlements/BulkActionBar.jsx')).default;
    render(<BulkActionBar bulk={makeBulk()} campaigns={[{ id: 'c1', name: 'Reach' }]} canManageCampaigns />);
    expect(screen.getByRole('button', { name: /add to campaign/i })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /canonize/i })).toBeNull(); // anchored: "Add to campaign" beside it is drawn just above
  });

  test('a blocked bulk target is visibly disabled', async () => {
    const BulkActionBar = (await import('../../src/components/settlements/BulkActionBar.jsx')).default;
    const bulk = { ...makeBulk(), getAddToCampaignBlock: () => ({ reason: 'advance_in_flight' }) };
    render(<BulkActionBar bulk={bulk} campaigns={[{ id: 'c1', name: 'Reach' }]} canManageCampaigns />);
    fireEvent.click(screen.getByRole('button', { name: /add to campaign/i }));
    // RE-AIMED (the owner, 2026-12-24: "The problem with action is that it creates a box"): the campaigns are a row of buttons on the paper, no menu.
    expect(within(screen.getByRole('group', { name: 'Campaigns' })).getByRole('button', { name: /Reach/i }).disabled).toBe(true);
  });
});

// ── 3. SaveQuotaMeter reads the real cap ───────────────────────────────────
describe('SaveQuotaMeter — reads the cap passed in, never hardcodes 3', async () => {
  const { default: SaveQuotaMeter } = await import('../../src/components/settlements/SaveQuotaMeter.jsx');
  // The anon line's number is the FREE tier's derived cap (this viewer's own
  // `max` is 0), so the pin reads the same module the component does.
  const { FREE_SAVE_LIMIT } = await import('../../src/config/tierFacts.js');

  test('free at cap → "No room for more saved settlements on Wanderer." (RE-AIMED BY STRICT F 1, row 14), progressbar max mirrors the prop', () => {
    const { container } = render(<SaveQuotaMeter tier="free" used={3} max={3} />);
    expect(screen.getByText(/No room/i)).toBeTruthy();
    // RULED-7 H3: the state is said in words; "· at cap" goes (the hatch on the bar stays).
    expect(screen.getByTestId('quota-label').textContent).toBe('No room for more saved settlements on Wanderer.');
    expect(screen.queryByText(/at cap/i)).toBeNull();
    const bar = container.querySelector('[role="progressbar"]');
    expect(bar.getAttribute('aria-valuemax')).toBe('3');
    expect(bar.getAttribute('aria-valuenow')).toBe('3');
  });

  test('free with a DIFFERENT cap (5) → the meter reflects 5, not a hardcoded 3', () => {
    const { container } = render(<SaveQuotaMeter tier="free" used={1} max={5} />);
    expect(screen.getByTestId('quota-label').textContent).toBe('Room for 4 more saved settlements on Wanderer.');
    expect(container.querySelector('[role="progressbar"]').getAttribute('aria-valuemax')).toBe('5');
  });

  test('premium → "Unlimited saved settlements", no meter', () => {
    const { container } = render(<SaveQuotaMeter tier="premium" used={12} max={Infinity} />);
    expect(screen.getByText(/Unlimited saved settlements/i)).toBeTruthy();
    expect(container.querySelector('[role="progressbar"]')).toBeNull();
  });

  test('anon → "a free account", with the derived free save cap named', () => {
    render(<SaveQuotaMeter tier="anon" used={0} max={0} />);
    expect(screen.getByText(/a free account/i)).toBeTruthy();
    expect(screen.getByTestId('quota-label').textContent)
      .toContain(`Save up to ${FREE_SAVE_LIMIT} settlements`);
  });

  // RE-AIMED (the second pass, sheet 8, row 791): the meter sells nothing.
  test('no pitch stands beside the meter', () => {
    render(<SaveQuotaMeter tier="free" used={1} max={3} />);
    expect(screen.queryByTestId('premium-pitch')).toBeNull();
    expect(document.body.textContent).not.toMatch(/simulation|metropolis|larger|bigger size/i);
  });
});

// ── 3b. The empty-library sample card promises the right destination ───────
// An ANONYMOUS visitor has maxSaves 0 (store/authSlice TIER_GATE), so "fork into
// your own saves" named a place that does not exist for them. The destination is
// tier-dependent; the rest of the card is not.
describe('SampleDashboard — the fork destination matches the tier', async () => {
  const { SampleDashboard } = await import('../../src/components/settlements/SampleDashboard.jsx');

  test('anon → forks into a draft, never "your own saves"', () => {
    render(<SampleDashboard onFork={() => {}} tier="anon" />);
    // RE-AIMED BY STRICT F 1 (rows 24, 25): a visitor is told to forge from a sample, never to save.
    expect(screen.getByText(/^Forge your own from a sample\.$/)).toBeTruthy();
    expect(screen.queryByText(/save a settlement|your own saves/i)).toBeNull();
  });

  test('a signed-in keeper still forks into their own saves', () => {
    render(<SampleDashboard onFork={() => {}} tier="free" />);
    expect(screen.getByText(/^Save a settlement you forge, or forge your own from a sample\.$/)).toBeTruthy();
  });
});

// ── 4. Living-world signals are dormancy-quiet ─────────────────────────────
describe('living-world signals — dormancy-quiet', async () => {
  const { settlementSignals, healthPip } = await import('../../src/components/settlements/livingWorldSignals.js');
  const LivingWorldSignalRow = (await import('../../src/components/settlements/LivingWorldSignalRow.jsx')).default;

  test('a peaceful, deity-free, non-campaign settlement → hasLiveWorld false, no war/faith', () => {
    const sig = settlementSignals({ settlement: { name: 'Quietvale', config: {}, npcs: [], factions: [] }, settlementId: 'q1' });
    expect(sig.hasLiveWorld).toBe(false);
    expect(sig.war).toBeNull();
    expect(sig.faith).toBeNull();
  });

  test('LivingWorldSignalRow renders NOTHING for a dormant model', () => {
    const sig = settlementSignals({ settlement: { name: 'Quietvale', config: {} }, settlementId: 'q1' });
    const { container } = render(<LivingWorldSignalRow model={sig} />);
    expect(container.firstChild).toBeNull();
  });

  test('an assigned deity opens the row (faith pip)', () => {
    const sig = settlementSignals({
      settlement: { name: 'Solhaven', config: { primaryDeitySnapshot: { name: 'Sol', alignmentAxis: 'good', rankAxis: 'major' } } },
      settlementId: 's1',
    });
    expect(sig.hasLiveWorld).toBe(true);
    expect(sig.faith?.name).toBe('Sol');
    const { container } = render(<LivingWorldSignalRow model={sig} />);
    expect(container.firstChild).not.toBeNull();
    expect(screen.getByText(/Sol/)).toBeTruthy();
  });

  test('the W/L pip names and defines the realm contest record', () => {
    const { container } = render(
      <LivingWorldSignalRow
        model={{
          hasLiveWorld: true,
          standing: { wins: 2, losses: 1, score: 1 },
          names: {},
        }}
      />,
    );
    const pip = screen.getByText('won 2, lost 1');
    expect(container.firstChild).not.toBeNull();
    // RE-AIMED (the second pass, sheet 8, row 847): the hover note's words.
    expect(pip.getAttribute('title')).toContain('Victories and defeats.');
    // re-keyed by identity to SW-3 REALM-PROSE's REALM_CONTEST_RECORD_HELP (0991cc9e5), STYLE-2-MERGE point 5
    expect(pip.getAttribute('title')).toContain('markets taken from a rival supplier');
    expect(pip.getAttribute('title')).toBe('Victories and defeats. Sieges given up, defences held, towns conquered, and markets taken from a rival supplier.');
  });

  test('healthPip is null-safe (no settlement → null)', () => {
    expect(healthPip(null)).toBeNull();
  });
});
